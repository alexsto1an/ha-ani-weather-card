// The forecast's own words, in the languages the card speaks, and the
// one grammar every surface uses to say what turns: "Rain from 17:00 to
// 19:00", "Rain until 19:00", "Dry all day". They're in the forecast bundle
// with the drawings that use them, so the main bundle, loaded on every
// dashboard, doesn't carry them.
//
// Times are bound to their prepositions with no-break spaces, so a line
// never ends on "from". The noun names what falls ("Rain", never Home
// Assistant's "Rainy"); "Clear", never "Clear, night".

import { cardLanguage, LocaleSource } from './localize';
import { FC_WORDS_MORE } from './fc-words-more';

export interface FcWords {
    now: string;
    /** The Now control's spoken name */
    back: string;
    /** The slider's name */
    hours: string;
    hourly: string;
    daily: string;
    /** The chips' group name */
    show: string;
    today: string;
    tonight: string;
    /** The chips, full and short: temperature, feels like */
    temp: [string, string];
    feels: [string, string];
    /** Chance and amount, by what falls, full words */
    chance_rain: string;
    chance_snow: string;
    chance_sleet: string;
    amount_rain: string;
    amount_snow: string;
    amount_sleet: string;
    /** Their short words */
    chance: string;
    amount: string;
    /** Their spoken names */
    name_temp: string;
    name_feels: string;
    name_chance_rain: string;
    name_chance_snow: string;
    name_chance_sleet: string;
    name_amount_rain: string;
    name_amount_snow: string;
    name_amount_sleet: string;
    /** The other chips, full and short: the UV index, wind, gusts, humidity, dew point, cloud cover, pressure */
    chip_uv: [string, string];
    chip_wind: [string, string];
    chip_gust: [string, string];
    chip_humidity: [string, string];
    chip_dew: [string, string];
    chip_cloud: [string, string];
    chip_pressure: [string, string];
    /** The gusts chip's spoken name (the others are the readings' labels) */
    name_gust: string;
    /** A chip's spoken values: "{v} degrees", "{v} percent" */
    degrees: string;
    percent: string;
    /** A day, spoken: "{day}: {cond}, low {lo}, high {hi}", and ", {v} now" after today's */
    day_row: string;
    day_now: string;
    /** High and low: the letters, and spoken */
    h: string;
    l: string;
    high_low: string;
    /** What falls, starting a sentence */
    rain: string;
    snow: string;
    sleet: string;
    storms: string;
    /** The turning line: {k} what falls, {a} when it starts, {b} when it stops */
    from: string;
    from_to: string;
    until: string;
    all_day: string;
    all_night: string;
    /** The same with the noun left out, after a condition that already says it ("Thunderstorm until 19:00") */
    until_bare: string;
    all_day_bare: string;
    all_night_bare: string;
    dry_day: string;
    dry_night: string;
    dry_morning: string;
    /** Days only: "Rain today", "Rain tomorrow" */
    k_today: string;
    k_tomorrow: string;
    midnight: string;
    /** "{v}% chance" beside a word */
    chance_of: string;
    /** The conditions, as nouns */
    sunny: string;
    'clear-night': string;
    partlycloudy: string;
    cloudy: string;
    fog: string;
    rainy: string;
    pouring: string;
    lightning: string;
    'lightning-rainy': string;
    snowy: string;
    'snowy-rainy': string;
    hail: string;
    windy: string;
    'windy-variant': string;
    exceptional: string;
    /** The tap view */
    view: string;
    close: string;
    more: string;
    now_head: string;
    at_head: string;
    wind: string;
    gusts: string;
    humidity: string;
    dew_point: string;
    uv: string;
    /** Today's highest UV index (uv_max_entity), in the view */
    uv_max: string;
    /** A station's rain totals, in the view: this rain event, this week, month and year */
    rain_event: string; rain_week: string; rain_month: string; rain_year: string;
    cloud_cover: string;
    precipitation: string;
    visibility: string;
    pressure: string;
    feels_like: string;
    /** The nightstand */
    clock: string;
    alarm: string;
    gusts_to: string;
    freezing: string;
    /** An entity with no forecast */
    no_forecast: string;
}

const EN: FcWords = {
    now: 'Now', back: 'Back to now', hours: 'Hours ahead', hourly: 'Hourly forecast', daily: 'Daily forecast', show: 'Show',
    today: 'Today', tonight: 'Tonight',
    temp: ['Temp', 'Temp'], feels: ['Feels like', 'Feels like'],
    chance_rain: 'Rain chance', chance_snow: 'Snow chance', chance_sleet: 'Sleet chance',
    amount_rain: 'Rain amount', amount_snow: 'Snow amount', amount_sleet: 'Sleet amount',
    chance: 'Chance', amount: 'Amount',
    name_temp: 'Temperature', name_feels: 'Feels like',
    name_chance_rain: 'Chance of rain', name_chance_snow: 'Chance of snow', name_chance_sleet: 'Chance of sleet',
    name_amount_rain: 'Rain amount', name_amount_snow: 'Snow amount', name_amount_sleet: 'Sleet amount',
    chip_uv: ['UV index', 'UV'], chip_wind: ['Wind', 'Wind'], chip_gust: ['Gusts', 'Gusts'], chip_humidity: ['Humidity', 'Humidity'], chip_dew: ['Dew point', 'Dew'], chip_cloud: ['Cloud cover', 'Clouds'], chip_pressure: ['Pressure', 'Pressure'], name_gust: 'Wind gusts',
    degrees: '{v} degrees', percent: '{v} percent',
    day_row: '{day}: {cond}, low {lo}, high {hi}', day_now: ', {v} now',
    h: 'H', l: 'L', high_low: 'High {h}, low {l}',
    rain: 'Rain', snow: 'Snow', sleet: 'Sleet', storms: 'Storms',
    from: '{k} from {a}', from_to: '{k} from {a} to {b}', until: '{k} until {b}', all_day: '{k} all day', all_night: '{k} all night',
    until_bare: 'until {b}', all_day_bare: 'all day', all_night_bare: 'all night',
    dry_day: 'Dry all day', dry_night: 'Dry tonight', dry_morning: 'Dry this morning',
    k_today: '{k} today', k_tomorrow: '{k} tomorrow', midnight: 'midnight',
    chance_of: '{v}% chance',
    sunny: 'Clear', 'clear-night': 'Clear', partlycloudy: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', rainy: 'Rain', pouring: 'Heavy rain',
    lightning: 'Thunder', 'lightning-rainy': 'Thunderstorm', snowy: 'Snow', 'snowy-rainy': 'Sleet', hail: 'Hail', windy: 'Windy',
    'windy-variant': 'Windy', exceptional: 'Exceptional',
    view: 'Weather at {place}', close: 'Close', more: 'History and settings', now_head: 'Now', at_head: 'At {t}',
    wind: 'Wind', gusts: 'Gusts {v}', humidity: 'Humidity', dew_point: 'Dew point', uv: 'UV index', uv_max: 'Max UV today', rain_event: 'Rain event', rain_week: 'Rain this week', rain_month: 'Rain this month', rain_year: 'Rain this year', cloud_cover: 'Cloud cover',
    precipitation: 'Precipitation', visibility: 'Visibility', pressure: 'Pressure', feels_like: 'Feels like',
    clock: 'Clock and weather', alarm: 'Alarm', gusts_to: 'Gusts to {v} at {t}', freezing: '{v} at {t}',
    no_forecast: 'This weather entity has no forecast',
};

const DE: FcWords = {
    now: 'Jetzt', back: 'Zurück zu jetzt', hours: 'Kommende Stunden', hourly: 'Stündliche Vorhersage', daily: 'Tägliche Vorhersage', show: 'Anzeigen',
    today: 'Heute', tonight: 'Heute Nacht',
    temp: ['Temperatur', 'Temp.'], feels: ['Gefühlt', 'Gefühlt'],
    chance_rain: 'Regenrisiko', chance_snow: 'Schneerisiko', chance_sleet: 'Schneeregenrisiko',
    amount_rain: 'Regenmenge', amount_snow: 'Schneemenge', amount_sleet: 'Schneeregenmenge',
    chance: 'Risiko', amount: 'Menge',
    name_temp: 'Temperatur', name_feels: 'Gefühlte Temperatur',
    name_chance_rain: 'Regenwahrscheinlichkeit', name_chance_snow: 'Schneewahrscheinlichkeit', name_chance_sleet: 'Schneeregenwahrscheinlichkeit',
    name_amount_rain: 'Regenmenge', name_amount_snow: 'Schneemenge', name_amount_sleet: 'Schneeregenmenge',
    chip_uv: ['UV-Index', 'UV'], chip_wind: ['Wind', 'Wind'], chip_gust: ['Böen', 'Böen'], chip_humidity: ['Luftfeuchte', 'Feuchte'], chip_dew: ['Taupunkt', 'Taupunkt'], chip_cloud: ['Bewölkung', 'Wolken'], chip_pressure: ['Luftdruck', 'Druck'], name_gust: 'Windböen',
    degrees: '{v} Grad', percent: '{v} Prozent',
    day_row: '{day}: {cond}, Tiefstwert {lo}, Höchstwert {hi}', day_now: ', jetzt {v}',
    h: 'H', l: 'T', high_low: 'Höchstwert {h}, Tiefstwert {l}',
    rain: 'Regen', snow: 'Schnee', sleet: 'Schneeregen', storms: 'Gewitter',
    from: '{k} ab {a}', from_to: '{k} von {a} bis {b}', until: '{k} bis {b}', all_day: 'Den ganzen Tag {k}', all_night: 'Die ganze Nacht {k}',
    until_bare: 'bis {b}', all_day_bare: 'den ganzen Tag', all_night_bare: 'die ganze Nacht',
    dry_day: 'Den ganzen Tag trocken', dry_night: 'Heute Nacht trocken', dry_morning: 'Heute Morgen trocken',
    k_today: 'Heute {k}', k_tomorrow: 'Morgen {k}', midnight: 'Mitternacht',
    chance_of: '{v} % Risiko',
    sunny: 'Klar', 'clear-night': 'Klar', partlycloudy: 'Teilweise bewölkt', cloudy: 'Bewölkt', fog: 'Nebel', rainy: 'Regen', pouring: 'Starkregen',
    lightning: 'Gewitter', 'lightning-rainy': 'Gewitter', snowy: 'Schnee', 'snowy-rainy': 'Schneeregen', hail: 'Hagel', windy: 'Windig',
    'windy-variant': 'Windig', exceptional: 'Unwetter',
    view: 'Wetter, {place}', close: 'Schließen', more: 'Verlauf und Einstellungen', now_head: 'Jetzt', at_head: 'Um {t}',
    wind: 'Wind', gusts: 'Böen {v}', humidity: 'Luftfeuchte', dew_point: 'Taupunkt', uv: 'UV-Index', uv_max: 'UV-Maximum heute', rain_event: 'Regenereignis', rain_week: 'Regen diese Woche', rain_month: 'Regen diesen Monat', rain_year: 'Regen dieses Jahr', cloud_cover: 'Bewölkung',
    precipitation: 'Niederschlag', visibility: 'Sichtweite', pressure: 'Luftdruck', feels_like: 'Gefühlt',
    clock: 'Uhr und Wetter', alarm: 'Wecker', gusts_to: 'Böen bis {v} um {t}', freezing: '{v} um {t}',
    no_forecast: 'Diese Wetter-Entität hat keine Vorhersage',
};

const RU: FcWords = {
    now: 'Сейчас', back: 'Вернуться к текущему времени', hours: 'Ближайшие часы', hourly: 'Почасовой прогноз', daily: 'Прогноз по дням', show: 'Показать',
    today: 'Сегодня', tonight: 'Сегодня ночью',
    temp: ['Темп.', 'Темп.'], feels: ['По ощущениям', 'Ощущ.'],
    chance_rain: 'Вероятность дождя', chance_snow: 'Вероятность снега', chance_sleet: 'Вероятность мокрого снега',
    amount_rain: 'Количество дождя', amount_snow: 'Количество снега', amount_sleet: 'Количество мокрого снега',
    chance: 'Вероятность', amount: 'Количество',
    name_temp: 'Температура', name_feels: 'Ощущаемая температура',
    name_chance_rain: 'Вероятность дождя', name_chance_snow: 'Вероятность снега', name_chance_sleet: 'Вероятность мокрого снега',
    name_amount_rain: 'Количество дождя', name_amount_snow: 'Количество снега', name_amount_sleet: 'Количество мокрого снега',
    chip_uv: ['УФ-индекс', 'УФ'], chip_wind: ['Ветер', 'Ветер'], chip_gust: ['Порывы ветра', 'Порывы'], chip_humidity: ['Влажность', 'Влажн.'], chip_dew: ['Точка росы', 'Роса'], chip_cloud: ['Облачность', 'Облака'], chip_pressure: ['Давление', 'Давл.'], name_gust: 'Порывы ветра',
    degrees: '{v} градусов', percent: '{v} процентов',
    day_row: '{day}: {cond}, минимум {lo}, максимум {hi}', day_now: ', сейчас {v}',
    h: 'М', l: 'М', high_low: 'Максимум {h}, минимум {l}',
    rain: 'Дождь', snow: 'Снег', sleet: 'Мокрый снег', storms: 'Грозы',
    from: '{k} с {a}', from_to: '{k} с {a} до {b}', until: '{k} до {b}', all_day: '{k} весь день', all_night: '{k} всю ночь',
    until_bare: 'до {b}', all_day_bare: 'весь день', all_night_bare: 'всю ночь',
    dry_day: 'Весь день без осадков', dry_night: 'Ночью без осадков', dry_morning: 'Утром без осадков',
    k_today: '{k} сегодня', k_tomorrow: '{k} завтра', midnight: 'полночь',
    chance_of: 'Вероятность {v}%',
    sunny: 'Ясно', 'clear-night': 'Ясно', partlycloudy: 'Переменная облачность', cloudy: 'Облачно', fog: 'Туман', rainy: 'Дождь', pouring: 'Сильный дождь',
    lightning: 'Гроза', 'lightning-rainy': 'Гроза', snowy: 'Снег', 'snowy-rainy': 'Мокрый снег', hail: 'Град', windy: 'Ветрено',
    'windy-variant': 'Ветрено', exceptional: 'Неблагоприятные условия',
    view: 'Погода: {place}', close: 'Закрыть', more: 'История и настройки', now_head: 'Сейчас', at_head: 'В {t}',
    wind: 'Ветер', gusts: 'Порывы {v}', humidity: 'Влажность', dew_point: 'Точка росы', uv: 'УФ-индекс', uv_max: 'Максимальный УФ-индекс сегодня', rain_event: 'Текущий дождь', rain_week: 'Дождь за неделю', rain_month: 'Дождь за месяц', rain_year: 'Дождь за год', cloud_cover: 'Облачность',
    precipitation: 'Осадки', visibility: 'Видимость', pressure: 'Давление', feels_like: 'По ощущениям',
    clock: 'Часы и погода', alarm: 'Будильник', gusts_to: 'Порывы до {v} в {t}', freezing: '{v} в {t}',
    no_forecast: 'Для этой погодной сущности нет прогноза',
};

export const FC_WORDS: Record<string, FcWords> = { en: EN, de: DE, ru: RU, ...FC_WORDS_MORE };

/** The forecast's words in the dashboard's language ("pt-BR" → "pt" → English) */
export function fcWords(hass?: LocaleSource): FcWords {
    const lang = cardLanguage(hass).toLowerCase();
    return FC_WORDS[lang] ?? FC_WORDS[lang.split('-')[0]] ?? EN;
}

/** The profile's language is one of the forecast's own */
export function hasFcWords(hass?: LocaleSource): boolean {
    const lang = cardLanguage(hass).toLowerCase();
    return Object.prototype.hasOwnProperty.call(FC_WORDS, lang) || Object.prototype.hasOwnProperty.call(FC_WORDS, lang.split('-')[0]);
}

/** The language the words are in: the profile's when it's one of the forecast's own, else English (for lang, so a word breaks by its own language's rules) */
export function fcWordsLang(hass?: LocaleSource): string {
    return hasFcWords(hass) ? cardLanguage(hass) : 'en';
}

/** Fill a template's {names}; a time after a word is bound to it with a no-break space */
export function fill(template: string, vars: Record<string, string>): string {
    return template.replace(/ \{(a|b|t)\}/g, ' {$1}').replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}
