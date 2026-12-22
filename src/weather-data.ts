// Weather data processing for Animated Weather Card

import { HomeAssistant, HassEntity, AnimatedWeatherCardConfig } from './types';
import { convertWindSpeedToKmh, formatLocalizedNumber, lookup } from './utils';
import { CardString, localizeString, localizeUnit } from './localize';
import { UvLevel, uvLevel, uvLevels } from './metrics';
import { cardNow, cardDate } from './clock';

export { DEFAULT_METRICS, METRIC_KINDS, metricKinds, UV_LEVELS, UV_LEVEL_NAMES, uvLevel, uvLevels } from './metrics';
export type { MetricKind, UvLevel } from './metrics';

/** Home Assistant's English names for weather states, used when HA can't translate. */
export const HA_CONDITION_NAMES: Record<string, string> = {
    'clear-night': 'Clear, night',
    'cloudy': 'Cloudy',
    'exceptional': 'Exceptional',
    'fog': 'Fog',
    'hail': 'Hail',
    'lightning': 'Lightning',
    'lightning-rainy': 'Lightning, rainy',
    'partlycloudy': 'Partly cloudy',
    'pouring': 'Pouring',
    'rainy': 'Rainy',
    'snowy': 'Snowy',
    'snowy-rainy': 'Snowy, rainy',
    'sunny': 'Sunny',
    'windy': 'Windy',
    'windy-variant': 'Windy, cloudy',
};

/**
 * The condition as Home Assistant shows it, in the user's language
 * ("Partly cloudy", "Teilweise bewölkt"), never the raw state ("partlycloudy").
 */
export function conditionName(hass: HomeAssistant, entity: HassEntity): string {
    try {
        const localized = hass.formatEntityState?.(entity);
        if (localized && localized !== entity.state) return localized;
    } catch { /* older HA */ }
    return lookup(HA_CONDITION_NAMES, entity.state) || entity.state;
}

const toNumber = (raw: unknown): number | null => {
    if (raw === null || raw === undefined || raw === '') return null;
    const n = typeof raw === 'number' ? raw : parseFloat(String(raw));
    return isFinite(n) ? n : null;
};

/** The UV index now: uv_entity's state, else the weather entity's uv_index. Null when neither is a number */
export function readUv(hass: HomeAssistant | undefined, config: AnimatedWeatherCardConfig): number | null {
    const sensor = config.uv_entity ? toNumber(hass?.states[config.uv_entity]?.state) : null;
    return sensor ?? toNumber(config.entity ? hass?.states[config.entity]?.attributes?.uv_index : undefined);
}

/** A UV index as the card shows it, the number and its level's word ("6 High"), and the level, for its colour */
export function uvReading(hass: HomeAssistant | undefined, config: AnimatedWeatherCardConfig, value: number | null): { text: string; level: UvLevel | null } {
    if (value === null || !isFinite(value)) return { text: '--', level: null };
    const level = uvLevel(value, uvLevels(config));
    return { text: `${formatLocalizedNumber(Math.max(0, Math.round(value)), hass)} ${uvWord(hass, level)}`, level };
}

/** A UV level's word, in the card's language ("High") */
export function uvWord(hass: HomeAssistant | undefined, level: UvLevel): string {
    return localizeString(hass, `uv_${level}` as CardString);
}

/** A rain amount or rate as the card shows it: in its sensor's unit, to a tenth (a hundredth in inches) */
export function formatRain(value: number, unit: string, hass?: HomeAssistant): string {
    const decimals = /\bin\b|inch/i.test(unit) ? 2 : 1;
    return `${formatLocalizedNumber(Math.max(0, value), hass, decimals)} ${localizeUnit(unit, hass)}`.trim();
}

/** One rain sensor's value and unit; null when its state isn't a number */
export function rainSensor(hass: HomeAssistant | undefined, entityId: string | undefined, unit: string): { value: number; unit: string } | null {
    const e = entityId ? hass?.states[entityId] : undefined;
    const value = toNumber(e?.state);
    return value === null ? null : { value, unit: typeof e?.attributes?.unit_of_measurement === 'string' ? e.attributes.unit_of_measurement : unit };
}

/**
 * The rain reading: while it rains, the rate (rain_rate_entity above 0, "Rain now"); else today's rain (rain_entity,
 * "Rain today"). Null when neither sensor has a number
 */
export function readRain(hass: HomeAssistant | undefined, config: AnimatedWeatherCardConfig): { now: boolean; text: string } | null {
    const rate = rainSensor(hass, config.rain_rate_entity, 'mm/h');
    if (rate && rate.value > 0) return { now: true, text: formatRain(rate.value, rate.unit, hass) };
    const today = rainSensor(hass, config.rain_entity, 'mm');
    return today ? { now: false, text: formatRain(today.value, today.unit, hass) } : null;
}

/** The rain reading's label: "Rain now" with the rate, else "Rain today" */
export const rainLabel = (hass: HomeAssistant | undefined, now: boolean): string => localizeString(hass, now ? 'rain_now' : 'rain_today');

export interface SunData {
    sunrise: string | null;
    sunset: string | null;
    dawn: string | null;
    dusk: string | null;
    noon: string | null;
    elevation: number | null;
    aboveHorizon: boolean;
}

export interface WeatherData {
    temperature: string;
    weatherCondition: string;
    location: string;
    humidity: string;
    windSpeed: string;
    windSpeedValue: number; // Raw numeric value for animations
    /**
     * Wind bearing in degrees (0-360, north=0). HA convention: the direction
     * the wind is coming FROM. `null` if unknown / not provided by the entity.
     */
    windBearing: number | null;
    pressure: string;
    /** Raw numeric pressure value for trend comparison. `null` if unknown. */
    pressureValue: number | null;
    /** Localized "Feels like" temperature string with degree symbol, or null. */
    feelsLike: string | null;
    indoorTemperature: string;
    indoorHumidity: string;
    /** The UV index now (uv_entity, else the weather entity's), or null */
    uv: number | null;
    sun?: SunData;
}

/** The note under the conditions, in the two lengths the card picks between. */
export interface WeatherNote {
    /** One line, for short frames */
    line: string;
    /** Up to two lines, where there's room */
    note: string;
    /** When it was written (ms since the epoch), from `generated_at`; null when the source doesn't say */
    writtenAt: number | null;
}

/** How long a note stays true by default: "rain until three" is wrong by six. */
export const NOTE_MAX_AGE_MINUTES = 180;

/**
 * The note from `note_entity`: its state is the short line, `note_attribute`
 * ("note") the longer one. Either length stands in for a missing other.
 */
export function readNote(hass: HomeAssistant | undefined, config: AnimatedWeatherCardConfig): WeatherNote | null {
    const entity = config.note_entity ? hass?.states[config.note_entity] : undefined;
    if (!entity) return null;
    const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
    const state = entity.state === 'unknown' || entity.state === 'unavailable' ? '' : text(entity.state);
    const long = text(entity.attributes?.[config.note_attribute || 'note']);
    if (!state && !long) return null;
    const written = Date.parse(entity.attributes?.generated_at);
    return { line: state || long, note: long || state, writtenAt: Number.isNaN(written) ? null : written };
}

/**
 * When a note stops being true: `note_max_age` minutes after it was written.
 * Null when it never goes stale (no `generated_at`, or a max age of 0): the
 * entity's owner keeps it current.
 */
export function noteExpiresAt(note: WeatherNote, config: AnimatedWeatherCardConfig): number | null {
    const maxAge = Number(config.note_max_age ?? NOTE_MAX_AGE_MINUTES);
    if (note.writtenAt === null || !(maxAge > 0)) return null;
    return note.writtenAt + maxAge * 60_000;
}

/**
 * The card's readings from Home Assistant: the weather entity and the sensors the card names
 */
export function processWeatherData(
    hass: HomeAssistant | undefined,
    config: AnimatedWeatherCardConfig
): WeatherData {
    if (!hass) {
        return {
            temperature: "--",
            weatherCondition: "",
            location: config.name || "",
            humidity: "--",
            pressure: "--",
            pressureValue: null,
            feelsLike: null,
            windSpeed: "--",
            windSpeedValue: 0,
            windBearing: null,
            indoorTemperature: "--",
            indoorHumidity: "--",
            uv: null
        };
    }
    return processHomeAssistantData(hass, config);
}

const CARDINAL_BEARINGS: Record<string, number> = {
    N: 0, NNE: 22.5, NE: 45, ENE: 67.5,
    E: 90, ESE: 112.5, SE: 135, SSE: 157.5,
    S: 180, SSW: 202.5, SW: 225, WSW: 247.5,
    W: 270, WNW: 292.5, NW: 315, NNW: 337.5,
};

/**
 * A wind bearing in degrees (0-360, north 0) from degrees or a compass point
 * like "NNE": the direction the wind comes from, as Home Assistant reports
 * it. Null when it can't be read, such as an unavailable sensor.
 */
export function windBearingOf(raw: unknown): number | null {
    const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? parseFloat(raw) : NaN;
    if (isFinite(n)) return ((n % 360) + 360) % 360;
    return typeof raw === 'string' ? CARDINAL_BEARINGS[raw.trim().toUpperCase()] ?? null : null;
}

/**
 * The decimals the temperatures show (temperature_decimals): one, or none.
 * Anything else YAML holds falls back to none.
 */
export function temperatureDecimals(config: AnimatedWeatherCardConfig): 0 | 1 {
    return Number(config.temperature_decimals) === 1 ? 1 : 0;
}

/**
 * Process Home Assistant weather entity data
 */
function processHomeAssistantData(hass: HomeAssistant, config: AnimatedWeatherCardConfig): WeatherData {
    if (!config.entity) {
        throw new Error('Weather entity is required');
    }
    const entity = hass.states[config.entity];
    if (!entity) {
        throw new Error(`Entity ${config.entity} not found`);
    }

    // Get temperature from outdoor sensor if configured, otherwise from weather entity
    let temperatureValue: number;
    if (config.outdoor_sensor_entity) {
        const outdoorSensor = hass.states[config.outdoor_sensor_entity];
        if (outdoorSensor && outdoorSensor.state && !isNaN(parseFloat(outdoorSensor.state))) {
            temperatureValue = parseFloat(outdoorSensor.state);
        } else {
            // Fallback to weather entity temperature
            temperatureValue = entity.attributes.temperature;
        }
    } else {
        // Use weather entity temperature
        temperatureValue = entity.attributes.temperature;
    }

    // Whole degrees round as they always have; one decimal is the locale's own
    const decimals = temperatureDecimals(config);
    const formatTemperature = (n: number) => formatLocalizedNumber(decimals ? n : Math.round(n), hass, decimals);
    const temperature = temperatureValue != null && !isNaN(temperatureValue)
        ? formatTemperature(temperatureValue)
        : "--";
    const weatherCondition = conditionName(hass, entity);

    // Use name from config if provided, otherwise use entity friendly name
    const location = config.name || entity.attributes.friendly_name || "";

    // Get humidity from sensor or weather entity
    const parseHumidity = (raw: unknown): string | null => {
        const n = typeof raw === 'number' ? raw : parseFloat(raw as string);
        return isFinite(n) ? formatLocalizedNumber(Math.round(n), hass) + "%" : null;
    };
    let humidity = "--";
    if (config.humidity_sensor_entity) {
        const humiditySensor = hass.states[config.humidity_sensor_entity];
        humidity = (humiditySensor && parseHumidity(humiditySensor.state))
            || parseHumidity(entity.attributes.humidity)
            || "--";
    } else {
        humidity = parseHumidity(entity.attributes.humidity) || "--";
    }

    // Wind speed from your own sensor, else the weather entity: shown in its
    // own unit, converted to km/h for how fast the weather moves
    let windSpeed = "--";
    let windSpeedValue = 10; // Default fallback wind speed (km/h) for animations
    const readWindSpeed = (raw: unknown, unit: string | undefined): boolean => {
        const n = typeof raw === 'number' ? raw : parseFloat(raw as string);
        if (!isFinite(n)) return false;
        windSpeedValue = convertWindSpeedToKmh(n, unit || "km/h");
        windSpeed = formatLocalizedNumber(Math.round(n), hass) + " " + localizeUnit(unit || "km/h", hass);
        return true;
    };
    const windSpeedSensor = config.wind_speed_sensor_entity ? hass.states[config.wind_speed_sensor_entity] : undefined;
    if (!(windSpeedSensor && readWindSpeed(windSpeedSensor.state, windSpeedSensor.attributes?.unit_of_measurement))) {
        readWindSpeed(entity.attributes.wind_speed, entity.attributes.wind_speed_unit);
    }

    // Wind direction from your own sensor, else the weather entity's bearing
    const windDirectionSensor = config.wind_direction_sensor_entity ? hass.states[config.wind_direction_sensor_entity] : undefined;
    const windBearing = windBearingOf(windDirectionSensor?.state) ?? windBearingOf(entity.attributes.wind_bearing);

    // Get pressure from sensor or weather entity. Use 2 decimals for inHg,
    // integer otherwise. Format via Intl so locales using comma decimals
    // (e.g. de-DE, fr-FR) display "29,92" instead of "29.92".
    const formatPressure = (raw: unknown, unit: string): string | null => {
        const n = typeof raw === 'number' ? raw : parseFloat(raw as string);
        if (!isFinite(n)) return null;
        const decimals = unit.toLowerCase() === 'inhg' ? 2 : 0;
        return formatLocalizedNumber(n, hass, decimals) + " " + localizeUnit(unit, hass);
    };
    const parsePressureNumber = (raw: unknown): number | null => {
        const n = typeof raw === 'number' ? raw : parseFloat(raw as string);
        return isFinite(n) ? n : null;
    };
    let pressure = "--";
    let pressureValue: number | null = null;
    if (config.pressure_sensor_entity) {
        const pressureSensor = hass.states[config.pressure_sensor_entity];
        if (pressureSensor) {
            const unit = pressureSensor.attributes.unit_of_measurement || "hPa";
            const formatted = formatPressure(pressureSensor.state, unit);
            if (formatted) {
                pressure = formatted;
                pressureValue = parsePressureNumber(pressureSensor.state);
            }
        }
        if (pressure === "--" && entity.attributes.pressure !== undefined) {
            const unit = entity.attributes.pressure_unit || "hPa";
            pressure = formatPressure(entity.attributes.pressure, unit) || "--";
            pressureValue = parsePressureNumber(entity.attributes.pressure);
        }
    } else if (entity.attributes.pressure !== undefined) {
        const unit = entity.attributes.pressure_unit || "hPa";
        pressure = formatPressure(entity.attributes.pressure, unit) || "--";
        pressureValue = parsePressureNumber(entity.attributes.pressure);
    }

    // Get "feels like" temperature if a sensor is configured. Falls back to
    // the weather entity's `apparent_temperature` attribute when present.
    let feelsLike: string | null = null;
    let feelsLikeRaw: unknown;
    if (config.feels_like_entity) {
        feelsLikeRaw = hass.states[config.feels_like_entity]?.state;
    }
    if (feelsLikeRaw === undefined && entity.attributes.apparent_temperature !== undefined) {
        feelsLikeRaw = entity.attributes.apparent_temperature;
    }
    if (feelsLikeRaw !== undefined) {
        const n = typeof feelsLikeRaw === 'number' ? feelsLikeRaw : parseFloat(feelsLikeRaw as string);
        if (isFinite(n)) {
            feelsLike = formatTemperature(n) + "°";
        }
    }

    // Get indoor temperature from sensor
    let indoorTemperature = "--";
    if (config.indoor_temperature_entity) {
        const indoorTempSensor = hass.states[config.indoor_temperature_entity];
        if (indoorTempSensor && indoorTempSensor.state && !isNaN(parseFloat(indoorTempSensor.state))) {
            indoorTemperature = formatTemperature(parseFloat(indoorTempSensor.state)) + "°";
        }
    }

    // Get indoor humidity from sensor
    let indoorHumidity = "--";
    if (config.indoor_humidity_entity) {
        const indoorHumiditySensor = hass.states[config.indoor_humidity_entity];
        if (indoorHumiditySensor && indoorHumiditySensor.state && !isNaN(parseFloat(indoorHumiditySensor.state))) {
            indoorHumidity = formatLocalizedNumber(Math.round(parseFloat(indoorHumiditySensor.state)), hass) + "%";
        }
    }

    // Get sun data if sun entity is configured
    let sun: SunData | undefined;
    if (config.sun_entity) {
        const sunEntity = hass.states[config.sun_entity];
        if (sunEntity) {
            sun = {
                sunrise: sunEntity.attributes.next_rising || null,
                sunset: sunEntity.attributes.next_setting || null,
                dawn: sunEntity.attributes.next_dawn || null,
                dusk: sunEntity.attributes.next_dusk || null,
                noon: sunEntity.attributes.next_noon || null,
                elevation: sunEntity.attributes.elevation ?? null,
                aboveHorizon: sunEntity.state === 'above_horizon'
            };
        }
    }

    return {
        temperature,
        weatherCondition,
        location,
        humidity,
        windSpeed,
        windSpeedValue,
        windBearing,
        pressure,
        pressureValue,
        feelsLike,
        indoorTemperature,
        indoorHumidity,
        uv: readUv(hass, config),
        sun
    };
}