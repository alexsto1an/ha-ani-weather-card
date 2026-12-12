import { describe, it, expect, vi, afterEach } from 'vitest';
import '../../src/sun-tracker-card';
import { sendHour } from '../../src/hour-link';
import '../../src/animated-weather-card-forecast';
import { hourOfDay } from '../../src/localize';

type Tracker = HTMLElement & { setConfig(config: object): void; hass: unknown; setAnimationsPaused(paused: boolean): void };

const hass = (elevation: number) => ({
    states: {
        'sun.sun': {
            entity_id: 'sun.sun',
            state: elevation >= 0 ? 'above_horizon' : 'below_horizon',
            attributes: {
                elevation, rising: false,
                next_rising: '2026-10-14T05:41:00Z', next_setting: '2026-10-13T17:12:00Z',
                next_dawn: '2026-10-14T05:12:00Z', next_dusk: '2026-10-13T17:41:00Z', next_noon: '2026-10-14T11:27:00Z',
            },
        },
    },
    localize: () => '',
    language: 'en',
});

describe('the sun tracker\'s sun and path', () => {
    afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

    function mount(config: object = {}, at = '2026-10-13T11:00:00Z'): Tracker {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(at));
        const tracker = document.createElement('animated-sun-tracker-card') as Tracker;
        tracker.setConfig({ sun_entity: 'sun.sun', ...config });
        document.body.appendChild(tracker);
        tracker.hass = hass(30);
        return tracker;
    }
    const $ = (tracker: Tracker, selector: string) => tracker.shadowRoot!.querySelector(selector) as HTMLElement;
    const all = (tracker: Tracker, selector: string) => Array.from(tracker.shadowRoot!.querySelectorAll<HTMLElement>(selector));
    const lit = (tracker: Tracker) => { const r = $(tracker, '.st-lit-clip rect'); return { x: Number(r.getAttribute('x')), width: Number(r.getAttribute('width')) }; };
    const css = (tracker: Tracker) => tracker.shadowRoot!.querySelector('style')!.textContent!;

    it('keeps its chart and its sun across renders, so the sun\'s light never starts again', () => {
        const tracker = mount();
        const [chart, dot, halo] = [$(tracker, '.st-chart'), $(tracker, '.st-dot'), $(tracker, '.st-halo-out')];
        tracker.hass = hass(2);
        expect($(tracker, '.st-chart')).toBe(chart);
        expect($(tracker, '.st-dot')).toBe(dot);
        expect($(tracker, '.st-halo-out')).toBe(halo);
        // One headline, one path, one set of details, in that order
        expect(Array.from($(tracker, '.st-card').children).map(el => el.className)).toEqual(['st-lights', 'st-hero', 'st-chart', 'st-metrics']);
        expect(all(tracker, '.st-chart svg')).toHaveLength(1);
    });

    it('draws the sun as a disc that never scales, in two halos that breathe by transform and opacity alone', () => {
        const tracker = mount();
        expect($(tracker, '.st-sun .st-core')).not.toBeNull();
        expect($(tracker, '.st-moon')).not.toBeNull();
        const styles = css(tracker);
        expect(styles).toMatch(/\.st-halo-in \{[^}]*animation: stHaloIn 7s ease-in-out infinite alternate;/);
        expect(styles).toMatch(/\.st-halo-out \{[^}]*animation: stHaloOut 9s ease-in-out infinite alternate;/);
        for (const name of ['stHaloIn', 'stHaloOut', 'stMoonHalo', 'stHaloFlat']) {
            const frames = styles.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n    \\}`))![1];
            expect(frames.replace(/\b(from|to|opacity|transform)\b/g, '')).not.toMatch(/[a-z-]+:/);
        }
        expect(styles).not.toMatch(/\.st-core[^{]*\{[^}]*animation/);
        // The halos are shadows on boxes the sun's size: nothing larger to count as overflow in the fit
        expect(styles).toMatch(/\.st-sun i \{[^}]*inset: 0;/);
    });

    it('makes the sun\'s light quieter, wider and warmer as it nears the horizon', () => {
        const high = mount({}, '2026-10-13T11:27:00Z');
        expect(Number($(high, '.st-dot').style.getPropertyValue('--st-low'))).toBe(0);
        const low = mount({}, '2026-10-13T16:50:00Z');
        const v = Number($(low, '.st-dot').style.getPropertyValue('--st-low'));
        expect(v).toBeGreaterThan(0.5);
        expect(v).toBeLessThanOrEqual(1);
        expect(css(low)).toMatch(/\.st-halo \{[^}]*opacity: calc\(1 - 0\.3 \* var\(--st-low, 0\)\);[^}]*transform: scale\(calc\(1 \+ 0\.4 \* var\(--st-low, 0\)\), calc\(1 - 0\.2 \* var\(--st-low, 0\)\)\);/);
        expect(css(low)).toMatch(/\.st-halo-warm \{[^}]*opacity: var\(--st-low, 0\);/);
    });

    it('lights the path as far as the sun has come: none before sunrise, all of it after sunset', () => {
        const noon = mount({}, '2026-10-13T11:00:00Z');
        const x = (hourOfDay(new Date('2026-10-13T11:00:00Z')) / 24) * 1000;
        expect(lit(noon).x).toBe(0);
        expect(lit(noon).width).toBeCloseTo(x, 0);
        // The lit and the quiet copy of the arc and of its fill
        expect(all(noon, '.st-path-day.st-lit')).toHaveLength(1);
        expect(all(noon, '.st-path-day.st-ahead')).toHaveLength(1);
        expect(all(noon, '.st-day-fill.st-lit')).toHaveLength(1);
        expect($(noon, '.st-path-day.st-lit').getAttribute('clip-path')).toBe('url(#lit)');
        // Its clip ends at the horizon, so only the day's path is lit
        expect(Number($(noon, '.st-lit-clip rect').getAttribute('height'))).toBe(196);
        // By the same clip, the hours before sunrise light nothing and the evening lights the whole day: the lit
        // part always ends at the sun's hour
        for (const at of ['2026-10-13T03:00:00Z', '2026-10-13T18:30:00Z']) {
            expect(lit(mount({}, at)).width).toBeCloseTo((hourOfDay(new Date(at)) / 24) * 1000, 0);
        }
    });

    it('lights the mirrored path from the sun to the right edge', () => {
        const tracker = mount({ direction: 'right_to_left' }, '2026-10-13T09:00:00Z');
        const x = (1 - hourOfDay(new Date('2026-10-13T09:00:00Z')) / 24) * 1000;
        expect(lit(tracker).x).toBeCloseTo(x, 0);
        expect(lit(tracker).x + lit(tracker).width).toBeCloseTo(1000, 0);
    });

    it('brightens the twilight the sun is near, and neither at noon', () => {
        const near = (tracker: Tracker, which: string) => Number($(tracker, `.st-twilight-${which}`).style.getPropertyValue('--st-near'));
        const noon = mount({}, '2026-10-13T11:27:00Z');
        expect(near(noon, 'rise')).toBe(0);
        expect(near(noon, 'set')).toBe(0);
        const evening = mount({}, '2026-10-13T17:00:00Z');
        expect(near(evening, 'set')).toBeGreaterThan(0.5);
        expect(near(evening, 'rise')).toBe(0);
        // Not on the theme palette, which has no twilight
        expect(css(evening)).toMatch(/--st-twilight-near: 0;/);
    });

    it('goes with a needle: the lit path and the light\'s shape at its hour, and home again', () => {
        const tracker = mount({}, '2026-10-13T11:00:00Z');
        const home = lit(tracker).width;
        const source = document.createElement('div');
        const at = Date.parse('2026-10-13T16:50:00Z');
        sendHour({ source, entity: 'weather.home', sun: 'sun.sun', at, temperature: 14, sky: null });
        expect(lit(tracker).width).toBeCloseTo((hourOfDay(new Date(at)) / 24) * 1000, 0);
        expect(Number($(tracker, '.st-dot').style.getPropertyValue('--st-low'))).toBeGreaterThan(0.5);
        // Nothing on the sun lags the needle
        expect(css(tracker)).toMatch(/\.st-card\.following \.st-sun,\s*\.st-card\.following \.st-moon \{ transition: none; \}/);
        sendHour({ source, entity: 'weather.home', sun: 'sun.sun', at: null, temperature: null, sky: null });
        expect(lit(tracker).width).toBeCloseTo(home, 0);
        expect(Number($(tracker, '.st-dot').style.getPropertyValue('--st-low'))).toBeLessThan(0.2);
    });

    it('draws the path in once, the first time it\'s seen by day, the sun\'s light arriving with it', () => {
        let seen: (entries: { isIntersecting: boolean }[]) => void = () => {};
        vi.stubGlobal('IntersectionObserver', class { constructor(fn: typeof seen) { seen = fn; } observe() {} disconnect() {} });
        const frames: ((t: number) => void)[] = [];
        vi.stubGlobal('requestAnimationFrame', (fn: (t: number) => void) => frames.push(fn));
        vi.stubGlobal('cancelAnimationFrame', () => { frames.length = 0; });
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(353);
        const tracker = mount({}, '2026-10-13T11:00:00Z');
        const full = lit(tracker).width;
        const rise = (hourOfDay(new Date('2026-10-14T05:41:00Z')) / 24) * 1000;
        // Out of sight, the path is whole and nothing runs
        expect(frames).toHaveLength(0);
        seen([{ isIntersecting: true }]);
        expect(lit(tracker).width).toBeCloseTo(rise, 0);
        expect($(tracker, '.st-dot').classList.contains('arriving')).toBe(true);
        const start = performance.now();
        frames.shift()!(start + 200);
        expect(lit(tracker).width).toBeGreaterThan(rise);
        expect(lit(tracker).width).toBeLessThan(full);
        frames.shift()!(start + 5000);
        expect(lit(tracker).width).toBeCloseTo(full, 0);
        expect($(tracker, '.st-dot').classList.contains('arriving')).toBe(false);
        expect(frames).toHaveLength(0);
        // Seen again, and on the next render: not again
        seen([{ isIntersecting: false }]);
        seen([{ isIntersecting: true }]);
        tracker.hass = hass(29);
        expect(frames).toHaveLength(0);
        expect(lit(tracker).width).toBeCloseTo(full, 0);
    });

    it('draws nothing in at night, when still, or once a needle has been followed', () => {
        let seen: (entries: { isIntersecting: boolean }[]) => void = () => {};
        vi.stubGlobal('IntersectionObserver', class { constructor(fn: typeof seen) { seen = fn; } observe() {} disconnect() {} });
        const frames: unknown[] = [];
        vi.stubGlobal('requestAnimationFrame', (fn: unknown) => frames.push(fn));
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(353);
        mount({}, '2026-10-13T22:00:00Z');
        seen([{ isIntersecting: true }]);
        mount({ animate: false });
        seen([{ isIntersecting: true }]);
        const led = mount();
        sendHour({ source: document.createElement('div'), entity: 'weather.home', sun: 'sun.sun', at: Date.parse('2026-10-13T15:00:00Z'), temperature: 14, sky: null });
        seen([{ isIntersecting: true }]);
        expect(frames).toHaveLength(0);
        expect($(led, '.st-dot').classList.contains('arriving')).toBe(false);
    });

    it('is still with animate: false and under reduced motion, the lit path staying', () => {
        const still = mount({ animate: false });
        expect($(still, '.st-card').classList.contains('still')).toBe(true);
        expect(lit(still).width).toBeGreaterThan(0);
        expect(css(still)).toMatch(/\.st-card\.still \*,\s*\.st-card\.still \*::before \{ animation: none !important; transition: none !important; \}/);
        expect(css(still)).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.st-card \*,\s*\.st-card \*::before \{ animation: none !important; transition: none !important; \}/);
        vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
        const reduced = mount();
        expect($(reduced, '.st-card').classList.contains('still')).toBe(true);
    });

    it('rests on the dev card\'s pause and while the tab is hidden', () => {
        const tracker = mount();
        expect(tracker.hasAttribute('data-paused')).toBe(false);
        tracker.setAnimationsPaused(true);
        expect(tracker.hasAttribute('data-paused')).toBe(true);
        tracker.setAnimationsPaused(false);
        const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
        document.dispatchEvent(new Event('visibilitychange'));
        expect(tracker.hasAttribute('data-paused')).toBe(true);
        hidden.mockReturnValue(false);
        document.dispatchEvent(new Event('visibilitychange'));
        expect(tracker.hasAttribute('data-paused')).toBe(false);
        expect(css(tracker)).toMatch(/:host\(\[data-paused\]\) \.st-card \*,[^{]*\{ animation-play-state: paused !important; \}/);
    });

    it('keeps the theme palette flat: a disc of the sun\'s colour that breathes, and a still moon', () => {
        const tracker = mount({ color_palette: 'theme' });
        const styles = css(tracker);
        expect(styles).toMatch(/\.st-card:not\(\.sky\) \.st-halo-out \{[^}]*box-shadow: none;[^}]*animation-name: stHaloFlat;/);
        expect(styles).toMatch(/\.st-card:not\(\.sky\) \.st-moon::before \{ display: none; \}/);
        expect(lit(tracker).width).toBeGreaterThan(0);
    });
});
