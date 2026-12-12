// The seasons (the main bundle and the seasons bundle): which one the calendar says it is at the card's place, and
// what the two bundles hand each other. Pure, with no drawings: those are in the seasons bundle
// (animated-weather-card-seasons.js), which a card fetches only while `seasonal` is on and a season is running.
//
// Seasons are the one thing on the card that isn't the weather, so they're off unless a card asks for them, and
// they keep to skies where they could be seen.

import type { AnimatedWeatherCardConfig } from './types';

/** The seasons the card knows */
export const SEASONS = ['christmas', 'new_year', 'halloween', 'meteors', 'national_day', 'lanterns', 'fireflies'] as const;
export type Season = typeof SEASONS[number];

/** `seasonal`: off (the default), auto (the calendar decides), or one season whatever the date */
export type Seasonal = 'off' | 'auto' | Season;

export function seasonalOf(v: unknown): Seasonal {
    // A YAML-mode dashboard hands `off` over as false
    if (v === 'auto' || v === true) return 'auto';
    return (SEASONS as readonly unknown[]).includes(v) ? (v as Season) : 'off';
}

/** A moment on the calendar where the card is */
export interface DateParts {
    /** The year, where it's known: the lunar festivals' dates are a table by year */
    year?: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
}

/** The calendar's date and time at a moment (ms), in a time zone, else the device's */
export function dateParts(ms: number, timeZone?: string): DateParts {
    const parts: Record<string, number> = {};
    const format = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
    for (const p of format.formatToParts(ms)) if (p.type !== 'literal') parts[p.type] = Number(p.value);
    return { year: parts.year, month: parts.month, day: parts.day, hour: parts.hour % 24, minute: parts.minute };
}

/** Minutes into the day */
const minutes = (d: DateParts) => d.hour * 60 + d.minute;

/** The new year's fireworks: a few volleys on each hour of New Year's Eve's evening, then this many minutes of them from midnight */
export const NEW_YEAR_AFTER_MIN = 15;
/** A national day's evening runs on to this hour of the next morning, for where summer's dark comes late */
export const NATIONAL_LATE_HOUR = 2;

/** The meteor showers the card knows, in the year's order */
export const SHOWERS = ['quadrantids', 'perseids', 'geminids'] as const;
export type ShowerName = typeof SHOWERS[number];

/**
 * Each shower's month and the first of its two nights: the Quadrantids' are those of 3 and 4 January, the Perseids'
 * of 12 and 13 August, the Geminids' of 13 and 14 December
 */
const SHOWER_NIGHTS: Record<ShowerName, { month: number; day: number }> = {
    quadrantids: { month: 1, day: 3 },
    perseids: { month: 8, day: 12 },
    geminids: { month: 12, day: 13 },
};

/** A shower's two nights, from noon before the first to noon after the second: the sky says when it's night */
function showerNights(shower: ShowerName, d: DateParts): boolean {
    const { month, day } = SHOWER_NIGHTS[shower];
    return d.month === month && ((d.day === day && d.hour >= 12) || d.day === day + 1 || (d.day === day + 2 && d.hour < 12));
}

/** The shower a date shows: the one whose nights these are, else, with the season set by name, the one nearer in the year */
export function meteorShower(d: DateParts): ShowerName {
    const running = SHOWERS.find(shower => showerNights(shower, d));
    if (running) return running;
    // Days into a year of twelve even months: near enough to say which is nearer
    const days = (month: number, day: number) => (month - 1) * 30.5 + day;
    const apart = (shower: ShowerName) => {
        const gap = Math.abs(days(d.month, d.day) - days(SHOWER_NIGHTS[shower].month, SHOWER_NIGHTS[shower].day));
        return Math.min(gap, 366 - gap);
    };
    return SHOWERS.reduce((near, shower) => (apart(shower) < apart(near) ? shower : near));
}

/** Where the card is, for what depends on it: south of the equator, and Home Assistant's country */
export interface SeasonPlace {
    south?: boolean;
    country?: string;
}

/** A table's own entry, never what every object inherits */
const own = <T>(table: Record<string | number, T>, key: unknown): T | undefined =>
    (typeof key === 'string' || typeof key === 'number') && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;

/** A date as one number, month and day: 704 is 4 July */
const monthDay = (d: DateParts) => d.month * 100 + d.day;
/** An evening: fireworks and lanterns wait for it, and the sky says when it's dark */
const evening = (d: DateParts) => d.hour >= 17;
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** The day an evening belongs to, as month and day: the small hours before `late` are the evening before's */
function eveningOf(d: DateParts, late: number): number | undefined {
    if (evening(d)) return monthDay(d);
    if (d.hour >= late) return undefined;
    if (d.day > 1) return d.month * 100 + d.day - 1;
    const month = d.month === 1 ? 12 : d.month - 1;
    return month * 100 + MONTH_DAYS[month - 1] + (month === 2 && d.year !== undefined && d.year % 4 === 0 ? 1 : 0);
}

/**
 * The night each country lights fireworks for itself, by Home Assistant's country code: its national day, or for
 * the United Kingdom, Bonfire Night. Only days checked against a published list; a country that isn't here has none
 */
const NATIONAL_DAYS: Record<string, number> = {
    AR: 709, AT: 1026, AU: 126, BE: 721, BG: 303, BR: 907, CA: 701, CH: 801, CL: 918, CO: 720, CZ: 1028, DE: 1003, DK: 605,
    EE: 224, ES: 1012, FI: 1206, FR: 714, GB: 1105, GR: 325, HR: 530, HU: 820, ID: 817, IE: 317, IN: 815, IS: 617, IT: 602,
    LT: 216, LU: 623, LV: 1118, MX: 916, MY: 831, NL: 427, NO: 517, NZ: 206, PH: 612, PL: 1111, PT: 610, RO: 1201, SE: 606,
    SG: 809, SI: 625, TR: 1029, UA: 824, US: 704, ZA: 427,
};

/** A country's fireworks night as month and day (704), or nothing */
export function nationalDay(country: unknown): number | undefined {
    return own(NATIONAL_DAYS, typeof country === 'string' ? country.toUpperCase() : country);
}

/**
 * The lunar festivals sky lanterns rise for, by year: Lunar New Year, and Diwali as New Delhi keeps it (elsewhere
 * it can fall a day earlier). A table, since both follow the moon; a year that isn't here has neither
 */
const LANTERN_DAYS: Record<number, readonly number[]> = {
    2027: [206, 1029], 2028: [126, 1017], 2029: [213, 1105], 2030: [203, 1026], 2031: [123, 1114],
    2032: [211, 1102], 2033: [131, 1022], 2034: [219, 1110], 2035: [208, 1030],
};

/** The wind's leaves by the season: amber in autumn, blossom in spring, each in its own half of the year by hemisphere */
export function leafSeason(d: DateParts, south = false): 'autumn' | 'spring' | undefined {
    const first = d.month >= 3 && d.month <= 5;
    const second = d.month >= 9 && d.month <= 11;
    if (!first && !second) return undefined;
    return first === south ? 'autumn' : 'spring';
}

/** Each season's days, and for the fireworks, their hours */
const RUNS: Record<Season, (d: DateParts, place: SeasonPlace) => boolean> = {
    // 1 December to 6 January, Epiphany
    christmas: d => d.month === 12 || (d.month === 1 && d.day <= 6),
    // New Year's Eve's evening, and the first minutes of the year
    new_year: d => (d.month === 12 && d.day === 31 && evening(d)) || (d.month === 1 && d.day === 1 && minutes(d) < NEW_YEAR_AFTER_MIN),
    // The week to 31 October, and its night through to six the next morning
    halloween: d => (d.month === 10 && d.day >= 25) || halloweenNight(d),
    // The year's two great meteor showers, each on its two best nights
    meteors: d => SHOWERS.some(shower => showerNights(shower, d)),
    // The evening of the country's own day, into the small hours
    national_day: (d, place) => { const day = eveningOf(d, NATIONAL_LATE_HOUR); return day !== undefined && nationalDay(place.country) === day; },
    // The evenings of Lunar New Year and of Diwali
    lanterns: d => evening(d) && !!own(LANTERN_DAYS, d.year)?.includes(monthDay(d)),
    // The month of midsummer, where the card is
    fireflies: (d, place) => d.month === (place.south ? 12 : 6),
};

/** The seasons running: the calendar's with auto, the one named whatever the date, none when off */
export function seasonsOn(seasonal: unknown, date: DateParts, place: SeasonPlace = {}): Season[] {
    const mode = seasonalOf(seasonal);
    if (mode === 'off') return [];
    if (mode !== 'auto') return [mode];
    return SEASONS.filter(s => RUNS[s](date, place));
}

/** Christmas Eve's night, from six in the evening to six in the morning: the sleigh's own night */
export function christmasNight(d: DateParts): boolean {
    return d.month === 12 && ((d.day === 24 && d.hour >= 18) || (d.day === 25 && d.hour < 6));
}

/** Halloween's night, from six in the evening to six in the morning: the witch's own night */
export function halloweenNight(d: DateParts): boolean {
    return (d.month === 10 && d.day === 31 && d.hour >= 18) || (d.month === 11 && d.day === 1 && d.hour < 6);
}

/** Midnight has struck: the fireworks before it are the hours' few volleys */
export function pastMidnight(d: DateParts): boolean {
    return d.month === 1;
}

/** The card as the seasons bundle sees it. Plain names, since the bundles don't share a module scope */
export interface SeasonsHost {
    /** The card's element */
    element: HTMLElement;
    config(): AnimatedWeatherCardConfig | undefined;
    /** The calendar where the card is, at the cards' time */
    date(): DateParts;
    /** A night sky, as the planes' lights need one */
    night(): boolean;
    /** Reduced motion or animate: false: what's drawn stays still, and nothing crosses the sky */
    still(): boolean;
    paused(): boolean;
    /** The wind's speed, as the weather moves by it */
    wind(): number;
    /** The temperature the card shows, in °C, where it has one: fireflies come out on a warm evening (not in the first seasons bundles) */
    celsius?(): number | undefined;
    /** How strong the aurora is, 0 to 1, from the card's aurora_entity */
    aurora?(): number;
    /** Hours since the sun set, while it's down, where the card knows: a national day's fireworks keep to the first of the night */
    darkHours?(): number | undefined;
}

/** What the overlay draws: the seasons, and the aurora, which a sensor turns on, not the calendar */
export type SeasonEffect = Season | 'aurora';

/** What the seasons bundle gives back */
export interface SeasonsOverlay {
    /** Show these seasons, as the card is now: none takes everything down */
    update(seasons: readonly SeasonEffect[]): void;
    pause(): void;
    resume(): void;
    /** The card restarts its weather and has killed every tween on it: take down what was crossing the sky, keep the rest */
    land(): void;
    destroy(): void;
    /** Fly the season's fly-over, fire its volley or send its shooting star, now: the dev card's button (not in the first seasons bundles) */
    show?(): void;
}

export interface SeasonsViews {
    attach(host: SeasonsHost): SeasonsOverlay;
    /** A string of lights alone, for a card with no sky layers of its own (not in the first seasons bundles) */
    lights?(host: LightsHost): LightsOverlay;
}

/** The seasons that string lights along a card's top edge: all a forecast card or a sun tracker shows of a season */
export const LIGHT_SEASONS: readonly Season[] = ['christmas', 'halloween'];

/** The season whose lights a card strings now, if one runs */
export function lightSeason(seasonal: unknown, date: DateParts, place: SeasonPlace = {}): Season | null {
    return seasonsOn(seasonal, date, place).find(s => LIGHT_SEASONS.includes(s)) ?? null;
}

/** A card that strings the lights alone, as the lights bundle sees it (the sun tracker) */
export interface LightsHost {
    /** Where the string hangs: an empty element over the card's own box, behind its words */
    frame: HTMLElement;
    /** The card's own fill, which says whether a theme's card is light or dark */
    card: Element;
    /** Each bulb in its own colour (seasonal_lights_style: multi) */
    multi(): boolean;
    /** The sky's phase behind them: dawn, day, dusk or night */
    phase(): string;
    /** The theme's palette: no sky behind them */
    theme(): boolean;
    /** Reduced motion or animate: false */
    still(): boolean;
}

export interface LightsOverlay {
    /** String this season's lights, or with none take them down */
    update(season: Season | null): void;
    destroy(): void;
}
