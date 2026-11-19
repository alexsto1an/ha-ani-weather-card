// The hourly row (an hour to a column, an icon every hour, the value on the
// line), its four chips, and the daily list with its range bars and the dot
// for now. One module draws them for every surface: the weather card's
// section, the forecast card, the strip, the view that opens on tap and the
// wall.
//
// Nothing here knows about the sky: the row is a ruler (setOffset) that the
// slide moves, the chips change what the one line says, and every colour is
// currentColor, the card's own sky variables, the icons' light, or the
// fixed temperature scale.

import { CURVE, HOUR, clamp, css, ease, esc, num, reducedMotion, spring, whole } from './fc-core';
import { dayKey, localizeUnit } from './localize';
import { HourRow, METRICS, METRIC_FIELD, Metric, Week, dayName } from './fc-data';
import { FcWords, fill } from './fc-words';
import { Tints, glyph } from './fc-glyphs';
import type { HomeAssistant } from './types';

export const ROW_MOTION = {
    flex: 0.30,                 // s: the line's points and the now-dot, critically damped
    valueOut: 110, valueIn: 200, valueSwap: 120,
    select: 230,                // ms: the chip's capsule
    barsGrow: 220, lineOut: 120,
    wipe: 420,                  // ms: the bars arriving, one wipe across the week's scale
    dotIn: 120,                 // ms: today's dot, as the wipe's edge passes it
    rescale: 320,
    step: 600,                  // ms: the hour passing
};

// ── The temperature scale (fixed in °C, so a warm week looks warm) ─────────
// Cold is the sky's own light, the middle is the text's white, warm is the card's sun.
export const TEMP_STOPS: ReadonlyArray<readonly [number, string]> = [[-12, '#a6cffa'], [0, '#b1daf8'], [10, '#d9effb'], [17, '#f7fafe'], [24, '#ffd67a'], [32, '#ffc070']];
/** The scale as a CSS gradient across a track from min to max, in the entity's unit */
export function scaleGradient(min: number, max: number, fahrenheit = false): string {
    const span = Math.max(1e-6, max - min);
    const stops = TEMP_STOPS.map(([t, c]) => {
        const v = fahrenheit ? t * 9 / 5 + 32 : t;
        return `${c} ${(((v - min) / span) * 100).toFixed(2)}%`;
    });
    return `linear-gradient(90deg, ${stops.join(', ')})`;
}

export type Noun = 'rain' | 'snow' | 'sleet';
export function chipLabels(W: FcWords, noun: Noun): Record<Metric, [string, string]> {
    return {
        temp: W.temp, feels: W.feels, chance: [W[`chance_${noun}`], W.chance], amount: [W[`amount_${noun}`], W.amount],
        uv: W.chip_uv, wind: W.chip_wind, gust: W.chip_gust, humidity: W.chip_humidity, dew: W.chip_dew, cloud: W.chip_cloud, pressure: W.chip_pressure,
    };
}
export function chipName(W: FcWords, m: Metric, noun: Noun): string {
    const names: Record<Metric, string> = {
        temp: W.name_temp, feels: W.name_feels, chance: W[`name_chance_${noun}`], amount: W[`name_amount_${noun}`],
        uv: W.uv, wind: W.wind, gust: W.name_gust, humidity: W.humidity, dew: W.dew_point, cloud: W.cloud_cover, pressure: W.pressure,
    };
    return names[m];
}

// ── The metrics: how each is drawn ─────────────────────────────────────────
/** The wind's and the pressure's units, as the weather entity gives them */
export interface Units { wind: string; pressure: string }
/**
 * On its own scale: a temperature, the pressure. Every other metric runs from zero, and an hour of nothing has no
 * value and no bar. Only the temperatures' figures sit on the line: four figures of pressure would leave dashes of
 * line between them that read as minus signs, so they stand over their points as the rest do.
 */
const RANGE: ReadonlySet<Metric> = new Set<Metric>(['temp', 'feels', 'dew', 'pressure']);
const DEGREES: ReadonlySet<Metric> = new Set<Metric>(['temp', 'feels', 'dew']);
/** Each wind unit per km/h, for the least the wind's scale shows (20 km/h), so a calm day stays low */
const WIND_PER_KMH: Record<string, number> = { 'km/h': 1, 'mph': 0.6214, 'm/s': 0.2778, 'kn': 0.54, 'ft/s': 0.9113 };
/** Each pressure unit per hPa, for the least the pressure's scale shows (10 hPa), so a steady day stays flat */
const PRESSURE_PER_HPA: Record<string, number> = { 'hpa': 1, 'mbar': 1, 'inhg': 0.02953, 'mmhg': 0.75006, 'kpa': 0.1, 'cbar': 0.1, 'psi': 0.0145, 'pa': 100 };
const per = (table: Record<string, number>, unit: string) => (Object.prototype.hasOwnProperty.call(table, unit) ? table[unit] : 1);
export const windLeast = (u: Units) => 20 * per(WIND_PER_KMH, u.wind);
export const pressureLeast = (u: Units) => 10 * per(PRESSURE_PER_HPA, u.pressure.toLowerCase());
/** The pressure's decimals in its unit: two in inHg and psi, one in kPa, none in hPa */
export const pressureDigits = (u: Units) => ({ inhg: 2, psi: 2, kpa: 1, cbar: 1 } as Record<string, number>)[u.pressure.toLowerCase()] ?? 0;
const DEFAULT_UNITS: Units = { wind: 'km/h', pressure: 'hPa' };
/** The UV index's scale reaches at least 11, the top of its "very high" */
const UV_TOP = 11;
/** A metric's value in a spoken row: degrees, a percentage, or the figure with its unit */
function spokenValue(W: FcWords, m: Metric, v: number, o: { lang: string; unit?: string; units: Units; digits: number }): string {
    switch (m) {
        case 'temp': case 'feels': case 'dew': return fill(W.degrees, { v: whole(v) });
        case 'chance': case 'humidity': case 'cloud': return fill(W.percent, { v: String(Math.round(v)) });
        case 'amount': return `${num(v, o.lang, o.digits)} ${o.unit ?? ''}`.trim();
        case 'uv': return num(Math.round(v), o.lang);
        case 'wind': case 'gust': return `${num(Math.round(v), o.lang)} ${o.units.wind}`;
        case 'pressure': return `${num(v, o.lang, pressureDigits(o.units), false)} ${o.units.pressure}`;
    }
}
/** The wind's arrow beside its figure: where it blows, as the card's own arrow points */
const windArrow = (bearing: number | null) => (bearing === null ? ''
    : `<svg class="fc-dir" viewBox="0 0 10 10" aria-hidden="true" focusable="false" style="transform:rotate(${Math.round(bearing + 180) % 360}deg)"><path d="M5 .6 8.6 9.2 5 7.1 1.4 9.2Z"/></svg>`);

let uid = 0;

// ════════════════════════════════════════════════════════════════════════════
// The hourly row
// ════════════════════════════════════════════════════════════════════════════
export interface HourlyOptions {
    hass?: HomeAssistant;
    W: FcWords;
    lang: string;
    hours: HourRow[];
    /** The live reading, for "Now" */
    current?: number;
    metric: Metric;
    has: Record<Metric, boolean>;
    noun: Noun;
    /** px per hour */
    pitch: number;
    /** px: the line's zone */
    plot?: number;
    valueHeight?: number;
    valueLift?: number;
    gapPad?: number;
    /** false: no icons (the narrow ladder's step) */
    glyphs?: boolean;
    glyphSize?: number;
    /** The light of hour i's icon, or null on a theme palette */
    tints?: (i: number) => Tints | null;
    /** The amount's unit ("mm", "in") */
    unit?: string;
    /** The wind's and the pressure's units */
    units?: Units;
    fahrenheit?: boolean;
    /** A label, an icon and a value every n hours (the wall's two-hour columns) */
    every?: number;
    /** Values stand above a whole line instead of on it (the wall) */
    above?: boolean;
    /** The line starts at a dot on the needle (the wall) */
    startDot?: boolean;
    /** The start dot's radius, px (5) */
    dotR?: number;
    /** With above: every value on one line at the plot's top, the line free below them (the wall), not each over its point */
    flat?: boolean;
    /**
     * The graph, the same for every metric (forecast_graph): a line (the default), the line with a soft fill under it,
     * bars, or none, the values alone on one line
     */
    graph?: Graph;
    conditionName(c: string): string;
}
export type Graph = 'line' | 'area' | 'bars' | 'none';
export const GRAPHS: readonly Graph[] = ['line', 'area', 'bars', 'none'];
/** forecast_graph as the rows take it: one of the four, else the line */
export const graphOf = (v: unknown): Graph => (GRAPHS as readonly unknown[]).includes(v) ? v as Graph : 'line';
export interface Hourly {
    el: HTMLElement;
    pitch: number;
    hours: HourRow[];
    empty: boolean;
    setOffset(px: number): void;
    offset(): number;
    setMetric(m: Metric, o?: { animate?: boolean }): void;
    metric(): Metric;
    remeasure(): void;
    retint(): void;
    step(done?: () => void): void;
    /** The needle's capsule, and the hour it names (0: "Now"); the slide calls select as the needle crosses an hour */
    cap: HTMLElement | null;
    select(k: number): void;
    /** While the capsule shows, the labels that reach it fade */
    lens(on: boolean): void;
    destroy(): void;
}

/**
 * How many hours a row shows across a width: one about every 54 px, so a wider card shows more hours rather than
 * wider gaps between them, and never fewer than a phone's six (eight on a wide card) at the row's own size
 */
export function hourCols(width: number, min: number, scale = 1): number {
    // Larger hours (forecast_size) stand further apart, so there are fewer of them
    const k = Math.max(1, scale);
    return Math.max(k > 1 ? Math.max(3, Math.round(min / k)) : min, Math.round(width / (54 * k)));
}

export function createHourly(o: HourlyOptions): Hourly {
    const W = o.W;
    const hrs = o.hours.map(h => ({ ...h }));
    const n = hrs.length;
    const pitch = o.pitch;
    const H = o.plot ?? 44;
    const vh = o.valueHeight ?? 20;
    const id = `fcm${++uid}`;
    const el = document.createElement('div');
    el.className = 'fc-hourly';
    el.setAttribute('data-fc-hourly', '');
    el.style.setProperty('--fc-pitch', `${pitch}px`);
    el.style.setProperty('--fc-plot', `${H}px`);
    let metric: Metric = o.has[o.metric] ? o.metric : (METRICS.find(m => o.has[m]) ?? 'temp');
    const noop = { el, pitch, hours: hrs, empty: true, setOffset() {}, offset: () => 0, setMetric() {}, metric: () => metric, remeasure() {}, retint() {}, step(d?: () => void) { d?.(); }, cap: null, select() {}, lens() {}, destroy() { el.remove(); } };
    if (!n) { el.hidden = true; return noop; }
    if (o.current !== undefined && isFinite(o.current)) hrs[0] = { ...hrs[0], temp: o.current };
    el.dataset.metric = metric;

    // ── Scales, computed once for every hour the row can reach, so nothing rescales under a thumb ──
    const units = o.units ?? DEFAULT_UNITS;
    const val = (h: HourRow, m: Metric): number | null => (m === 'feels' ? h.feels ?? h.temp : h[m]);
    /** A range's middle and span over the hours, never flatter than its least: a flat day never draws a cliff */
    const rangeOf = (ms: Metric[], least: number) => {
        const v = hrs.flatMap(h => ms.map(m => h[m])).filter((x): x is number => x !== null);
        const lo = v.length ? Math.min(...v) : 0, hi = v.length ? Math.max(...v) : 1;
        return { mid: (lo + hi) / 2, span: Math.max(least, hi - lo) };
    };
    // The temperatures share one scale, so Temp and Feels like keep the values where they agree; 8 °C (14.4 °F) at least
    const degrees = o.fahrenheit ? 14.4 : 8;
    const temps = rangeOf(['temp', 'feels'], degrees);
    const ranges: Partial<Record<Metric, { mid: number; span: number }>> = {
        temp: temps, feels: temps, dew: rangeOf(['dew'], degrees), pressure: rangeOf(['pressure'], pressureLeast(units)),
    };
    const graph = graphOf(o.graph);
    const bars = graph === 'bars', bare = graph === 'none';
    // On the line: half a figure above and below its travel; above it (the wall), or over a bar: the figure stands over
    // the highest point. A bar never shrinks below a sixth of its travel, so the coldest hour is still a bar
    const up = o.above || bars;
    const base = H - 2.5;
    const tTop = up ? vh + (o.valueLift ?? 1) : vh / 2;
    const tBottom = bars ? base - Math.max(4, (base - (vh + (o.valueLift ?? 1))) / 6) : o.above ? H - 4 : H - vh / 2;
    const travel = tBottom - tTop;
    const lift = H - 3 - vh;
    // From zero: each to its top. The wind and its gusts share one, so the gusts stand over the wind
    const windTop = Math.max(windLeast(units), ...hrs.flatMap(h => [h.wind ?? 0, h.gust ?? 0]));
    const tops: Partial<Record<Metric, number>> = {
        chance: 100, humidity: 100, cloud: 100, amount: Math.max(o.unit === 'in' ? 0.08 : 2, ...hrs.map(h => h.amount ?? 0)),
        uv: Math.max(UV_TOP, ...hrs.map(h => h.uv ?? 0)), wind: windTop, gust: windTop,
    };
    // A range whose figures stand over its points (the pressure, on a line) travels below them
    const overTop = vh + (o.valueLift ?? 1), overTravel = H - 4 - overTop;
    const yOf = (m: Metric, h: HourRow): number => {
        const r = ranges[m];
        if (r) {
            const [top, tr] = onLine(m) || up || bare ? [tTop, travel] : [overTop, overTravel];
            return top + tr / 2 - (((val(h, m) ?? r.mid) - r.mid) / r.span) * tr;
        }
        return base - clamp(Math.max(0, val(h, m) ?? 0) / tops[m]!) * lift;
    };
    // The amount's number on the wettest hour of each wet run carries the unit
    const peaks = new Set<number>();
    for (let i = 0; i < n; i++) {
        if ((hrs[i].amount ?? 0) <= 0) continue;
        let j = i, best = i;
        while (j < n && (hrs[j].amount ?? 0) > 0) { if ((hrs[j].amount ?? 0) > (hrs[best].amount ?? 0)) best = j; j++; }
        peaks.add(best); i = j;
    }
    const digits = o.unit === 'in' ? 2 : 1;
    const every = Math.max(1, o.every ?? 1);
    const shown = (i: number) => i % every === 0;
    const pct = (v: number) => `${num(Math.round(v), o.lang)}<i class="fc-pct">%</i>`;
    /** An hour's figure for a metric: empty where there's nothing (no value, or none of what runs from zero) */
    function textOf(m: Metric, h: HourRow, i: number): string {
        const v = val(h, m);
        if (!shown(i) || v === null) return '';
        switch (m) {
            case 'temp': case 'feels': case 'dew': return whole(v);
            case 'chance': case 'humidity': case 'cloud': return Math.round(v) > 0 ? pct(v) : '';
            case 'amount': return v > 0 ? `${num(v, o.lang, digits)}${peaks.has(i) && o.unit ? `<i class="fc-u">${esc(localizeUnit(o.unit, o.hass))}</i>` : ''}` : '';
            case 'uv': case 'gust': return Math.round(v) > 0 ? num(Math.round(v), o.lang) : '';
            case 'wind': return Math.round(v) > 0 ? `${windArrow(h.bearing)}${num(Math.round(v), o.lang)}` : '';
            case 'pressure': return num(v, o.lang, pressureDigits(units), false);
        }
    }
    /** Which hours have a mark for a metric: a bar stands only where a figure does */
    const marked = new Map<Metric, boolean[]>();
    const marks = (m: Metric) => { let k = marked.get(m); if (!k) marked.set(m, k = hrs.map((h, i) => !!textOf(m, h, i))); return k; };
    function onLine(m: Metric) { return graph !== 'bars' && graph !== 'none' && !o.above && DEGREES.has(m); }
    const spoken = (m: Metric, h: HourRow) => spokenValue(W, m, val(h, m) ?? 0, { lang: o.lang, unit: o.unit, units, digits });

    // ── Markup ──
    // Columns every n hours: when midnight itself isn't shown, the day's name goes to its first shown hour
    const dayStart = (i: number) => hrs[i].midnight || (every > 1 && shown(i) && i > 0 && hrs[i - 1].midnight && !shown(i - 1));
    const label = (h: HourRow, i: number) => (i === 0 ? esc(W.now) : dayStart(i) ? esc(h.day) : `${esc(h.hour)}${h.period ? `<span class="awc-ampm">${esc(h.period)}</span>` : ''}`);
    const gl = o.glyphs !== false;
    const cols = hrs.map((h, i) => `<div class="fc-col${h.midnight && i > 0 ? ' fc-mid' : ''}" style="left:${(i * pitch).toFixed(2)}px"><span class="fc-hr">${shown(i) ? label(h, i) : ''}</span>${gl ? '<span class="fc-g"></span>' : ''}</div>`).join('');
    const xw = n * pitch;
    el.innerHTML = `<div class="fc-clip"><div class="fc-strip" style="width:${xw.toFixed(1)}px">
        <div class="fc-cols" aria-hidden="true">${cols}</div>
        <svg class="fc-plot" width="${xw.toFixed(1)}" height="${H}" viewBox="0 0 ${xw.toFixed(1)} ${H}" aria-hidden="true" focusable="false">
          <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity="0.3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-6" width="${xw.toFixed(1)}" height="${H + 12}"><rect x="0" y="-6" width="${xw.toFixed(1)}" height="${H + 12}" fill="#fff"/><g class="fc-gaps" fill="#000"></g></mask></defs>
          <path class="fc-base" d="M${(pitch / 2).toFixed(1)} ${base + 1}H${(xw - pitch / 2).toFixed(1)}"/>
          <path class="fc-area" fill="url(#${id}a)"/>
          <g class="fc-bars"></g>
          <path class="fc-line" mask="url(#${id})"/>${o.startDot ? `<circle class="fc-start" r="${o.dotR ?? 5}"/>` : ''}
        </svg>
        <div class="fc-vals" aria-hidden="true">${hrs.map(() => '<span class="fc-val"></span>').join('')}</div>
      </div></div><span class="fc-cap" aria-hidden="true"><b class="fc-cap-t">${esc(W.now)}</b></span>
      <ol class="fc-sr"></ol>`;
    const strip = el.querySelector('.fc-strip') as HTMLElement;
    const line = el.querySelector('.fc-line') as SVGPathElement, area = el.querySelector('.fc-area') as SVGPathElement;
    const barsG = el.querySelector('.fc-bars') as SVGGElement, baseEl = el.querySelector('.fc-base') as SVGPathElement;
    const gapsG = el.querySelector('.fc-gaps') as SVGGElement;
    const vals = [...el.querySelectorAll<HTMLElement>('.fc-val')];
    const sr = el.querySelector('.fc-sr') as HTMLElement;
    const xs = hrs.map((_, i) => (i + 0.5) * pitch);
    gapsG.innerHTML = hrs.map(() => '<rect rx="2"/>').join('');
    const gaps = [...gapsG.children] as SVGRectElement[];
    // Bars: one for every hour that shows a value, its top on the hour's point, so it travels on the same spring as the
    // line; an hour of nothing has none
    barsG.innerHTML = '<path/>';
    const barsPath = barsG.firstElementChild as SVGPathElement;
    const bw = Math.max(4, Math.min(12, pitch * every * 0.18));
    function barsD(): string {
        let d = '';
        for (let i = 0; i < n; i++) {
            if (!shown(i) || !marks(metric)[i]) continue;
            const bh = Math.max(2, base + 1 - st.y[i]), r = Math.min(bw / 2, bh);
            const x0 = xs[i] - bw / 2, y0 = base + 1 - bh;
            d += `M${x0.toFixed(2)} ${base + 1}V${(y0 + r).toFixed(2)}a${r} ${r} 0 0 1 ${r} ${-r}h${(bw - 2 * r).toFixed(2)}a${r} ${r} 0 0 1 ${r} ${r}V${base + 1}Z`;
        }
        return d;
    }

    /** The icons: each in its hour's light, all at full strength */
    function retint() {
        if (!gl) return;
        const slots = [...el.querySelectorAll<HTMLElement>('.fc-g')];
        hrs.forEach((h, i) => {
            const g = slots[i];
            g.innerHTML = shown(i) ? glyph(h.condition, h.isDay, o.glyphSize ?? 22, o.tints?.(i) ?? null) : '';
        });
    }
    retint();

    function writeSr() {
        sr.innerHTML = hrs.slice(0, 24).map((h, i) => `<li>${esc(`${i === 0 ? W.now : h.midnight ? `${h.day} ${h.time}` : h.time}: ${o.conditionName(h.condition)}, ${spoken(metric, h)}`)}</li>`).join('');
        sr.setAttribute('aria-label', `${W.hourly}: ${chipName(W, metric, o.noun)}`);
    }

    // ── The state the loop draws: every point on one spring, the values' fade, the marks' strengths ──
    const st = {
        y: hrs.map(h => yOf(metric, h)), v: hrs.map(() => 0), to: hrs.map(h => yOf(metric, h)),
        vOp: 1, vPhase: 'idle' as 'idle' | 'out' | 'in', vT: 0, vFrom: 1,
        keep: new Set<number>(),
        gap: onLine(metric) ? 1 : 0,
        // The marks are the graph's, the same for every metric
        lineOp: graph === 'line' || graph === 'area' ? 1 : 0, areaOp: graph === 'area' ? 1 : 0, barsOp: bars ? 1 : 0, barsS: 1,
        baseOp: bars ? 1 : 0,
        widths: hrs.map(() => 0),
    };
    let raf = 0, last = 0;

    function writeValues(m: Metric) {
        vals.forEach((s, i) => { const t = textOf(m, hrs[i], i); if (s.dataset.t !== t) { s.innerHTML = t; s.dataset.t = t; } });
        el.dataset.values = onLine(m) ? 'line' : 'above';
        st.widths = vals.map(s => (s.dataset.t ? s.offsetWidth : 0));
    }
    function path(): string {
        // A monotone cubic through the points (Fritsch-Carlson): a flat hour stays flat, a turn never overshoots
        const y = st.y, d: number[] = [], m: number[] = [];
        for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / pitch);
        m[0] = d[0] ?? 0; m[n - 1] = d[n - 2] ?? 0;
        for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
        let s = `M${xs[0].toFixed(2)} ${y[0].toFixed(2)}`;
        const h3 = pitch / 3;
        for (let i = 0; i < n - 1; i++) {
            s += `C${(xs[i] + h3).toFixed(2)} ${(y[i] + m[i] * h3).toFixed(2)} ${(xs[i + 1] - h3).toFixed(2)} ${(y[i + 1] - m[i + 1] * h3).toFixed(2)} ${xs[i + 1].toFixed(2)} ${y[i + 1].toFixed(2)}`;
        }
        return s;
    }
    const startDot = el.querySelector('.fc-start') as SVGCircleElement | null;
    function draw() {
        const p = path();
        line.setAttribute('d', p);
        if (startDot) { startDot.setAttribute('cx', xs[0].toFixed(2)); startDot.setAttribute('cy', st.y[0].toFixed(2)); startDot.style.opacity = st.lineOp.toFixed(3); }
        line.style.opacity = st.lineOp.toFixed(3);
        area.setAttribute('d', `${p}L${xs[n - 1].toFixed(2)} ${base + 1}L${xs[0].toFixed(2)} ${base + 1}Z`);
        area.style.opacity = st.areaOp.toFixed(3);
        baseEl.style.opacity = st.baseOp.toFixed(3);
        barsG.style.opacity = st.barsOp.toFixed(3);
        if (bars) barsPath.setAttribute('d', barsD());
        const line_ = el.dataset.values === 'line';
        for (let i = 0; i < n; i++) {
            const w = st.widths[i];
            const keep = st.keep.has(i);
            const op = keep ? 1 : st.vOp;
            const s = vals[i];
            if (!w) { if (s.style.opacity !== '0') s.style.opacity = '0'; gaps[i].setAttribute('width', '0'); continue; }
            // No graph: the values on one line, at the plot's middle (the wall's at its top)
            const top = line_ ? st.y[i] - vh / 2 : o.flat ? 0 : bare ? (H - vh) / 2 : st.y[i] - vh - (o.valueLift ?? 1);
            s.style.transform = `translate3d(${(xs[i] - w / 2).toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
            s.style.opacity = op.toFixed(3);
            // The line's gaps travel with their values, and open and close with their light
            const gw = line_ ? (w + (o.gapPad ?? 8)) * (keep ? 1 : st.gap) : 0;
            gaps[i].setAttribute('x', (xs[i] - gw / 2).toFixed(2));
            gaps[i].setAttribute('y', (st.y[i] - vh / 2 - 2).toFixed(2));
            gaps[i].setAttribute('width', gw.toFixed(2));
            gaps[i].setAttribute('height', String(vh + 4));
        }
    }
    const step = (cur: number, to: number, ms: number, dt: number) => { const s = (dt * 1000) / ms; return Math.abs(to - cur) <= s ? to : cur + Math.sign(to - cur) * s; };
    function tick(ts: number) {
        const dt = Math.min(0.05, last ? (ts - last) / 1000 : 1 / 60);
        last = ts;
        let moving = false;
        for (let i = 0; i < n; i++) {
            if (Math.abs(st.y[i] - st.to[i]) < 0.01 && Math.abs(st.v[i]) < 0.5) { st.y[i] = st.to[i]; st.v[i] = 0; continue; }
            [st.y[i], st.v[i]] = spring(st.y[i], st.v[i], st.to[i], ROW_MOTION.flex, dt);
            moving = true;
        }
        // The values: out together, the swap while nothing shows, in together
        const t = ts - st.vT;
        if (st.vPhase === 'out') {
            const d = ROW_MOTION.valueOut * st.vFrom;
            st.vOp = st.vFrom * (1 - ease.out(clamp(t / Math.max(1, d))));
            if (t >= d + (ROW_MOTION.valueSwap - ROW_MOTION.valueOut)) { st.vOp = 0; st.keep.clear(); writeValues(metric); st.vPhase = 'in'; st.vT = ts; }
            moving = true;
        } else if (st.vPhase === 'in') {
            st.vOp = ease.in(clamp(t / ROW_MOTION.valueIn));
            if (t >= ROW_MOTION.valueIn) { st.vOp = 1; st.vPhase = 'idle'; } else moving = true;
        }
        st.gap = st.vOp;
        // The marks are the graph's: they don't change with the metric, the points they're drawn through travel
        draw();
        if (moving) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
    }
    const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };

    function setMetric(m: Metric, { animate = true } = {}) {
        if (!o.has[m] || m === metric) return;
        const prev = metric;
        metric = m;
        el.dataset.metric = m;
        st.to = hrs.map(h => yOf(m, h));
        writeSr();
        if (!animate || reducedMotion()) {
            // The keys, reduced motion: the end state, no travel
            cancelAnimationFrame(raf); raf = 0; last = 0;
            st.y = [...st.to]; st.v.fill(0); st.keep.clear();
            writeValues(m);
            st.vOp = 1; st.vPhase = 'idle'; st.gap = onLine(m) ? 1 : 0;
            draw();
            if (animate && typeof el.animate === 'function') el.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160, easing: 'linear' });
            return;
        }
        // A value whose text and place on the line don't change keeps its light (Temp to Feels like, where they agree)
        st.keep.clear();
        if (onLine(prev) && onLine(m) && st.vPhase === 'idle') for (let i = 0; i < n; i++) if (textOf(prev, hrs[i], i) === textOf(m, hrs[i], i)) st.keep.add(i);
        const now = performance.now();
        if (st.vPhase !== 'out') { st.vFrom = st.vOp; st.vPhase = 'out'; st.vT = now; }
        kick();
    }

    // ── The ruler: the slide's own offset, the same frame ──
    let offset = 0;
    function setOffset(px: number) {
        offset = px;
        strip.style.transform = `translate3d(${(-px).toFixed(2)}px, 0, 0)`;
        if (lensOn || lensed.size) lens();
    }

    // ── The needle: the hour it names, in a capsule as wide as the row's widest name, centred on the first column ──
    const cap = el.querySelector('.fc-cap') as HTMLElement;
    const capText = cap.firstElementChild as HTMLElement;
    let capK = 0, capW = 0;
    // The capsule names every hour it passes, so only midnight itself is the day's name there
    const plain = (h: HourRow, i: number) => (i === 0 ? W.now : h.midnight ? h.day : `${h.hour}${h.period ? ` ${h.period}` : ''}`);
    const capLabel = (h: HourRow, i: number) => (i === 0 ? esc(W.now) : h.midnight ? esc(h.day) : `${esc(h.hour)}${h.period ? `<span class="awc-ampm">${esc(h.period)}</span>` : ''}`);
    function sizeCap() {
        if (!cap.isConnected) return;
        const cs = getComputedStyle(cap);
        const ctx = document.createElement('canvas').getContext('2d');
        if (!ctx || typeof ctx.measureText !== 'function') return;
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const ls = parseFloat(cs.letterSpacing) || 0;
        let w = 0;
        for (const t of new Set(hrs.map(plain))) w = Math.max(w, ctx.measureText(t).width + ls * t.length);
        if (!w) return;
        // Even, so its centre lands on the column's centre at any pitch, and 2 px of slack for the period's own weight
        const total = 2 * Math.ceil((w + 2 + 2 * (parseFloat(cs.paddingLeft) || 0)) / 2);
        if (total === capW) return;
        capW = total;
        cap.style.width = `${total}px`;
        cap.style.left = `${Math.round(pitch / 2 - total / 2)}px`;
    }
    function select(k: number) {
        if (!capW) sizeCap();
        if (k === capK || !hrs[k]) return;
        capK = k;
        capText.innerHTML = capLabel(hrs[k], k);
    }
    // ── The lens: while the capsule shows, a label fades as it reaches the capsule and comes back once clear of it, so
    // an hour never peeks out beside the capsule that names it. Only the few labels near the needle are touched. ──
    const hrEls = [...el.querySelectorAll<HTMLElement>('.fc-col .fc-hr')];
    let hrW: number[] | null = null;
    let lensOn = false;
    const lensed = new Set<number>();
    let fadeTimer = 0;
    function lens() {
        const half = (capW || pitch * 0.8) / 2;
        const keep = new Set<number>();
        if (lensOn) {
            hrW ??= hrEls.map(e => e.offsetWidth);
            const reach = half + pitch + 12;
            const lo = Math.max(0, Math.floor((offset - reach) / pitch)), hi = Math.min(n - 1, Math.ceil((offset + reach) / pitch));
            for (let i = lo; i <= hi; i++) {
                if (!hrW[i]) continue;
                // The gap between the label's near edge and the capsule's: hidden from 2 px, whole again at 12 px
                const gap = Math.abs(i * pitch - offset) - hrW[i] / 2 - half;
                const t = clamp((gap - 2) / 10);
                const v = t * t * (3 - 2 * t);
                if (v >= 0.999) continue;
                keep.add(i);
                hrEls[i].style.setProperty('--fc-lens', v.toFixed(3));
            }
        }
        for (const i of lensed) if (!keep.has(i)) hrEls[i].style.removeProperty('--fc-lens');
        lensed.clear();
        for (const i of keep) lensed.add(i);
    }
    /** On while the capsule shows: the labels at its edges fade there and come back as it lets go, crossing with it */
    function setLens(on: boolean) {
        if (on === lensOn) return;
        lensOn = on;
        el.dataset.lensFade = '';
        clearTimeout(fadeTimer);
        fadeTimer = window.setTimeout(() => { delete el.dataset.lensFade; }, 200);
        lens();
    }

    writeValues(metric);
    writeSr();
    draw();
    // Web fonts change the figures' widths: measure again once they're in
    document.fonts?.ready.then(() => { if (el.isConnected) { st.widths = vals.map(s => (s.dataset.t ? s.offsetWidth : 0)); capW = 0; sizeCap(); draw(); } }).catch(() => {});

    return {
        el, pitch, hours: hrs, empty: false,
        setOffset, offset: () => offset,
        setMetric, metric: () => metric,
        /** Lay out again after the row was hidden when it was built */
        remeasure() { st.widths = vals.map(s => (s.dataset.t ? s.offsetWidth : 0)); hrW = null; sizeCap(); draw(); },
        cap, select, lens: setLens,
        retint,
        /** The hour passing: the row steps one column (600 ms); `done` rebuilds it an hour on */
        step(done?: () => void) {
            if (reducedMotion() || typeof strip.animate !== 'function') { done?.(); return; }
            const a = strip.animate([{ transform: `translate3d(${-offset}px, 0, 0)` }, { transform: `translate3d(${-offset - pitch}px, 0, 0)` }],
                { duration: ROW_MOTION.step, easing: css(CURVE.inOut), fill: 'forwards' });
            // The hour that has passed stops being "Now" first; then the next one becomes "Now". Never two in one frame.
            el.querySelector('.fc-col .fc-hr')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: css(CURVE.out), fill: 'forwards' });
            const next = el.querySelectorAll('.fc-col')[1]?.querySelector('.fc-hr') as HTMLElement | null;
            if (next) {
                next.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 240, easing: css(CURVE.out), fill: 'forwards' }).finished.then(() => {
                    next.textContent = W.now;
                    next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: css(CURVE.in), fill: 'forwards' });
                }).catch(() => {});
            }
            a.finished.then(() => done?.()).catch(() => {});
        },
        destroy() { cancelAnimationFrame(raf); raf = 0; el.remove(); },
    };
}

// ════════════════════════════════════════════════════════════════════════════
// The chips
// ════════════════════════════════════════════════════════════════════════════
export interface Chips {
    el: HTMLElement;
    sel: HTMLElement | null;
    empty: boolean;
    set(m: Metric, o?: { travel?: boolean; silent?: boolean }): void;
    value(): Metric;
    level(): number;
    fit(): void;
    /** How far the chips are scrolled, px, and to put them there: the view opens with the card's chips where they were */
    scroll(): number;
    scrollTo(px: number): void;
    destroy(): void;
}
/** px: where the chips scroll, how far their edges fade, and how far a chosen chip is kept from an edge */
export const CHIP_FADE = 24;
/**
 * A radiogroup of radio chips with a roving tabindex. The selected capsule is
 * a copy of the row in the selected style behind a clip window, so the ink
 * changes exactly at the capsule's edge.
 *
 * Every value the forecast reports has a chip. Where they don't fit, even on
 * the short words in a tighter pill, they keep the short words in their own
 * pill and scroll sideways, the edges fading where there are more: under a
 * finger or a trackpad as any row does, under a mouse by dragging. While
 * they scroll the slide leaves them alone (awc-noclaim), so a swipe on the
 * chips moves the chips, and the row above still moves through the hours.
 */
export function createChips(o: { W: FcWords; metrics: Metric[]; value: Metric; noun: Noun; minLevel?: number; onChange(m: Metric, o: { keys: boolean }): void }): Chips {
    const { W, metrics } = o;
    const labels = chipLabels(W, o.noun);
    const el = document.createElement('div');
    el.className = 'fc-chips';
    let value: Metric = metrics.includes(o.value) ? o.value : metrics[0];
    if (metrics.length < 2) { el.hidden = true; return { el, sel: null, empty: true, set() {}, value: () => value, level: () => 0, fit() {}, scroll: () => 0, scrollTo() {}, destroy() { el.remove(); } }; }
    el.setAttribute('data-fc-chips', '');
    el.setAttribute('role', 'radiogroup');
    el.setAttribute('aria-label', W.show);
    el.innerHTML = '<div class="fc-chips-scroll"><div class="fc-chips-pad"><div class="fc-chips-track">'
        + `<div class="fc-chips-row">${metrics.map(m => `<button type="button" class="fc-chip" role="radio" data-metric="${m}" aria-checked="${m === value}" aria-label="${esc(chipName(W, m, o.noun))}" tabindex="${m === value ? 0 : -1}"><span>${esc(labels[m][0])}</span></button>`).join('')}</div>`
        + `<div class="fc-chips-sel" aria-hidden="true">${metrics.map(m => `<span class="fc-chip" data-metric="${m}"><span>${esc(labels[m][0])}</span></span>`).join('')}</div>`
        + '</div></div></div>';
    const scroller = el.querySelector('.fc-chips-scroll') as HTMLElement, track = el.querySelector('.fc-chips-track') as HTMLElement;
    const row = el.querySelector('.fc-chips-row') as HTMLElement, sel = el.querySelector('.fc-chips-sel') as HTMLElement;
    const chips = [...row.children] as HTMLElement[], copies = [...sel.children] as HTMLElement[];
    let level = 0;
    let scrolls = false;
    function windowTo(travel: boolean) {
        const c = chips[metrics.indexOf(value)];
        const l = c.offsetLeft, r = track.clientWidth - l - c.offsetWidth;
        sel.style.transition = travel ? '' : 'none';
        const clip = `inset(0 ${r.toFixed(2)}px 0 ${l.toFixed(2)}px round 999px)`;
        sel.style.clipPath = clip;
        sel.style.setProperty('-webkit-clip-path', clip);
        if (!travel) { void sel.offsetWidth; sel.style.transition = ''; }
    }
    /** The edges fade as far as there's more beyond them, so the first pixel of a scroll starts the fade */
    function edges() {
        const sl = scroller.scrollLeft, more = scroller.scrollWidth - scroller.clientWidth - sl;
        scroller.style.setProperty('--fc-fs', scrolls ? (1 - clamp(sl / CHIP_FADE)).toFixed(3) : '1');
        scroller.style.setProperty('--fc-fe', scrolls ? (1 - clamp(more / CHIP_FADE)).toFixed(3) : '1');
    }
    /** Where the chips scroll, a chip (the chosen one) clear of the faded edges */
    function reveal(smooth: boolean, c = chips[metrics.indexOf(value)]) {
        if (!scrolls) return;
        const left = track.offsetLeft + c.offsetLeft, right = left + c.offsetWidth;
        const sl = scroller.scrollLeft, cw = scroller.clientWidth;
        let to = left < sl + CHIP_FADE ? left - CHIP_FADE : right > sl + cw - CHIP_FADE ? right - cw + CHIP_FADE : sl;
        to = clamp(to, 0, Math.max(0, scroller.scrollWidth - cw));
        if (Math.abs(to - sl) < 0.5) return;
        if (smooth && typeof scroller.scrollTo === 'function') scroller.scrollTo({ left: to, behavior: 'smooth' });
        else { scroller.scrollLeft = to; edges(); }
    }
    /** Laid out at a width once: from then on a new fit keeps the chips where they are */
    let fitted = false;
    /** A scroll handed over before the first fit (the view's, from the card's chips) */
    let carried: number | null = null;
    /** Whole or a step down: the full words, then the short ones, then a tighter pill; past that, the short words scroll */
    function fit() {
        const setLevel = (lv: number) => { level = lv; for (const set of [chips, copies]) set.forEach((c, i) => { (c.firstElementChild as HTMLElement).textContent = labels[metrics[i]][lv]; }); el.dataset.level = String(lv); };
        const over = () => row.scrollWidth > el.clientWidth + 0.5;
        // Trying the words narrows the row, which the browser clamps the scroll to: where it was comes back after
        const kept = carried ?? scroller.scrollLeft;
        setLevel(Math.min(1, o.minLevel ?? 0));
        if (level === 0 && over()) setLevel(1);
        if (over()) el.dataset.level = '2';     // short words in a tighter pill
        scrolls = over();
        if (scrolls) el.dataset.level = String(level);
        el.toggleAttribute('data-scroll', scrolls);
        scroller.classList.toggle('awc-noclaim', scrolls);
        windowTo(false);
        // The first fit shows the chosen chip, unless a scroll was handed over; after that, a new width keeps the chips
        // where they were, and the view's own fits never undo the scroll it opened with
        if (!scrolls) scroller.scrollLeft = 0;
        else if (fitted || carried !== null) scroller.scrollLeft = kept;
        else reveal(false);
        if (el.clientWidth > 0) { fitted = true; carried = null; }
        edges();
    }
    function set(m: Metric, { travel = true, silent = false, keys = false }: { travel?: boolean; silent?: boolean; keys?: boolean } = {}) {
        if (!metrics.includes(m) || m === value) return;
        value = m;
        chips.forEach(c => { const on = c.dataset.metric === m; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; });
        const moving = travel && !reducedMotion();
        windowTo(moving);
        reveal(moving);
        if (!silent) o.onChange(m, { keys });
    }
    // A drag isn't a press: the click it ends in is swallowed here, before the chip or the card hears it
    let swallow = false;
    const onClick = (e: Event) => {
        if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; return; }
        const c = (e.target as HTMLElement).closest('.fc-chip') as HTMLElement | null;
        if (c && row.contains(c)) set(c.dataset.metric as Metric);
    };
    const onKey = (e: KeyboardEvent) => {
        const i = metrics.indexOf(value);
        const to = ({ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: metrics.length - 1 } as Record<string, number>)[e.key];
        if (to === undefined) return;
        e.preventDefault(); e.stopPropagation();
        const m = metrics[(to + metrics.length) % metrics.length];
        set(m, { travel: false, keys: true });       // from the keys the capsule doesn't travel
        chips[metrics.indexOf(m)].focus({ preventScroll: true });
    };
    // The press: the pressed word, and the capsule's copy of it, give 3%
    const pd = (e: PointerEvent) => { const c = (e.target as HTMLElement).closest?.('.fc-chip') as HTMLElement | null; if (!c) return; const i = chips.indexOf(c); c.classList.add('fc-press'); copies[i]?.classList.add('fc-press'); };
    const pu = () => { for (const c of [...chips, ...copies]) c.classList.remove('fc-press'); };
    // Under a mouse, a row that scrolls follows a drag
    let drag: { x: number; sl: number; moved: boolean } | null = null;
    const dragMove = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 4) return;
        if (!drag.moved) { drag.moved = true; pu(); el.classList.add('fc-dragging'); }
        scroller.scrollLeft = drag.sl - dx;
    };
    const dragEnd = () => {
        window.removeEventListener('pointermove', dragMove);
        window.removeEventListener('pointerup', dragEnd);
        window.removeEventListener('pointercancel', dragEnd);
        if (drag?.moved) { swallow = true; window.setTimeout(() => { swallow = false; }, 0); el.classList.remove('fc-dragging'); }
        drag = null;
    };
    const dragStart = (e: PointerEvent) => {
        if (!scrolls || e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { x: e.clientX, sl: scroller.scrollLeft, moved: false };
        window.addEventListener('pointermove', dragMove);
        window.addEventListener('pointerup', dragEnd);
        window.addEventListener('pointercancel', dragEnd);
    };
    let scrollRaf = 0;
    const onScroll = () => { cancelAnimationFrame(scrollRaf); scrollRaf = requestAnimationFrame(edges); };
    // Tabbing in lands on the chosen chip: clear of the faded edges. Never on a press, which focuses the chip pressed:
    // the chips would move under the pointer before it lifts
    const keyed = (c: HTMLElement) => { try { return c.matches(':focus-visible'); } catch { return false; } };
    const onFocus = (e: FocusEvent) => { const c = e.target as HTMLElement; if (chips.includes(c) && keyed(c)) reveal(false, c); };
    el.addEventListener('click', onClick, true);
    row.addEventListener('keydown', onKey);
    row.addEventListener('pointerdown', pd);
    row.addEventListener('focusin', onFocus);
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) row.addEventListener(ev, pu);
    scroller.addEventListener('pointerdown', dragStart);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    let roRaf = 0, lastW = 0;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { cancelAnimationFrame(roRaf); roRaf = requestAnimationFrame(() => { const w = el.clientWidth; if (w && w !== lastW) { lastW = w; fit(); } }); }) : null;
    ro?.observe(el);
    document.fonts?.ready.then(() => { if (el.isConnected) fit(); }).catch(() => {});
    return {
        el, sel, empty: false, set, value: () => value, fit, level: () => level,
        scroll: () => scroller.scrollLeft,
        scrollTo(px: number) { if (fitted) { if (scrolls) { scroller.scrollLeft = px; edges(); } } else carried = px; },
        destroy() { cancelAnimationFrame(roRaf); cancelAnimationFrame(scrollRaf); ro?.disconnect(); dragEnd(); el.remove(); },
    };
}

// ════════════════════════════════════════════════════════════════════════════
// The daily list
// ════════════════════════════════════════════════════════════════════════════
export interface Daily {
    el: HTMLElement;
    empty: boolean;
    arrive(): void;
    setNow(temp: number | null, o?: { animate?: boolean }): void;
    /**
     * Another card's needle, at a time (ms) and the temperature there: its day stands out, the others step back, and
     * the dot rides that day's bar at that temperature. null: back to now.
     */
    follow(at: { at: number; temperature: number | null } | null): void;
    /**
     * What the days show, as the chips do for the hours: the temperature's range, the feels-like range, or the day's own
     * figure for the rest (a bar from zero, or a mark on the week's scale for the dew point and the pressure), each on
     * one scale for the week. The dot for now is the temperature's only.
     */
    setMetric(m: Metric, o?: { animate?: boolean }): void;
    draw(): void;
    destroy(): void;
}
/** What a day shows for a metric: a span on the week's scale and its two labels */
interface DayValue { lo?: number; hi?: number; loText: string; hiText: string }
/** How the days' bars are lit: the temperature's scale, the sky's cold light for what falls, or the text's white */
type DayLook = 'temp' | 'wet' | 'plain';
export function createDaily(o: {
    hass?: HomeAssistant; W: FcWords; week: Week; current?: number; glyphSize?: number; tints?: Tints | null; theme: boolean; fahrenheit?: boolean;
    conditionName(c: string): string; ring?: number;
    /** For the other metrics: the hours (their feels like), the reading's feels like now, what falls, the units */
    hours?: Array<{ date: Date; feels: number | null }>; currentFeels?: number; noun?: Noun; unit?: string; units?: Units; lang?: string;
}): Daily {
    const { W, week } = o;
    const el = document.createElement('div');
    el.className = 'fc-daily';
    el.setAttribute('data-fc-daily', '');
    el.setAttribute('role', 'list');
    el.setAttribute('aria-label', W.daily);
    const days = week.days.filter(d => d.high !== undefined || d.low !== undefined);
    if (!days.length) { el.hidden = true; return { el, empty: true, arrive() {}, setNow() {}, follow() {}, setMetric() {}, draw() {}, destroy() { el.remove(); } }; }
    const ring = o.ring ?? 5.5;
    const today = days[0].isToday ? days[0] : null;
    let now: number | null = today && o.current !== undefined && isFinite(o.current) ? clamp(o.current, today.low ?? o.current, today.high ?? o.current) : null;
    const deg = (v: number | undefined) => (v === undefined ? '' : `${whole(v)}°`);
    el.innerHTML = days.map((d, i) => {
        const long = dayName(d.date, o.hass, 'long');
        const sr = fill(W.day_row, { day: d.isToday ? `${long}, ${W.today.toLowerCase()}` : long, cond: o.conditionName(d.condition ?? ''), lo: d.low === undefined ? '' : fill(W.degrees, { v: whole(d.low) }), hi: d.high === undefined ? '' : fill(W.degrees, { v: whole(d.high) }) })
            + (d.isToday && now !== null ? fill(W.day_now, { v: fill(W.degrees, { v: whole(o.current!) }) }) : '');
        return `<div class="fc-day" data-fc-day role="listitem" aria-label="${esc(sr)}"${d.isToday ? ' data-today' : ''}>`
            + `<span class="fc-d-name" aria-hidden="true">${esc(dayName(d.date, o.hass))}</span><span class="fc-d-g">${glyph(d.condition, true, o.glyphSize ?? 20, o.tints ?? null)}</span>`
            + `<span class="fc-d-lo" aria-hidden="true">${deg(d.low)}</span>`
            + `<span class="fc-d-bar" aria-hidden="true"><span class="fc-d-ink"><i class="fc-track"></i><i class="fc-fill"></i></span>${i === 0 && now !== null ? '<b class="fc-dot" data-fc-now></b>' : ''}</span>`
            + `<span class="fc-d-hi" aria-hidden="true">${deg(d.high)}</span></div>`;
    }).join('');
    const rows = [...el.querySelectorAll<HTMLElement>('.fc-day')];
    const fills = rows.map(r => r.querySelector('.fc-fill') as HTMLElement);
    const los = rows.map(r => r.querySelector('.fc-d-lo') as HTMLElement), his = rows.map(r => r.querySelector('.fc-d-hi') as HTMLElement);
    const labels = rows.map(r => r.getAttribute('aria-label') ?? '');

    // ── The metrics: each day's span and labels, and the week's scale ──
    const lang = o.lang || o.hass?.locale?.language || o.hass?.language || 'en';
    const noun: Noun = o.noun ?? 'rain';
    const amountText = (v: number) => num(v, lang, v > 0 && v < 10 ? 1 : 0);
    /** Feels like through the day: the hours in it, the day's own figure, and now's reading on today */
    const feelsOf = (d: typeof days[number]): number[] => {
        const key = dayKey(d.date, o.hass);
        const v = (o.hours ?? []).filter(h => h.feels !== null && dayKey(h.date, o.hass) === key).map(h => h.feels as number);
        const own = d.entry.apparent_temperature;
        if (typeof own === 'number' && isFinite(own)) v.push(own);
        if (d.isToday && o.currentFeels !== undefined && isFinite(o.currentFeels)) v.push(o.currentFeels);
        return v;
    };
    const units = o.units ?? DEFAULT_UNITS;
    /** The day's own figure for a metric, from its entry */
    const own = (d: typeof days[number], m: Metric): number | undefined => {
        const v = d.entry[METRIC_FIELD[m]];
        return typeof v === 'number' && isFinite(v) ? v : undefined;
    };
    const figure = (m: Metric, v: number): string => (m === 'chance' || m === 'humidity' || m === 'cloud' ? `${num(Math.round(v), lang)}%`
        : m === 'amount' ? amountText(v)
        : m === 'dew' ? deg(v)
        : m === 'pressure' ? num(v, lang, pressureDigits(units), false)
        : num(Math.round(v), lang));
    function valuesFor(m: Metric): { vals: DayValue[]; min: number; max: number; zero: boolean; look: DayLook } {
        // From zero, a bar to the day's figure: what falls in the sky's cold light, the rest in the text's white
        if (m === 'chance' || m === 'amount' || m === 'uv' || m === 'wind' || m === 'gust' || m === 'humidity' || m === 'cloud') {
            const raw = days.map(d => (m === 'chance' ? d.chance : m === 'amount' ? d.precipitation : own(d, m)));
            const top = m === 'amount' ? Math.max(o.unit === 'in' ? 0.2 : 5, ...raw.map(v => v ?? 0))
                : m === 'uv' ? Math.max(UV_TOP, ...raw.map(v => v ?? 0))
                : m === 'wind' || m === 'gust' ? Math.max(windLeast(units), ...days.flatMap(d => [own(d, 'wind') ?? 0, own(d, 'gust') ?? 0]))
                : 100;
            return {
                zero: true, look: m === 'chance' || m === 'amount' ? 'wet' : 'plain', min: 0, max: top,
                vals: raw.map(v => (v === undefined ? { loText: '', hiText: '–' } : { lo: 0, hi: v, loText: '', hiText: figure(m, v) })),
            };
        }
        // The dew point and the pressure: the day's one figure, a mark on the week's scale (the dew point's in its degrees' light)
        if (m === 'dew' || m === 'pressure') {
            const raw = days.map(d => own(d, m));
            const all = raw.filter((v): v is number => v !== undefined);
            const least = m === 'pressure' ? pressureLeast(units) : o.fahrenheit ? 14.4 : 8;
            const lo = all.length ? Math.min(...all) : 0, hi = all.length ? Math.max(...all) : 1;
            const mid = (lo + hi) / 2, span = Math.max(least, hi - lo);
            return {
                zero: false, look: m === 'dew' ? 'temp' : 'plain', min: mid - span / 2, max: mid + span / 2,
                vals: raw.map(v => (v === undefined ? { loText: '', hiText: '–' } : { lo: v, hi: v, loText: '', hiText: figure(m, v) })),
            };
        }
        if (m === 'feels') {
            const vals = days.map(d => {
                const f = feelsOf(d);
                if (!f.length) return { loText: '', hiText: '–' };
                const lo = Math.min(...f), hi = Math.max(...f);
                return { lo, hi, loText: f.length > 1 ? deg(lo) : '', hiText: deg(hi) };
            });
            const all = vals.flatMap(v => (v.lo === undefined ? [] : [v.lo, v.hi!]));
            let min = all.length ? Math.min(...all) : week.min, max = all.length ? Math.max(...all) : week.max;
            if (max - min < 1) max = min + 1;
            return { zero: false, look: 'temp', min, max, vals };
        }
        return { zero: false, look: 'temp', min: week.min, max: week.max, vals: days.map(d => ({ lo: d.low, hi: d.high, loText: deg(d.low), hiText: deg(d.high) })) };
    }
    let metric: Metric = 'temp';
    let cur = valuesFor('temp');
    /** The spoken row for a metric other than the temperature: its name and what it says */
    function spoken(i: number, m: Metric): string {
        if (m === 'temp') return labels[i];
        const d = days[i], v = cur.vals[i];
        const long = dayName(d.date, o.hass, 'long');
        const day = d.isToday ? `${long}, ${W.today.toLowerCase()}` : long;
        const cond = o.conditionName(d.condition ?? '');
        if (m === 'feels') return v.lo === undefined ? `${day}: ${cond}` : fill(W.day_row, { day, cond: `${cond}, ${W.name_feels}`, lo: fill(W.degrees, { v: whole(v.lo) }), hi: fill(W.degrees, { v: whole(v.hi!) }) });
        const what = v.hi === undefined ? '–' : m === 'amount' ? `${amountText(v.hi)} ${o.unit ?? ''}`.trim()
            : spokenValue(W, m, v.hi, { lang, unit: o.unit, units, digits: 1 });
        return `${day}: ${cond}, ${chipName(W, m, noun)} ${what}`;
    }
    const inks = rows.map(r => r.querySelector('.fc-d-ink') as HTMLElement);
    let dot = el.querySelector('.fc-dot') as HTMLElement | null;
    /** The row the dot is on: today's, or the day another card's needle is in */
    let dotRow = 0;
    /** Now, to come back to after following another card's needle */
    const home = { now, row: 0, dot: !!dot };
    const st = { min: week.min, max: week.max, edge: 1, nowX: 0, nowV: 0, dotOp: 1, mix: 1 };
    const frac = (t: number) => (t - st.min) / (st.max - st.min);
    /** Each day's span on the scale, as fractions: what the bars glide from when the metric changes */
    const spanOf = (v: DayValue, min: number, max: number): [number, number] | null => {
        if (v.lo === undefined && v.hi === undefined) return null;
        const f = (t: number) => (t - min) / Math.max(1e-6, max - min);
        return [f(v.lo ?? v.hi!), f(v.hi ?? v.lo!)];
    };
    let from: Array<[number, number] | null> = [];
    function draw() {
        const g = o.theme || cur.look !== 'temp' ? '' : scaleGradient(st.min, st.max, o.fahrenheit);
        const bw = fills[0]?.parentElement?.clientWidth || 150;
        days.forEach((d, i) => {
            const f = fills[i];
            f.style.backgroundImage = g;
            f.classList.toggle('fc-wet', cur.look === 'wet');
            // Nothing to draw where there's nothing: a dry day's chance, a still day's wind, is its figure alone
            const v = cur.vals[i];
            const to = cur.zero && !((v.hi ?? 0) > 0) ? null : spanOf(v, st.min, st.max);
            // Mid-change, a bar glides from the last metric's span to this one's; a day with nothing to show fades
            const was = st.mix < 1 ? from[i] : to;
            const span = to && was ? [was[0] + (to[0] - was[0]) * st.mix, was[1] + (to[1] - was[1]) * st.mix] : to ?? was;
            if (!span) { fills[i].style.opacity = '0'; return; }
            const [lo, hi] = span;
            // Never thinner than its own height: a day whose high and low meet is still a mark
            const minW = 6 / bw;
            const a = Math.min(lo, 1 - minW), b = Math.max(hi, a + minW);
            // The wipe: one edge across the week's scale, so every row's leading edge is on one line
            let right = Math.min(b, st.edge);
            let left = a;
            if (right <= left + 0.0005) { fills[i].style.opacity = '0'; return; }
            fills[i].style.opacity = !to ? (1 - st.mix).toFixed(3) : !was ? st.mix.toFixed(3) : '';
            // Beside the dot a sliver of fill shorter than the ring is noise: the fill ends at the ring
            if (i === dotRow && dot && now !== null && metric === 'temp') {
                const r = (ring + 8.5) / bw;
                if (right > st.nowX && right - st.nowX < r) right = Math.min(right, st.nowX);
                if (st.nowX > left && st.nowX - left < r) left = Math.max(left, st.nowX);
            }
            const clip = `inset(0 ${((1 - right) * 100).toFixed(3)}% 0 ${(left * 100).toFixed(3)}% round 999px)`;
            f.style.clipPath = clip;
            f.style.setProperty('-webkit-clip-path', clip);
        });
        if (dot && now !== null) {
            const x = st.nowX * bw;
            // The dot is the temperature's: on another metric it steps aside, and so does its ring
            const op = st.dotOp * (metric === 'temp' ? st.mix : 1 - st.mix) * (metric === 'temp' || st.mix < 1 ? 1 : 0);
            dot.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
            dot.style.opacity = op.toFixed(3);
            // The ring: the sky shows through the track and the fill around the dot
            const m = op > 0.01 ? `radial-gradient(circle at ${x.toFixed(2)}px 50%, transparent ${ring}px, #000 ${ring + 0.75}px)` : 'none';
            inks.forEach((ink, i) => {
                const v = i === dotRow ? m : '';
                if (ink.style.maskImage !== v) { ink.style.setProperty('-webkit-mask-image', v); ink.style.maskImage = v; }
            });
        }
    }
    st.nowX = now !== null ? clamp(frac(now)) : 0;
    let raf = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    /**
     * The bars arrive in one wipe across the week's shared scale, cold to
     * warm: every row's leading edge is on one vertical line, one
     * temperature, so the scale explains itself. Today's dot fades in as the
     * edge passes it. Only with the card's first paint and when the view opens.
     */
    function arrive() {
        stop();
        if (reducedMotion()) { st.edge = 1; st.dotOp = 1; draw(); return; }
        const t0 = performance.now();
        st.edge = 0; st.dotOp = 0; draw();
        let dotAt = -1;
        const f = (ts: number) => {
            const t = clamp((ts - t0) / ROW_MOTION.wipe);
            st.edge = ease.drawer(t);
            if (dotAt < 0 && st.edge >= st.nowX) dotAt = ts;
            st.dotOp = dotAt < 0 ? 0 : clamp((ts - dotAt) / ROW_MOTION.dotIn);
            draw();
            raf = t < 1 || st.dotOp < 1 ? requestAnimationFrame(f) : 0;
        };
        raf = requestAnimationFrame(f);
    }
    /** The reading changed (or the needle moved through today): the dot goes there on the flex spring */
    function setNow(temp: number | null, { animate = true } = {}) {
        if (!dot || !today || temp === null) return;
        home.now = clamp(temp, today.low ?? temp, today.high ?? temp);
        // Following another card's needle, the dot is there; it comes back to this
        if (el.dataset.fcFollow !== undefined) return;
        now = home.now;
        const to = clamp(frac(now));
        if (!animate || reducedMotion()) { st.nowX = to; st.nowV = 0; draw(); return; }
        stop();
        let last = 0;
        const f = (ts: number) => {
            const dt = Math.min(0.05, last ? (ts - last) / 1000 : 1 / 60); last = ts;
            [st.nowX, st.nowV] = spring(st.nowX, st.nowV, to, ROW_MOTION.flex, dt);
            const done = Math.abs(st.nowX - to) < 0.0005 && Math.abs(st.nowV) < 0.005;
            if (done) { st.nowX = to; st.nowV = 0; }
            draw();
            raf = done ? 0 : requestAnimationFrame(f);
        };
        raf = requestAnimationFrame(f);
    }
    // ── Another card's needle ──
    // Each frame asks which day the needle is in: the days' keys once, and the needle's once a quarter hour
    // (a day can start on a quarter hour where the zone is offset by one)
    let keys: string[] | null = null;
    const dayOf = { q: NaN, i: -1 };
    function dayIndex(at: number): number {
        const q = Math.floor(at / (HOUR / 4));
        if (q === dayOf.q) return dayOf.i;
        keys ??= days.map(d => dayKey(d.date, o.hass));
        dayOf.q = q;
        dayOf.i = keys.indexOf(dayKey(new Date(at), o.hass));
        return dayOf.i;
    }
    function follow(at: { at: number; temperature: number | null } | null) {
        const i = at ? dayIndex(at.at) : -1;
        const day = i >= 0 && !rows[i].hidden ? days[i] : null;
        if (!at || !day) {
            if (el.dataset.fcFollow === undefined) return;
            delete el.dataset.fcFollow;
            rows.forEach(r => { delete r.dataset.fcAt; });
            // Back to now: today's dot where the reading is, or none
            dotRow = home.row;
            if (dot && dot.parentElement !== rows[dotRow].querySelector('.fc-d-bar')) rows[dotRow].querySelector('.fc-d-bar')!.append(dot);
            if (dot && !home.dot) { dot.remove(); dot = null; inks.forEach(ink => { ink.style.setProperty('-webkit-mask-image', ''); ink.style.maskImage = ''; }); }
            now = home.now;
            if (now !== null) st.nowX = clamp(frac(now));
            draw();
            return;
        }
        stop();
        st.edge = 1; st.dotOp = 1;
        el.dataset.fcFollow = '';
        rows.forEach((r, j) => { if (j === i) r.dataset.fcAt = ''; else delete r.dataset.fcAt; });
        // The dot rides the needle's day, at the temperature there (within that day's range)
        const t = at.temperature ?? (day.high !== undefined && day.low !== undefined ? (day.high + day.low) / 2 : day.high ?? day.low!);
        now = clamp(t, day.low ?? t, day.high ?? t);
        if (!dot) { dot = document.createElement('b'); dot.className = 'fc-dot'; }
        if (dotRow !== i || !dot.isConnected) { dotRow = i; rows[i].querySelector('.fc-d-bar')!.append(dot); }
        st.nowX = clamp(frac(now));
        draw();
    }
    /** The chips changed what the hours show: the days show it too, the bars gliding to their new spans */
    let mixRaf = 0;
    function setMetric(m: Metric, { animate = true } = {}) {
        if (m === metric) return;
        const old = cur;
        from = days.map((_, i) => spanOf(old.vals[i], st.min, st.max));
        metric = m;
        cur = valuesFor(m);
        // Re-express where the bars were on the new scale, so the glide is the bars', not the scale's
        from = from.map(f => (f ? [old.min + f[0] * (old.max - old.min), old.min + f[1] * (old.max - old.min)] : null))
            .map(v => (v ? [(v[0] - cur.min) / Math.max(1e-6, cur.max - cur.min), (v[1] - cur.min) / Math.max(1e-6, cur.max - cur.min)] as [number, number] : null));
        if (old.look !== cur.look || old.zero !== cur.zero) from = from.map(() => null);
        st.min = cur.min; st.max = cur.max;
        el.dataset.metric = m;
        rows.forEach((r, i) => {
            los[i].textContent = cur.vals[i].loText;
            his[i].textContent = cur.vals[i].hiText;
            r.setAttribute('aria-label', spoken(i, m));
        });
        if (now !== null) st.nowX = clamp(frac(now));
        cancelAnimationFrame(mixRaf);
        if (!animate || reducedMotion()) { st.mix = 1; draw(); return; }
        const t0 = performance.now();
        st.mix = 0; draw();
        const f = (ts: number) => {
            const t = clamp((ts - t0) / ROW_MOTION.rescale);
            st.mix = ease.drawer(t);
            draw();
            mixRaf = t < 1 ? requestAnimationFrame(f) : 0;
        };
        mixRaf = requestAnimationFrame(f);
    }
    draw();
    let roRaf = 0;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { cancelAnimationFrame(roRaf); roRaf = requestAnimationFrame(() => { if (el.isConnected && !raf) draw(); }); }) : null;
    ro?.observe(el);
    return { el, empty: false, arrive, setNow, follow, setMetric, draw, destroy() { stop(); cancelAnimationFrame(roRaf); cancelAnimationFrame(mixRaf); ro?.disconnect(); el.remove(); } };
}

void HOUR;
