import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import '../../src/animated-weather-card';
import { PRESETS, applyPreset } from '../../src/presets';
import type { SeasonsHost } from '../../src/seasons';

type Card = HTMLElement & { setConfig(config: object): void; hass: unknown };
type Views = { AnimatedWeatherCardSeasons?: unknown };

/** Stands in for the seasons bundle: records what the card asks of it */
class FakeOverlay {
    static made: FakeOverlay[] = [];
    updates: string[][] = [];
    paused = 0;
    resumed = 0;
    destroyed = false;
    landed = 0;
    constructor(readonly host: SeasonsHost) { FakeOverlay.made.push(this); }
    update(seasons: readonly string[]) { this.updates.push([...seasons]); }
    pause() { this.paused++; }
    resume() { this.resumed++; }
    land() { this.landed++; }
    destroy() { this.destroyed = true; }
}

const hass = () => ({
    states: {
        'weather.home': { entity_id: 'weather.home', state: 'clear-night', attributes: { temperature: 2, humidity: 55, friendly_name: 'Home', temperature_unit: '°C' } },
        'sun.sun': { entity_id: 'sun.sun', state: 'below_horizon', attributes: { elevation: -20, rising: false } },
    },
    config: { time_zone: 'UTC' },
    locale: { language: 'en', time_zone: 'server' },
    language: 'en',
    localize: () => '',
});

describe('the seasons bundle', () => {
    let card: Card;
    const script = () => document.querySelector('script[src*="animated-weather-card-seasons.js"]');

    async function mount(config: object, { now = '2026-12-10T20:00:00Z', bundle = true, element = 'animated-weather-card' } = {}) {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(now));
        FakeOverlay.made = [];
        if (bundle) (window as unknown as Views).AnimatedWeatherCardSeasons = { attach: (host: SeasonsHost) => new FakeOverlay(host) };
        card = document.createElement(element) as Card;
        card.setConfig({ type: `custom:${element}`, entity: 'weather.home', ...config });
        card.hass = hass();
        document.body.appendChild(card);
        await vi.advanceTimersByTimeAsync(600);
    }

    afterEach(() => {
        card?.remove();
        delete (window as unknown as Views).AnimatedWeatherCardSeasons;
        document.querySelectorAll('script[src*="animated-weather-card-seasons"]').forEach(s => s.remove());
        vi.useRealTimers();
    });

    it('keeps the drawings out of the main bundle', () => {
        const source = readFileSync(join(process.cwd(), 'src/animated-weather-card.ts'), 'utf8');
        expect(source).not.toMatch(/from '\.\/seasons-overlay'/);
        const main = readFileSync(join(process.cwd(), 'animated-weather-card.js'), 'utf8');
        const seasons = readFileSync(join(process.cwd(), 'animated-weather-card-seasons.js'), 'utf8');
        expect(seasons).toContain('awc-sleigh');
        expect(main).not.toContain('awc-sleigh');
    });

    it('is off by default: a card that doesn\'t ask fetches nothing, in December too', async () => {
        await mount({}, { bundle: false });
        expect(script()).toBeNull();
        await mount({ seasonal: 'off' });
        expect(FakeOverlay.made).toHaveLength(0);
    });

    it('is never set by a preset or a stub', () => {
        for (const preset of PRESETS) expect(applyPreset({ entity: 'weather.home' } as never, preset.id)).not.toHaveProperty('seasonal');
        for (const tag of ['animated-weather-card', 'animated-forecast-card']) {
            const stub = (customElements.get(tag) as unknown as { getStubConfig(h: unknown, e: string[], f: string[]): object }).getStubConfig(hass(), ['weather.home'], []);
            expect(stub).not.toHaveProperty('seasonal');
        }
    });

    it('fetches the bundle when the calendar says a season runs, and not out of season', async () => {
        await mount({ seasonal: 'auto' }, { bundle: false });
        expect(script()).not.toBeNull();
        card.remove();
        document.querySelectorAll('script[src*="animated-weather-card-seasons"]').forEach(s => s.remove());
        await mount({ seasonal: 'auto' }, { bundle: false, now: '2026-07-10T20:00:00Z' });
        expect(script()).toBeNull();
    });

    it('shows the calendar\'s seasons, and a season set by name whatever the date', async () => {
        await mount({ seasonal: 'auto' });
        expect(FakeOverlay.made).toHaveLength(1);
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual(['christmas']);
        expect(FakeOverlay.made[0].host.element).toBe(card);
        expect(FakeOverlay.made[0].host.night()).toBe(true);
        expect(FakeOverlay.made[0].host.date()).toEqual({ year: 2026, month: 12, day: 10, hour: 20, minute: 0 });
        card.remove();
        await mount({ seasonal: 'new_year' }, { now: '2026-07-10T20:00:00Z' });
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual(['new_year']);
    });

    it('follows the calendar as the minutes pass: the new year arrives, and leaves', async () => {
        await mount({ seasonal: 'auto' }, { now: '2026-12-31T16:58:00Z' });
        const overlay = FakeOverlay.made[0];
        expect(overlay.updates.at(-1)).toEqual(['christmas']);
        await vi.advanceTimersByTimeAsync(3 * 60_000);
        expect(overlay.updates.at(-1)).toEqual(['christmas', 'new_year']);
        await vi.advanceTimersByTimeAsync(7 * 60 * 60_000);
        expect(overlay.updates.at(-1)).toEqual(['christmas', 'new_year']);
        await vi.advanceTimersByTimeAsync(16 * 60_000);
        expect(overlay.updates.at(-1)).toEqual(['christmas']);
    });

    it('keeps its lights and its snow through a new condition, and takes down only what was crossing the sky', async () => {
        await mount({ seasonal: 'christmas' });
        const [overlay] = FakeOverlay.made;
        const before = overlay.updates.length;
        const next = hass();
        next.states['weather.home'] = { ...next.states['weather.home'], state: 'snowy' };
        card.hass = next;
        await vi.advanceTimersByTimeAsync(600);
        expect(FakeOverlay.made).toHaveLength(1);
        expect(overlay.destroyed).toBe(false);
        expect(overlay.landed).toBeGreaterThan(0);
        expect(overlay.updates.length).toBeGreaterThan(before);
    });

    it('shows the aurora while its sensor says so, with or without the seasons, and follows the sensor', async () => {
        const world = (state: string) => { const h = hass() as ReturnType<typeof hass> & { states: Record<string, unknown> }; h.states['sensor.aurora'] = { entity_id: 'sensor.aurora', state, attributes: {} }; return h; };
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-03-10T22:00:00Z'));
        FakeOverlay.made = [];
        (window as unknown as Views).AnimatedWeatherCardSeasons = { attach: (host: SeasonsHost) => new FakeOverlay(host) };
        card = document.createElement('animated-weather-card') as Card;
        card.setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home', aurora_entity: 'sensor.aurora' });
        card.hass = world('2');
        document.body.appendChild(card);
        await vi.advanceTimersByTimeAsync(600);
        // Under 5% there's none, and nothing is fetched or attached
        expect(FakeOverlay.made).toHaveLength(0);
        card.hass = world('30');
        await vi.advanceTimersByTimeAsync(50);
        expect(FakeOverlay.made).toHaveLength(1);
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual(['aurora']);
        const strength = FakeOverlay.made[0].host.aurora!();
        expect(strength).toBeGreaterThan(0.5);
        expect(strength).toBeLessThan(0.8);
        card.hass = world('80');
        expect(FakeOverlay.made[0].host.aurora!()).toBe(1);
        // A binary sensor is on or off; unavailable is nothing
        card.hass = world('on');
        expect(FakeOverlay.made[0].host.aurora!()).toBe(0.6);
        card.hass = world('unavailable');
        await vi.advanceTimersByTimeAsync(50);
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual([]);
    });

    it('tells the wind which leaves the year has, on every card, with or without the seasons', async () => {
        await mount({}, { now: '2026-10-10T20:00:00Z' });
        expect(card.querySelector<HTMLElement>('.animated-weather-card')!.dataset.leaves).toBe('autumn');
        // Nothing of the seasons is fetched for it
        expect(script()).toBeNull();
        card.remove();
        await mount({ seasonal: 'auto' }, { now: '2026-04-10T20:00:00Z' });
        expect(card.querySelector<HTMLElement>('.animated-weather-card')!.dataset.leaves).toBe('spring');
        card.remove();
        await mount({}, { now: '2026-07-10T20:00:00Z' });
        expect(card.querySelector<HTMLElement>('.animated-weather-card')!.dataset.leaves).toBeUndefined();
    });

    it('lights a national day by Home Assistant\'s country, and for a card set to another place, by its own', async () => {
        const world = (country?: string) => { const h = hass() as ReturnType<typeof hass> & { config: Record<string, unknown> }; h.config.country = country; return h; };
        const evening = async (config: object, country?: string) => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date('2026-07-14T20:00:00Z'));
            FakeOverlay.made = [];
            (window as unknown as Views).AnimatedWeatherCardSeasons = { attach: (host: SeasonsHost) => new FakeOverlay(host) };
            card = document.createElement('animated-weather-card') as Card;
            card.setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home', seasonal: 'auto', ...config });
            card.hass = world(country);
            document.body.appendChild(card);
            await vi.advanceTimersByTimeAsync(600);
            const shown = FakeOverlay.made[0]?.updates.at(-1) ?? [];
            card.remove();
            return shown;
        };
        expect(await evening({}, 'FR')).toEqual(['national_day']);
        expect(await evening({}, 'US')).toEqual([]);
        expect(await evening({})).toEqual([]);
        // Another place: home's country isn't its own, and coordinates don't name one
        const paris = { latitude: 48.86, longitude: 2.35, time_zone: 'UTC' };
        expect(await evening(paris, 'FR')).toEqual([]);
        expect(await evening({ ...paris, country: 'fr' }, 'US')).toEqual(['national_day']);
        expect(await evening({ ...paris, country: 'Narnia' }, 'FR')).toEqual([]);
        // A card at home can say so too
        expect(await evening({ country: 'FR' }, 'US')).toEqual(['national_day']);
    });

    it('tells the fireworks how long the sun has been down, from the sun entity or the cycle\'s sunset hour', async () => {
        await mount({ seasonal: 'christmas' }, { now: '2026-12-10T20:00:00Z' });
        const sun = (attributes: object, state = 'below_horizon') => { const h = hass(); h.states['sun.sun'] = { entity_id: 'sun.sun', state, attributes: attributes as never }; return h; };
        const host = FakeOverlay.made[0].host;
        expect(host.darkHours!()).toBeUndefined();
        // Tomorrow's sunset is 21 hours off: today's was three hours ago
        card.hass = sun({ elevation: -20, rising: false, next_setting: '2026-12-11T17:00:00Z' });
        expect(host.darkHours!()).toBeCloseTo(3, 1);
        card.hass = sun({ elevation: 20, rising: false, next_setting: '2026-12-11T17:00:00Z' }, 'above_horizon');
        expect(host.darkHours!()).toBeUndefined();
        card.remove();
        await mount({ seasonal: 'christmas', enable_day_night_cycle: true, sunset_hour: 18 }, { now: '2026-12-10T20:30:00Z' });
        expect(FakeOverlay.made[0].host.darkHours!()).toBeCloseTo(2.5, 1);
    });

    it('takes everything down when the card leaves', async () => {
        await mount({ seasonal: 'christmas' });
        const overlay = FakeOverlay.made[0];
        card.remove();
        expect(overlay.destroyed).toBe(true);
    });

    it('strings the season\'s lights on the forecast card, and nothing else of the season', async () => {
        await mount({ seasonal: 'christmas' }, { element: 'animated-forecast-card' });
        expect(FakeOverlay.made).toHaveLength(1);
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual(['christmas']);
        // No snow along its foot, nothing in its sky: the lights are left as the card has them
        expect(FakeOverlay.made[0].host.config()).toMatchObject({ seasonal_snow: false, seasonal_flyovers: false, seasonal_sky: false });
        expect(FakeOverlay.made[0].host.config()?.seasonal_lights).toBeUndefined();
        card.remove();
        // A season with no lights is none there: the new year, by name and on its night
        await mount({ seasonal: 'new_year' }, { element: 'animated-forecast-card' });
        expect(FakeOverlay.made).toHaveLength(0);
        card.remove();
        await mount({ seasonal: 'auto' }, { element: 'animated-forecast-card', now: '2026-12-31T23:30:00Z' });
        expect(FakeOverlay.made[0].updates.at(-1)).toEqual(['christmas']);
        card.remove();
        // Off unless asked
        await mount({}, { element: 'animated-forecast-card' });
        expect(FakeOverlay.made).toHaveLength(0);
    });
});
