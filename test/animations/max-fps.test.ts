import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import gsap from 'gsap';
import '../../src/animated-weather-card';
import { PrecipitationSurface } from '../../src/precipitation-webgl';

describe('max_fps option', () => {
    let card: HTMLElement;

    beforeEach(() => {
        card = document.createElement('animated-weather-card');
    });

    afterEach(() => {
        card.remove();
        vi.restoreAllMocks();
    });

    it('leaves GSAP ticker untouched when max_fps is unset', () => {
        const fpsSpy = vi.spyOn(gsap.ticker, 'fps');
        (card as any).setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home' });
        document.body.appendChild(card);

        expect(fpsSpy).not.toHaveBeenCalled();
        card.remove();
        expect(fpsSpy).not.toHaveBeenCalled();
    });

    it('sets data-max-fps and throttles GSAP ticker when connected, and restores on disconnect', () => {
        const fpsSpy = vi.spyOn(gsap.ticker, 'fps');
        (card as any).setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home', max_fps: 30 });
        document.body.appendChild(card);
        (card as any).hass = {
            states: { 'weather.home': { entity_id: 'weather.home', state: 'cloudy', attributes: { temperature: 20 } } },
            config: { unit_system: { temperature: '°C', length: 'km' }, time_zone: 'UTC', language: 'en' },
            language: 'en',
            localize: (k: string) => k,
        };

        expect(fpsSpy).toHaveBeenCalledWith(30);
        const inner = card.querySelector('.animated-weather-card') as HTMLElement | null;
        expect(inner?.dataset.maxFps).toBe('30');

        card.remove();
        expect(fpsSpy).toHaveBeenLastCalledWith(240);
    });

    it('low_power defaults to 30 FPS, sets data-low-power, and allows max_fps override', () => {
        const fpsSpy = vi.spyOn(gsap.ticker, 'fps');
        (card as any).setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home', low_power: true });
        document.body.appendChild(card);
        (card as any).hass = {
            states: { 'weather.home': { entity_id: 'weather.home', state: 'cloudy', attributes: { temperature: 20 } } },
            config: { unit_system: { temperature: '°C', length: 'km' }, time_zone: 'UTC', language: 'en' },
            language: 'en',
            localize: (k: string) => k,
        };

        expect(fpsSpy).toHaveBeenCalledWith(30);
        const inner = card.querySelector('.animated-weather-card') as HTMLElement | null;
        expect(inner?.hasAttribute('data-low-power')).toBe(true);
        expect(inner?.dataset.maxFps).toBe('30');

        (card as any).setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home', low_power: true, max_fps: 20 });
        expect(fpsSpy).toHaveBeenLastCalledWith(20);
        expect(inner?.dataset.maxFps).toBe('20');
    });

    it('throttles PrecipitationSurface.tick according to data-max-fps', () => {
        const rafCallbacks: FrameRequestCallback[] = [];
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            rafCallbacks.push(cb);
            return rafCallbacks.length;
        });
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

        const fakeEl = document.createElement('div');
        fakeEl.dataset.maxFps = '30';
        const gl = {
            VERTEX_SHADER: 0x8b31,
            FRAGMENT_SHADER: 0x8b30,
            COMPILE_STATUS: 0x8b81,
            LINK_STATUS: 0x8b82,
            ARRAY_BUFFER: 0x8892,
            STATIC_DRAW: 0x88e4,
            BLEND: 0x0be2,
            ONE: 1,
            ONE_MINUS_SRC_ALPHA: 0x0303,
            MAX_TEXTURE_SIZE: 0x0d33,
            COLOR_BUFFER_BIT: 0x4000,
            NO_ERROR: 0,
            createBuffer: () => ({}),
            getParameter: () => 4096,
            bindBuffer: () => {},
            bufferData: () => {},
            enable: () => {},
            blendFunc: () => {},
            viewport: () => {},
            clear: () => {},
            deleteBuffer: () => {},
            isContextLost: () => false,
            getError: () => 0,
            getExtension: () => null,
        };
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((kind: string) => {
            if (kind === '2d') {
                return {
                    clearRect: () => {},
                    fillStyle: '#fff',
                    fillRect: () => {},
                    getImageData: () => ({ data: new Uint8ClampedArray([255, 255, 255, 255]) }),
                } as any;
            }
            if (kind === 'webgl2') return gl as any;
            return null;
        });
        (globalThis as any).ResizeObserver = class {
            observe() {}
            disconnect() {}
        };

        const surface = new PrecipitationSurface(fakeEl, false);
        const drawSpy = vi.fn();
        surface.add({
            effect: 'rain',
            running: true,
            sideSpill: () => 0,
            draw: drawSpy,
            stop: () => {},
            fallback: () => {},
        });
        surface.schedule();

        // First frame at t=100 draws
        rafCallbacks.shift()!(100);
        expect(drawSpy).toHaveBeenCalledTimes(1);

        // Next VSync at t=116 (< 33.3 - 2 = 31.3ms) is skipped
        rafCallbacks.shift()!(116);
        expect(drawSpy).toHaveBeenCalledTimes(1);

        // Second VSync at t=132 (>= 31.3ms) draws again
        rafCallbacks.shift()!(132);
        expect(drawSpy).toHaveBeenCalledTimes(2);
    });
});
