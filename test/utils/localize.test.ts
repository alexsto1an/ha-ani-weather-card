import { describe, it, expect, afterEach } from 'vitest';
import { localizeString, useAmPm, formatTime, formatDuration, timeHtml, cardLanguage, CARD_STRINGS, localizeUnit } from '../../src/localize';
import { FC_WORDS } from '../../src/fc-words';

// 19:12 local time, whatever zone the tests run in
const evening = (() => { const d = new Date(2026, 9, 13, 19, 12); return d.toISOString(); })();

describe('card strings', () => {
    it('uses the user language, then the base language, then English', () => {
        expect(localizeString({ locale: { language: 'de' } }, 'sunrise')).toBe('Sonnenaufgang');
        expect(localizeString({ locale: { language: 'pt-BR' } }, 'sunset')).toBe('Pôr do sol');
        expect(localizeString({ locale: { language: 'ja' } }, 'moon')).toBe('Moon');
        expect(localizeString(undefined, 'feels_like')).toBe('Feels like');
    });

    it('prefers the profile language over the server language', () => {
        expect(cardLanguage({ language: 'en', locale: { language: 'fr' } })).toBe('fr');
        expect(cardLanguage({ language: 'nl' })).toBe('nl');
    });

    it('fills in placeholders', () => {
        expect(localizeString({ locale: { language: 'fr' } }, 'in_duration', { duration: '2 h' })).toBe('dans 2 h');
    });

    it('has every forecast word in every language', () => {
        const keys = Object.keys(FC_WORDS.en);
        expect(Object.keys(FC_WORDS).sort()).toEqual(Object.keys(CARD_STRINGS).sort());
        for (const [language, strings] of Object.entries(FC_WORDS)) {
            expect(Object.keys(strings).sort(), language).toEqual([...keys].sort());
            for (const key of keys) expect(strings[key as keyof typeof strings], `${language}.${key}`).toBeTruthy();
        }
    });

    it('has every string in every language', () => {
        const keys = Object.keys(CARD_STRINGS.en);
        for (const [language, strings] of Object.entries(CARD_STRINGS)) {
            for (const key of keys) {
                expect(strings[key as keyof typeof strings], `${language}.${key}`).toBeTruthy();
            }
        }
    });
});

describe('times', () => {
    it('follows the 12/24-hour setting like Home Assistant', () => {
        expect(useAmPm({ locale: { language: 'en', time_format: '12' } })).toBe(true);
        expect(useAmPm({ locale: { language: 'en', time_format: '24' } })).toBe(false);
        expect(useAmPm({ locale: { language: 'de', time_format: 'language' } })).toBe(false);
        expect(useAmPm({ locale: { language: 'en-US', time_format: 'language' } })).toBe(true);
        expect(useAmPm(undefined)).toBeUndefined();
    });

    it('formats in the dashboard language and format', () => {
        expect(formatTime(evening, { locale: { language: 'de', time_format: '24' } })).toBe('19:12');
        expect(formatTime(evening, { locale: { language: 'en', time_format: '24' } })).toBe('19:12');
        expect(formatTime(evening, { locale: { language: 'en', time_format: '12' } })).toMatch(/^7:12\s?PM$/);
        expect(formatTime(null, {})).toBe('--');
        expect(formatTime('not a date', {})).toBe('--');
    });

    it('splits AM/PM off so the numerals carry the weight', () => {
        expect(timeHtml('7:12 PM', 'ampm')).toBe('7:12<span class="ampm">PM</span>');
        expect(timeHtml('19:12', 'ampm')).toBe('19:12');
    });
});

describe('durations', () => {
    const intl = Intl as unknown as { DurationFormat?: unknown, NumberFormat?: unknown };
    const originalDuration = intl.DurationFormat;
    const originalNumber = intl.NumberFormat;
    afterEach(() => { intl.DurationFormat = originalDuration; intl.NumberFormat = originalNumber; });

    it('falls back to "8h 43m" where the browser cannot format durations', () => {
        intl.DurationFormat = undefined;
        intl.NumberFormat = undefined;
        expect(formatDuration(8 + 43 / 60, { locale: { language: 'de' } })).toBe('8h 43m');
        expect(formatDuration(0.5, { locale: { language: 'de' } })).toBe('30m');
    });

    it('keeps Ukrainian duration units on older browsers', () => {
        intl.DurationFormat = undefined;
        intl.NumberFormat = undefined;
        expect(formatDuration(8 + 43 / 60, { locale: { language: 'uk-UA' } })).toBe('8\u00a0год 43\u00a0хв');
        expect(formatDuration(0.5, { locale: { language: 'uk' } })).toBe('30\u00a0хв');
    });

    it('uses the browser duration format in the dashboard language when there is one', () => {
        const calls: unknown[] = [];
        intl.DurationFormat = class {
            constructor(locale: string, options: object) { calls.push([locale, options]); }
            format(d: { hours?: number; minutes: number }) { return `${d.hours ?? 0} Std. ${d.minutes} Min.`; }
        };
        expect(formatDuration(8 + 43 / 60, { locale: { language: 'de' } })).toBe('8 Std. 43 Min.');
        expect(calls[0]).toEqual(['de', { style: 'narrow' }]);
    });

    it('uses the browser duration format in the dashboard language on older browsers', () => {
        intl.DurationFormat = undefined;
        const calls: unknown[] = [];
        intl.NumberFormat = class {
            private unit?: string;
            constructor(locale: string, options: { unit?: string }) {
                this.unit = options?.unit;
                calls.push([locale, options]);
            }
            format(value: string) {
                return this.unit === 'hour' ? `${value ?? 0} ч` : this.unit === 'minute' ?`${value} мин` : '';
            }
        };
        expect(formatDuration(8 + 43 / 60, { locale: { language: 'ru' } })).toBe('8 ч 43 мин');
        expect(calls[0]).toEqual(['ru', { style: 'unit', unit: 'hour', unitDisplay: 'narrow' }]);
        expect(calls[1]).toEqual(['ru', { style: 'unit', unit: 'minute', unitDisplay: 'narrow' }]);
    });
});

describe('localizeUnit', () => {
    const intl = Intl as unknown as { NumberFormat?: unknown };
    const originalNumber = intl.NumberFormat;
    afterEach(() => { intl.NumberFormat = originalNumber; });

    it.each(['uk','ru'])('translates from the CARD_UNIT_STRINGS.%s table', (language: string) => {
        intl.NumberFormat = undefined;
        const hass = { locale: { language } };

        expect(localizeUnit('hPa', hass)).toBe('гПа');
        expect(localizeUnit('mmHg', hass)).toBe('мм рт.ст.');
    });

    it.each(['en', 'de', 'fr'])('no %s translation gets original from the CARD_UNIT_STRINGS.en table', (language: string) => {
        intl.NumberFormat = undefined;
        const hass = { locale: { language } };

        expect(localizeUnit('hPa', hass)).toBe('hPa');
        expect(localizeUnit('mmHg', hass)).toBe('mmHg');
    });

    it('uses Intl.NumberFormat for units not in the table', () => {
        const hass = { locale: { language: 'ru' } };
        const calls: unknown[] = [];
        intl.NumberFormat = class {
            constructor(locale: string, options: { style?: string, unit?: string, unitDisplay?: string }) { calls.push([locale, options]); }
            formatToParts(value: string) {
                return [
                    { type: 'integer', value: '0' },
                    { type: 'literal', value: ' ' },
                    { type: 'unit', value: 'мм' }
                ] }
        };
        expect(localizeUnit('mm', hass)).toBe('мм');
        expect(calls[0]).toEqual(['ru', { style: 'unit', unit: 'millimeter', unitDisplay: 'short' }]);
    });

    it('falls back to the raw string if hass or unit is missing', () => {
        intl.NumberFormat = undefined;
        expect(localizeUnit(undefined, { locale: { language: 'ru' } })).toBe('');
        expect(localizeUnit('hPa', undefined)).toBe('hPa');
        expect(localizeUnit('unknown-unit', { locale: { language: 'ru' } })).toBe('unknown-unit');
    });
});
