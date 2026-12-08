"use strict";(()=>{var P1={xsmall:.75,small:.875,medium:1,large:1.25,xlarge:1.5},h5={xsmall:.5,small:.75,medium:1,large:1.25,xlarge:1.5},K=[6,300],J1=["temperature_size","clock_size","condition_size","readings_size","forecast_size"],V1={temperature_size:80,clock_size:15,condition_size:17,readings_size:16,forecast_size:15};var g2=C=>typeof C=="string"&&Object.prototype.hasOwnProperty.call(P1,C);function c1(C){let L=typeof C=="number"?C:typeof C=="string"&&/^\s*\d+(\.\d+)?\s*(px)?\s*$/i.test(C)?parseFloat(C):NaN;return isFinite(L)?Math.min(K[1],Math.max(K[0],L)):null}function S1(C,L=!1){return g2(C)?(L?h5:P1)[C]:1}function j(C){return c1(C)!==null}function O2(C){return j(C)?"custom":g2(C)?C:"medium"}function B1(C){return!j(C)&&S1(C)===1}var E={windSpeed:2,rainCount:1,leafCount:1,snowCount:1,cloudBaseSize:1,cloudCount:3,splashBounce:80},y2={windSpeed:[.1,15],rainCount:[.1,10],leafCount:[.1,10],snowCount:[.1,10],cloudBaseSize:[.3,2.5],cloudCount:[1,20],splashBounce:[40,120]};var w2=C=>`
        ${C} ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: var(--mdc-icon-size, 24px);
          height: var(--mdc-icon-size, 24px);
          vertical-align: middle;
        }
`;var L1=()=>`
${w2(".card-config")}
        .card-config {
          --awc-drawer: cubic-bezier(0.32, 0.72, 0, 1);
          --awc-in: cubic-bezier(0.25, 1, 0.5, 1);
          --awc-out: cubic-bezier(0.5, 0, 0.75, 0);
          --awc-press: cubic-bezier(0.23, 1, 0.32, 1);
          display: block;
          /* Room of its own either side: an open header's tint and a row's hover reach 8 px past the rows, and
             Home Assistant's editor column clips what leaves this box */
          padding: 0 8px 8px;
          color: var(--primary-text-color);
          font-size: 14px;
          line-height: 20px;
        }
        /* Whatever display a rule gives an element, hidden hides it */
        .card-config [hidden] { display: none !important; }
        /* A drawing never plays a reveal */
        .card-config[data-instant] *, .card-config[data-instant] *::before { transition: none !important; }
        .card-config .vh {
          position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
          clip: rect(0 0 0 0); white-space: nowrap; border: 0;
        }

        /* \u2500\u2500 Reveals: every row, section and drawer opens by its grid track \u2500\u2500 */
        .rv {
          display: grid;
          /* The one column never grows past the editor, whatever a row inside would like to be */
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: 0fr;
          visibility: hidden;
          transition: grid-template-rows 160ms var(--awc-drawer), visibility 0s linear 160ms;
        }
        .rv > .rv-in {
          min-height: 0;
          overflow: hidden;
          opacity: 0;
          /* Room either side for focus rings and an open header's tint, at no height */
          padding-inline: 8px;
          margin-inline: -8px;
          transition: opacity 80ms var(--awc-out);
        }
        /* Open inherits, so a row inside a closed drawer stays out of reach */
        .rv[data-open] {
          grid-template-rows: 1fr;
          visibility: inherit;
          transition: grid-template-rows 220ms var(--awc-drawer), visibility 0s;
        }
        .rv[data-open] > .rv-in {
          opacity: 1;
          transition: opacity 160ms var(--awc-in) 30ms;
        }
        /* Opened and still: nothing's clipped, so a menu or a focus ring inside shows whole */
        .rv[data-open][data-settled] > .rv-in { overflow: visible; }
        /* Rows carry their own space, so a closed one takes none */
        .row { padding-top: 8px; }
        .row > ha-select, .row > ha-entity-picker, .row > ha-input, .row > ha-textfield { display: block; width: 100%; }

        /* \u2500\u2500 The switch \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .top { padding: 4px 0 0; }
        .top .sw-l { font-weight: 500; }

        /* \u2500\u2500 Sections: a hairline where each starts, and a heading a step above its rows' labels, no box.
           The rule is the section's own, so a hidden section leaves none behind \u2500\u2500 */
        .grp-b {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        }
        .grp-h {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 0 4px;
          font-size: 16px;
          line-height: 24px;
          font-weight: 500;
          color: var(--primary-text-color);
        }
        /* Each section's and drawer's icon: quiet, and in the accent on an open drawer */
        .sec-i {
          flex: none;
          width: 20px;
          height: 20px;
          fill: var(--secondary-text-color);
          transition: fill 200ms var(--awc-press);
        }
        .drw-btn[aria-expanded="true"] > .sec-i { fill: var(--primary-color); }
        /* After the drawers, while they show, the last one's hairline is this section's */
        .drws[data-open] ~ [data-sec="dev"] .grp-b { margin-top: 0; padding-top: 8px; border-top: 0; }

        /* \u2500\u2500 Drawers: hairlines, a title and what's inside, a chevron \u2500\u2500\u2500\u2500\u2500\u2500 */
        /* A hairline above the drawers and under each, so a hidden one leaves none behind */
        .drws-b { margin-top: 20px; border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3)); }
        .drw-b { border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3)); }
        .drw-h { margin: 0; font: inherit; }
        .drw-btn {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          box-sizing: border-box;
          isolation: isolate;
          width: calc(100% + 16px);
          min-height: 56px;
          margin: 4px -8px;
          padding: 8px;
          border: 0;
          border-radius: 8px;
          background: none;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }
        .drw-tx { display: flex; flex-direction: column; flex: 1; min-width: 0; }
        .drw-t { font-size: 16px; line-height: 24px; font-weight: 500; }
        /* Open, a drawer's header is lit the way the editor lights whatever is chosen (a segment, a preset): the
           accent's tint behind it. It marks where the drawer starts and that it's open; its rows follow, and the
           hairline closes it. No box, and no fill behind the rows, which would dim their quiet text */
        .drw-btn::after, .rd-head::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          border-radius: inherit;
          background: var(--primary-color);
          opacity: 0;
          pointer-events: none;
          transition: opacity 200ms var(--awc-press);
        }
        .drw-btn[aria-expanded="true"]::after { opacity: 0.14; }
        /* A reading opens inside an open drawer, so its tint is the quieter of the two */
        .rd-head[aria-expanded="true"]::after { opacity: 0.08; }
        /* On the tint the quiet line takes the text's colour, to keep its contrast */
        .drw-btn[aria-expanded="true"] .drw-s, .rd-head[aria-expanded="true"] .rd-s { color: var(--primary-text-color); }
        [aria-expanded="true"] > .chev { fill: var(--primary-text-color); }
        .drw-s {
          font-size: 13px;
          line-height: 18px;
          color: var(--secondary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .drw-in { padding: 8px 0 24px; }
        .drw-in > .rv:first-child .row { padding-top: 0; }
        /* Drawers appearing with the switch fade in one after another */
        .drw[data-open] > .rv-in { transition-delay: calc(30ms + var(--i, 0) * 16ms); }
        /* A drawer's own content opens a touch slower: there's more of it */
        .drw-c { transition-duration: 200ms, 0s; transition-delay: 0s, 200ms; }
        .drw-c > .rv-in { transition-duration: 90ms; }
        .drw-c[data-open] { transition-duration: 260ms, 0s; transition-delay: 0s; }
        .drw-c[data-open] > .rv-in { transition: opacity 180ms var(--awc-in) 40ms; }

        .chev {
          flex: none;
          width: 20px;
          height: 20px;
          fill: var(--secondary-text-color);
          transition: transform 200ms var(--awc-in);
        }
        [aria-expanded="true"] > .chev { transform: rotate(180deg); transition-duration: 260ms; }

        /* Hover and press: a layer of the text's own colour, right in either theme */
        .drw-btn::before, .rd-head::before, .tb::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: currentColor;
          opacity: 0;
          pointer-events: none;
          transition: opacity 180ms var(--awc-press);
        }
        @media (hover: hover) {
          .drw-btn:hover::before, .rd-head:hover::before, .tb:not(:disabled):hover::before { opacity: 0.05; transition-duration: 110ms; }
        }
        .drw-btn:active::before, .rd-head:active::before, .tb:not(:disabled):active::before { opacity: 0.1; transition-duration: 60ms; }
        .drw-btn:focus-visible, .rd-head:focus-visible, .tb:focus-visible {
          outline: 2px solid var(--primary-color);
          outline-offset: -2px;
        }

        /* \u2500\u2500 Switch rows: a short name, one quiet line, the switch \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .sw {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 48px;
          cursor: pointer;
          user-select: none;
        }
        .sw-t { display: flex; flex-direction: column; min-width: 0; padding: 4px 0; }
        .sw-l { font-size: 14px; line-height: 20px; color: var(--primary-text-color); }
        .sw-h, .help {
          font-size: 12px;
          line-height: 16px;
          color: var(--secondary-text-color);
        }
        .help { margin: 6px 16px 0; }
        .seg .help { margin-left: 0; }
        .row > .help:first-child { margin: 0; }
        .sub-h {
          margin: 8px 0 4px;
          font-size: 13px;
          line-height: 18px;
          font-weight: 500;
          color: var(--secondary-text-color);
        }
        .drw-in > .rv:first-child .sub-h { margin-top: 0; }
        .sub-h + .help { margin: -2px 0 6px; }

        /* \u2500\u2500 A choice of two or three: segments \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .seg { min-width: 0; margin: 4px 0 0; padding: 0; border: 0; }
        .seg-l { padding: 0; margin: 0 0 6px; font-size: 14px; line-height: 20px; }
        .seg-track {
          display: flex;
          gap: 2px;
          padding: 3px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
          border-radius: 10px;
        }
        .seg-track label { position: relative; flex: 1 1 0; min-width: 0; cursor: pointer; }
        .seg-track input {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          opacity: 0;
          cursor: pointer;
        }
        .seg-track span {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 34px;
          padding: 0 6px;
          border-radius: 7px;
          font-size: 13px;
          line-height: 16px;
          font-weight: 500;
          text-align: center;
          color: var(--secondary-text-color);
          pointer-events: none;
          transition: color 120ms var(--awc-press), box-shadow 120ms var(--awc-press);
        }
        .seg-track span::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          border-radius: inherit;
          background: var(--primary-color);
          opacity: 0;
          transition: opacity 120ms var(--awc-press);
        }
        @media (hover: hover) {
          .seg-track input:not(:checked):hover + span::before { opacity: 0.06; }
        }
        .seg-track input:checked + span {
          color: var(--primary-text-color);
          box-shadow: inset 0 0 0 1px var(--primary-color);
        }
        .seg-track input:checked + span::before { opacity: 0.14; }
        .seg-track input:focus-visible + span { outline: 2px solid var(--primary-color); outline-offset: 1px; }

        /* \u2500\u2500 Start from: the presets, a small drawing of each layout \u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .pre { min-width: 0; margin: 0; padding: 0; border: 0; }
        /* Four across at most, so seven sit four over three; fewer where a tile would go under 76 px */
        .pre-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(76px, calc((100% - 18px) / 4)), 1fr)); gap: 6px; }
        .pre-t { position: relative; min-width: 0; cursor: pointer; }
        .pre-t input {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          opacity: 0;
          cursor: pointer;
        }
        .pre-c {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 8px 4px 7px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
          border-radius: 10px;
          color: var(--secondary-text-color);
          pointer-events: none;
          transition: color 120ms var(--awc-press), border-color 120ms var(--awc-press);
        }
        .pre-c::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          border-radius: inherit;
          background: var(--primary-color);
          opacity: 0;
          transition: opacity 120ms var(--awc-press);
        }
        @media (hover: hover) {
          .pre-t input:not(:checked):hover + .pre-c::before { opacity: 0.06; }
        }
        .pre-t input:checked + .pre-c { color: var(--primary-text-color); border-color: var(--primary-color); }
        .pre-t input:checked + .pre-c::before { opacity: 0.14; }
        .pre-t input:focus-visible + .pre-c { outline: 2px solid var(--primary-color); outline-offset: 1px; }
        .pre-n { font-size: 13px; line-height: 16px; font-weight: 500; text-align: center; }
        .pre-art { display: block; width: 100%; max-width: 64px; height: auto; }
        .pre-art .card { fill: var(--primary-color); fill-opacity: 0.18; }
        .pre-art .ink { fill: currentColor; fill-opacity: 0.85; }
        .pre-art .q { fill: currentColor; fill-opacity: 0.45; }
        .pre-art .bar { fill: currentColor; fill-opacity: 0.3; }
        .pre-art .sun { fill: currentColor; fill-opacity: 0.3; }
        .pre-art .line { fill: none; stroke: currentColor; stroke-opacity: 0.7; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
        /* The nightstand's own night: black, and its red */
        .pre-art .night { fill: #0b0b0c; stroke: currentColor; stroke-opacity: 0.25; stroke-width: 1; }
        .pre-art .red { fill: #c21f17; }
        .pre-art .red-q { fill: #eb261c; fill-opacity: 0.7; }
        .pre .help { margin: 8px 0 0; }
        .pre .why { margin-top: 6px; }

        /* \u2500\u2500 Why something doesn't apply, and what's missing \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .why, .status {
          display: flex;
          gap: 8px;
          margin: 0;
          font-size: 13px;
          line-height: 18px;
          color: var(--secondary-text-color);
        }
        .status { margin-top: 8px; color: var(--primary-text-color); }
        .ico, .ico-warn { flex: none; width: 18px; height: 18px; fill: currentColor; }
        .status .ico { fill: var(--warning-color, #b26a00); }

        /* \u2500\u2500 Text buttons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .tb {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 36px;
          padding: 0 12px;
          border: 0;
          border-radius: 8px;
          background: none;
          color: var(--primary-color);
          font: inherit;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
        }
        .tb:disabled { color: var(--disabled-text-color, rgba(127, 127, 127, 0.6)); cursor: default; }
        .tb[data-off] { visibility: hidden; }
        .reset-engine-btn[data-off], .reset-colors-btn[data-off] { display: none; }
        .reset-engine-btn, .reset-colors-btn { margin: 8px 0 0 -12px; }
        .tb svg { width: 18px; height: 18px; fill: currentColor; }

        /* \u2500\u2500 Pairs of numbers side by side \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; }

        /* \u2500\u2500 The readings: one line each, opened in place \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .readings-table { display: grid; }
        .rd-list { border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3)); }
        .rd-row { border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3)); }
        .rd-head {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          box-sizing: border-box;
          isolation: isolate;
          width: calc(100% + 16px);
          min-height: 48px;
          margin: 3px -8px;
          padding: 4px 8px;
          border: 0;
          border-radius: 8px;
          background: none;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }
        .rd-tx { display: flex; flex-direction: column; flex: 1; min-width: 0; }
        .rd-t { font-size: 14px; line-height: 20px; }
        /* The open reading: its name a weight up, and room around its controls */
        .rd-head[aria-expanded="true"] .rd-t { font-weight: 500; }
        .rd-body .rd-fields { padding: 6px 0 12px; }
        .rd-s {
          display: flex;
          align-items: center;
          gap: 4px;
          min-width: 0;
          font-size: 12px;
          line-height: 16px;
          color: var(--secondary-text-color);
        }
        .rd-s span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .rd-s .ico-warn { width: 14px; height: 14px; fill: var(--warning-color, #b26a00); }
        .rd-fields { display: grid; gap: 8px; padding: 4px 0 8px; }
        .rd-fields ha-select, .rd-fields ha-entity-picker, .rd-fields ha-input, .rd-fields ha-textfield { display: block; width: 100%; }
        .rd-note, .rd-warn { margin: 0; font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
        .rd-warn { color: var(--primary-text-color); }
        .rd-foot { display: flex; flex-wrap: wrap; align-items: center; margin: 0 -12px; }
        .rd-foot .rd-remove { margin-left: auto; color: var(--error-color, #db4437); }
        .rd-add { margin: 4px 0 0 -12px; justify-self: start; }
        @keyframes awc-moved { from { background-color: var(--secondary-background-color, rgba(127, 127, 127, 0.15)); } to { background-color: transparent; } }
        .rd-row[data-moved] { animation: awc-moved 700ms cubic-bezier(0.37, 0, 0.63, 1); }
        [data-levels-for] { padding-top: 8px; }

        /* \u2500\u2500 Amounts: styled sliders, filled to their value \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .amt {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
          gap: 10px 24px;
        }
        .amt-o {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: baseline;
          column-gap: 8px;
        }
        .amt-o label { font-size: 14px; line-height: 20px; }
        .amt-o output {
          font-size: 13px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--secondary-text-color);
        }
        .amt-o input[type="range"] {
          grid-column: 1 / -1;
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 28px;
          margin: 0;
          background: transparent;
          cursor: pointer;
        }
        .amt-o input[type="range"]::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 2px;
          background: linear-gradient(to right, var(--primary-color) var(--fill, 50%), var(--divider-color, rgba(127, 127, 127, 0.3)) var(--fill, 50%));
        }
        .amt-o input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          margin-top: -8px;
          border: 2px solid var(--card-background-color, #fff);
          border-radius: 50%;
          background: var(--primary-color);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        }
        .amt-o input[type="range"]::-moz-range-track { height: 4px; border-radius: 2px; background: var(--divider-color, rgba(127, 127, 127, 0.3)); }
        .amt-o input[type="range"]::-moz-range-progress { height: 4px; border-radius: 2px; background: var(--primary-color); }
        .amt-o input[type="range"]::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border: 2px solid var(--card-background-color, #fff);
          border-radius: 50%;
          background: var(--primary-color);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        }
        .amt-o input[type="range"]:focus-visible { outline: none; }
        .amt-o input[type="range"]:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 2px var(--card-background-color, #fff), 0 0 0 4px var(--primary-color); }
        .amt-o input[type="range"]:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 2px var(--card-background-color, #fff), 0 0 0 4px var(--primary-color); }

        /* \u2500\u2500 Colours: chips with a ring that holds on either theme \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        .color-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
          gap: 2px 24px;
        }
        .swc {
          display: grid;
          grid-template-columns: 32px 1fr auto;
          align-items: center;
          gap: 12px;
          min-height: 44px;
        }
        .swc label { font-size: 14px; cursor: pointer; }
        .chip {
          position: relative;
          display: block;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: var(--c, transparent);
          box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127, 127, 127, 0.3));
        }
        /* The text's and the weather's colours, shown on the sky they're seen over */
        .chip.ink { background: var(--sky, transparent); }
        .chip.ink::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 12px;
          height: 12px;
          margin: -6px 0 0 -6px;
          border-radius: 50%;
          background: var(--c, transparent);
        }
        .chip.ink-temperature::after, .chip.ink-text::after {
          content: "Aa";
          width: auto;
          height: auto;
          margin: 0;
          transform: translate(-50%, -50%);
          border-radius: 0;
          background: none;
          color: var(--c, currentColor);
          font-size: 13px;
          line-height: 1;
          font-weight: 600;
        }
        .chip input[type="color"] {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          border: 0;
          opacity: 0;
          cursor: pointer;
        }
        .chip:focus-within { outline: 2px solid var(--primary-color); outline-offset: 2px; }
        .color-reset { padding: 0 8px; margin-right: -8px; font-size: 13px; }

        /* \u2500\u2500 The card's own tap action, beside Home Assistant's picker \u2500\u2500\u2500\u2500\u2500 */
        .card-action {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 48px;
        }
        .card-action-choice { margin-bottom: 8px; }
        .card-action-reset {
          position: relative;
          min-height: 36px;
          padding: 0 12px;
          margin-right: -12px;
          border: 0;
          border-radius: 8px;
          background: none;
          color: var(--primary-color);
          font: inherit;
          font-weight: 500;
          cursor: pointer;
        }

        /* \u2500\u2500 On a phone: a little more room for every control \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
        @media (pointer: coarse) {
          .tb { min-height: 40px; }
        }

        /* \u2500\u2500 Reduced motion: nothing slides; opening dissolves, closing is instant \u2500\u2500 */
        @media (prefers-reduced-motion: reduce) {
          .rv, .rv[data-open], .rv > .rv-in, .drw-btn::after, .rd-head::after, .drw-c, .drw-c[data-open], .drw-c > .rv-in, .chev, [aria-expanded="true"] > .chev { transition: none !important; }
          .rv[data-open] > .rv-in, .drw-c[data-open] > .rv-in, .drw[data-open] > .rv-in { transition: opacity 120ms linear !important; }
          .rd-row[data-moved] { animation-duration: 500ms; }
        }
`;var f5={sunny:{top:[.445,.13,256],mid:[.495,.125,250],bottom:[.575,.11,238],glow:[.88,.08,218],glowAlpha:.45,overcast:0},"partly-cloudy":{top:[.445,.1,254],mid:[.495,.092,248],bottom:[.565,.08,240],glow:[.88,.07,220],glowAlpha:.36,overcast:.25},windy:{top:[.445,.115,244],mid:[.495,.105,236],bottom:[.565,.09,222],glow:[.95,.05,200],glowAlpha:.3,overcast:.1},cloudy:{top:[.43,.026,250],mid:[.475,.025,248],bottom:[.53,.024,244],glow:[.86,.016,250],glowAlpha:.28,overcast:.8},foggy:{top:[.44,.014,212],mid:[.48,.013,214],bottom:[.53,.012,218],glow:[.88,.01,210],glowAlpha:.3,overcast:.9},"light-rain":{top:[.42,.034,246],mid:[.48,.032,243],bottom:[.53,.03,238],glow:[.82,.02,246],glowAlpha:.22,overcast:.85},rainy:{top:[.37,.032,248],mid:[.43,.032,244],bottom:[.48,.03,240],glow:[.78,.02,246],glowAlpha:.18,overcast:.9},pouring:{top:[.3,.03,250],mid:[.36,.031,246],bottom:[.41,.03,242],glow:[.72,.02,248],glowAlpha:.14,overcast:1},stormy:{top:[.26,.032,280],mid:[.31,.034,272],bottom:[.36,.034,262],glow:[.7,.03,280],glowAlpha:.14,overcast:1},snowy:{top:[.45,.04,238],mid:[.495,.036,234],bottom:[.55,.03,228],glow:[.93,.02,230],glowAlpha:.32,overcast:.7},"snowy-rainy":{top:[.44,.036,240],mid:[.49,.033,236],bottom:[.54,.03,232],glow:[.86,.02,236],glowAlpha:.24,overcast:.85},sleety:{top:[.42,.042,258],mid:[.47,.04,252],bottom:[.52,.036,246],glow:[.84,.024,252],glowAlpha:.22,overcast:.85},"snowy-stormy":{top:[.3,.04,266],mid:[.35,.04,260],bottom:[.4,.038,252],glow:[.74,.026,260],glowAlpha:.14,overcast:1},"sleety-stormy":{top:[.28,.042,284],mid:[.33,.042,276],bottom:[.38,.04,266],glow:[.72,.03,280],glowAlpha:.14,overcast:1},"clear-night":{top:[.2,.045,272],mid:[.25,.052,266],bottom:[.31,.055,256],glow:[.86,.03,250],glowAlpha:.16,overcast:0}},b2=(C,L,H)=>Math.min(L,Math.max(C,H)),U=(C,L,H)=>C+(L-C)*H;function g5(C,L,H){let V=(L-C+540)%360-180;return(C+V*H+360)%360}function W(C,L,H){let V=([p,h,x])=>[p,h*Math.cos(x*Math.PI/180),h*Math.sin(x*Math.PI/180)],[M,e,i]=V(C),[t,A,l]=V(L),v=U(M,t,H),r=U(e,A,H),a=U(i,l,H),n=Math.hypot(r,a),u=n<1e-6?C[2]:(Math.atan2(a,r)*180/Math.PI+360)%360;return[v,n,u]}function C2([C,L,H]){let V=H*Math.PI/180,M=L*Math.cos(V),e=L*Math.sin(V),i=(C+.3963377774*M+.2158037573*e)**3,t=(C-.1055613458*M-.0638541728*e)**3,A=(C-.0894841775*M-1.291485548*e)**3;return[4.0767416621*i-3.3077115913*t+.2309699292*A,-1.2684380046*i+2.6097574011*t-.3413193965*A,-.0041960863*i-.7034186147*t+1.707614701*A]}var O5=C=>C<=.0031308?12.92*C:1.055*Math.pow(C,1/2.4)-.055;function G(C){let L=V=>V.every(M=>M>=-1e-4&&M<=1.0001),H=C2(C);if(!L(H)){let V=0,M=C[1];for(let e=0;e<24;e++){let i=(V+M)/2;L(C2([C[0],i,C[2]]))?V=i:M=i}H=C2([C[0],V,C[2]])}return H.map(V=>O5(b2(0,1,V)))}var _2=C=>Math.round(b2(0,1,C)*255);function e1(C){return"#"+C.map(L=>_2(L).toString(16).padStart(2,"0")).join("")}function k2(C,L){return`rgba(${C.map(_2).join(", ")}, ${Number(L.toFixed(3))})`}function H2(C,L){return[.15+(C[0]-.15)*.42,C[1]*U(.75,.5,L),g5(C[2],262,.45)]}function y5(C,L){let H=f5[C],V=1-H.overcast*.7,M={top:H.top,mid:H.mid,bottom:H.bottom,glow:H.glow,glowAlpha:H.glowAlpha,scrimAlpha:U(.46,.28,H.overcast)};if(C==="clear-night"){if(L==="dawn"||L==="dusk"){let e=L==="dawn"?[.4,.09,20]:[.38,.1,40];return{...M,bottom:W(H.bottom,e,.45),glowAlpha:.2,scrimAlpha:.22}}return{...M,scrimAlpha:.2}}switch(L){case"night":return{top:H2(H.top,H.overcast),mid:H2(H.mid,H.overcast),bottom:H2(H.bottom,H.overcast),glow:[.86,.03,250],glowAlpha:U(.14,.06,H.overcast),scrimAlpha:.2};case"dusk":return{top:W(H.top,[H.top[0]*.8,.075,292],.5*V),mid:W(H.mid,[H.mid[0]*.88,.065,350],.42*V),bottom:W(H.bottom,[H.bottom[0]*.92,.115,52],.72*V),glow:W(H.glow,[.82,.13,58],V),glowAlpha:U(H.glowAlpha,.6,V*.6),scrimAlpha:M.scrimAlpha+.04};case"dawn":return{top:W(H.top,[H.top[0]*.95,H.top[1]*.85,262],.4*V),mid:W(H.mid,[H.mid[0]*.95,.05,330],.3*V),bottom:W(H.bottom,[H.bottom[0]*.95,.085,32],.62*V),glow:W(H.glow,[.88,.09,40],V),glowAlpha:U(H.glowAlpha,.5,V*.5),scrimAlpha:M.scrimAlpha+.04};default:return M}}function w5(C){return[.16,Math.min(.04,C[1]*.6),C[2]]}function Y(C,L){let H=y5(C,L);return{top:e1(G(H.top)),mid:e1(G(H.mid)),bottom:e1(G(H.bottom)),glow:k2(G(H.glow),H.glowAlpha),scrim:k2(G(w5(H.top)),H.scrimAlpha)}}var V2=[.985,.006,250];var k5={"--awc-sky-top":"#3b5f8c","--awc-sky-mid":"#4a6d99","--awc-sky-bottom":"#5a7ba3","--awc-sky-glow":"rgba(0, 0, 0, 0)","--awc-sky-scrim":"rgba(0, 0, 0, 0)","--weather-sun-primary":"#ffd67a","--weather-sun-secondary":"#ffb547","--weather-sun-glow":"rgba(255, 214, 140, 0.55)","--weather-sun-halo":"rgba(255, 214, 140, 0.24)","--awc-cloud-far":"rgba(214, 226, 242, 0.85)","--awc-cloud-mid":"rgba(232, 239, 248, 0.92)","--awc-cloud-near":"rgba(248, 250, 253, 0.96)"},b5=Object.keys(k5),a3=b5.filter(C=>C.startsWith("--awc-sky-"));function _5(C,L=-1/0,H=1/0){return typeof C=="number"&&!isNaN(C)&&C>=L&&C<=H}function c(C){return C==null?"":String(C).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function g(C){let L=customElements.get("ha-input")||!customElements.get("ha-textfield")?"ha-input":"ha-textfield",{id:H,label:V,value:M,placeholder:e,hint:i,type:t,min:A,max:l,step:v}=C,r=[`id="${c(H)}"`,`label="${c(V)}"`,`value="${c(M)}"`,e?`placeholder="${c(e)}"`:"",t?`type="${t}"`:"",A!==void 0?`min="${A}"`:"",l!==void 0?`max="${l}"`:"",v!==void 0?`step="${v}"`:"",i?L==="ha-input"?`hint="${c(i)}"`:`helper="${c(i)}" helperPersistent`:""].filter(Boolean);return`<${L} ${r.join(" ")}></${L}>`}function L2(C,L,H){if(C?.localize)try{let V=C.localize(L);if(V&&V!==L)return V}catch{}return H}function F1(C){let L=C?.engine_settings;return!L||typeof L!="object"?!1:Object.keys(E).some(H=>{let V=L[H],[M,e]=y2[H];return _5(V,M,e)&&Math.abs(V-E[H])>1e-9})}function X(C){let L=C?.engine_mode;return L==="auto"||L==="manual"?L:F1(C)?"manual":"auto"}var T5=["humidity","wind","pressure","sun","uv","rain"],P5=["humidity","wind","pressure","sun"];function T2(C){let L=C.metrics,H=Array.isArray(L)?L:typeof L=="string"?L.split(","):null;if(!H)return[...P5];let V=[];for(let M of H){let e=String(M).trim().toLowerCase();T5.includes(e)&&!V.includes(e)&&V.push(e)}return V}var e2=["humidity","wind","pressure","sun","uv","rain","aqi","feels_like","dew_point","visibility","cloud_cover","gust","uv_max","rain_event","rain_week","rain_month","rain_year","sensor"],M2={humidity:"humidity",wind:"wind_speed",pressure:"pressure",uv:"uv_index",feels_like:"apparent_temperature",dew_point:"dew_point",visibility:"visibility",cloud_cover:"cloud_coverage",gust:"wind_gust_speed"},N=["uv_max","rain_event","rain_week","rain_month","rain_year"],h1=C=>C!=="sun"&&!Object.prototype.hasOwnProperty.call(M2,C),P2=["humidity","wind","pressure","sun"],B2=C=>typeof C=="string"&&e2.includes(C),R1=C=>typeof C=="string"&&C.trim()?C.trim():void 0;function B5(C){if(typeof C=="string"){let A=C.trim().toLowerCase();return B2(A)?{type:A,view:N.includes(A)}:null}if(!C||typeof C!="object")return null;let L=C,H=typeof L.type=="string"?L.type.trim().toLowerCase():"";if(!B2(H))return null;let V={type:H,view:L.view===!0||N.includes(H)},M=R1(L.entity);M&&(V.entity=M);let e=R1(L.direction_entity);H==="wind"&&e&&(V.direction_entity=e);let i=R1(L.rate_entity);H==="rain"&&i&&(V.rate_entity=i);let t=R1(L.name);return t&&(V.name=t),V}function M1(C){let L=C.readings;if(Array.isArray(L))return L.map(B5).filter(e=>!!e);let H=[],V=e=>{let i=Object.fromEntries(Object.entries(e).filter(([,t])=>t!==void 0&&t!==""));H.push({...i,view:!!e.view||N.includes(e.type)})},M=T2(C);for(let e of M){if(e==="sun"){C.show_sun!==!1&&V({type:"sun"});continue}e==="humidity"?V({type:"humidity",entity:C.humidity_sensor_entity}):e==="wind"?V({type:"wind",entity:C.wind_speed_sensor_entity,direction_entity:C.wind_direction_sensor_entity}):e==="pressure"?V({type:"pressure",entity:C.pressure_sensor_entity}):e==="uv"?V({type:"uv",entity:C.uv_entity}):e==="rain"&&V({type:"rain",entity:C.rain_entity,rate_entity:C.rain_rate_entity})}!M.includes("wind")&&(C.wind_speed_sensor_entity||C.wind_direction_sensor_entity)&&V({type:"wind",entity:C.wind_speed_sensor_entity,direction_entity:C.wind_direction_sensor_entity,view:!0}),!M.includes("uv")&&C.uv_entity&&V({type:"uv",entity:C.uv_entity,view:!0}),!M.includes("rain")&&(C.rain_entity||C.rain_rate_entity)&&V({type:"rain",entity:C.rain_entity,rate_entity:C.rain_rate_entity,view:!0}),C.uv_max_entity&&V({type:"uv_max",entity:C.uv_max_entity});for(let e of["rain_event","rain_week","rain_month","rain_year"]){let i=C[`${e}_entity`];i&&V({type:e,entity:i})}return H}var E1=["metrics","show_sun","humidity_sensor_entity","wind_speed_sensor_entity","wind_direction_sensor_entity","pressure_sensor_entity","uv_entity","uv_max_entity","rain_entity","rain_rate_entity","rain_event_entity","rain_week_entity","rain_month_entity","rain_year_entity"];function F2(C){return C.map(L=>{let H=Object.entries(L).filter(([M,e])=>M!=="type"&&M!=="view"&&e!==void 0),V=L.view&&!N.includes(L.type);return!H.length&&!V?L.type:{type:L.type,...Object.fromEntries(H),...V?{view:!0}:{}}})}var D1=C=>C.length===P2.length&&C.every((L,H)=>L.type===P2[H]&&!L.view&&!L.entity&&!L.direction_entity&&!L.rate_entity&&!L.name);function F5(C,L){C.hasAttribute("data-open")!==L&&(C.toggleAttribute("data-open",L),L?setTimeout(()=>{C.hasAttribute("data-open")&&C.setAttribute("data-settled","")},300):C.removeAttribute("data-settled"))}var r2={humidity:"Humidity",wind:"Wind",pressure:"Pressure",sun:"Next sunset or sunrise",uv:"UV index",rain:"Rain",aqi:"Air quality (US EPA)",feels_like:"Feels like",dew_point:"Dew point",visibility:"Visibility",cloud_cover:"Cloud cover",gust:"Gusts",uv_max:"Today's highest UV",rain_event:"Rain this event",rain_week:"Rain this week",rain_month:"Rain this month",rain_year:"Rain this year",sensor:"Any sensor"},f1=C=>C.type==="sensor"&&C.name?C.name:r2[C.type],R5='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z"/></svg>',R2='<svg class="ico-warn" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 1 21h22L12 2zm0 4.3L19.5 19h-15L12 6.3zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"/></svg>',E5=0;function E2(C,L,H,V={}){let M,e=M1(L()),i=V.open??-1,t=++E5,A=()=>L().entity||"the weather entity",l=d=>Object.prototype.hasOwnProperty.call(M2,d),v=d=>N.includes(d.type)||d.view,r=d=>l(d.type)?`Leave empty to use ${A()}`:d.type==="aqi"?"A sensor on the US EPA scale; Air quality levels move the bands":d.type==="sensor"?"Any entity: its name and its value":"A sensor";function a(d){if(h1(d.type)&&!d.entity)return{text:"Pick a sensor",warn:!0};let m=d.type==="sun"?`From ${L().sun_entity||"sun.sun"}`:d.entity||`From ${A()}`;return v(d)?L().show_forecast?{text:`In the forecast view \xB7 ${m}`,warn:!1}:{text:"In the forecast view, which needs the forecast on",warn:!0}:{text:m,warn:!1}}function n(){let d={readings:D1(e)?void 0:F2(e)};for(let m of E1)d[m]=void 0;H(d),f2()}function u(d,m,f,O){return`<ha-entity-picker class="${d}" label="${c(m)}" value="${c(f??"")}"${O?` helper="${c(O)}"`:""} allow-custom-entity></ha-entity-picker>`}function p(d,m){let f=N.includes(d.type),O=c(f1(d)),F=a(d),T=`rd-b-${t}-${m}`;return`<div class="rd-row" data-i="${m}" data-type="${d.type}" role="listitem">
            <button type="button" class="rd-head" aria-expanded="${m===i}" aria-controls="${T}">
              <span class="rd-tx"><span class="rd-t">${O}</span><span class="rd-s${F.warn?" warn":""}" data-text="${c(F.text)}">${F.warn?R2:""}<span>${c(F.text)}</span></span></span>${R5}
            </button>
            <div class="rv rd-body" id="${T}"${m===i?" data-open data-settled":""}><div class="rv-in"><div class="rd-fields">
              <ha-select class="rd-type" label="Type"></ha-select>
              ${d.type==="sun"?"":u("rd-entity",h1(d.type)?"Entity":"Entity (optional)",d.entity,r(d))}
              ${d.type==="wind"?u("rd-direction","Direction sensor (optional)",d.direction_entity):""}
              ${d.type==="rain"?u("rd-rate","Rain rate sensor (optional)",d.rate_entity,"Shown instead of today's rain while it rains"):""}
              ${d.type==="sensor"?g({id:`rd-name-${m}`,label:"Name (optional)",value:d.name,hint:"Else the entity's own name"}):""}
              ${h1(d.type)&&!d.entity?`<p class="rd-warn" role="status">Pick a sensor. Without one, this reading isn't shown.</p>`:""}
              ${f?'<p class="rd-note">Shown in the forecast view, when you tap the card.</p>':`<label class="sw rd-view"><span class="sw-t"><span class="sw-l">Only in the forecast view</span><span class="sw-h">Shown when you tap the card, not on it</span></span><ha-switch class="rd-view-switch"${d.view?" checked":""}></ha-switch></label>`}
              <div class="rd-foot">
                <button type="button" class="tb rd-btn rd-up" aria-label="Move ${O} up"${m===0?" disabled":""}>Move up</button>
                <button type="button" class="tb rd-btn rd-down" aria-label="Move ${O} down"${m===e.length-1?" disabled":""}>Move down</button>
                <button type="button" class="tb rd-btn rd-remove" aria-label="Remove ${O}">Remove</button>
              </div>
            </div></div></div>
          </div>`}function h(d){i=d,V.onOpen?.(d),C.querySelectorAll(".rd-row").forEach(m=>{let f=Number(m.dataset.i)===d;m.querySelector(".rd-head")?.setAttribute("aria-expanded",String(f));let O=m.querySelector(".rd-body");O&&F5(O,f)})}function x(){i>=e.length&&(i=-1),C.innerHTML=`<div class="rd-list" role="list" aria-label="Readings">${e.map(p).join("")}</div>
            <button type="button" class="tb rd-add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>Add a reading</button>`,C.querySelectorAll(".rd-row").forEach(d=>_1(d,Number(d.dataset.i))),C.querySelector(".rd-add").addEventListener("click",()=>{let m=typeof(M?.states[L().entity??""]?.attributes??{}).uv_index=="number"&&!e.some(f=>f.type==="uv")?"uv":"rain";e=[...e,{type:m,view:!1}],i=e.length-1,V.onOpen?.(i),n(),x(),C.querySelector(".rd-row:last-child .rd-type")?.focus()}),h2()}function _(d,m){let f=a(m),O=d.querySelector(".rd-s"),F=d.querySelector(".rd-t");F&&F.textContent!==f1(m)&&(F.textContent=f1(m)),!(!O||O.dataset.text===f.text&&O.classList.contains("warn")===f.warn)&&(O.dataset.text=f.text,O.classList.toggle("warn",f.warn),O.innerHTML=`${f.warn?R2:""}<span></span>`,O.querySelector("span").textContent=f.text)}function _1(d,m){d.querySelector(".rd-head")?.addEventListener("click",()=>h(i===m?-1:m));let f=d.querySelector(".rd-type");if(f){let T=()=>{f.options=e2.map(Z=>({value:Z,label:N.includes(Z)?`${r2[Z]}, in the forecast view`:r2[Z]})),f.value=e[m].type};customElements.get("ha-select")?T():customElements.whenDefined("ha-select").then(T),f.addEventListener("selected",(Z=>{let b=Z.detail?.value;if(!b||b===e[m].type)return;let B=e[m].entity&&(l(b)||!e[m].entity.startsWith("weather."))?e[m].entity:void 0;e=e.map((R,T1)=>T1===m?{type:b,view:N.includes(b)||R.view&&!N.includes(R.type),...B?{entity:B}:{}}:R),n(),x(),C.querySelector(`.rd-row[data-i="${m}"] .rd-type`)?.focus()})),f.addEventListener("closed",Z=>Z.stopPropagation())}let O=(T,Z)=>{d.querySelector(T)?.addEventListener("value-changed",(b=>{let B=String(b.detail?.value??"").trim(),R=!!e[m].entity;e=e.map((T1,S5)=>{if(S5!==m)return T1;let X1={...T1};return B?X1[Z]=B:delete X1[Z],X1}),n(),Z==="entity"&&h1(e[m].type)&&R!==!!B?x():_(d,e[m])}))};O(".rd-entity","entity"),O(".rd-direction","direction_entity"),O(".rd-rate","rate_entity"),d.querySelector(`[id="rd-name-${m}"]`)?.addEventListener("change",T=>{let Z=String(T.target.value??"").trim();e=e.map((b,B)=>{if(B!==m)return b;let R={...b};return Z?R.name=Z:delete R.name,R}),n(),_(d,e[m])}),d.querySelector(".rd-view-switch")?.addEventListener("change",T=>{let Z=!!T.target.checked;e=e.map((b,B)=>B===m?{...b,view:Z}:b),n(),_(d,e[m])});let F=T=>{let Z=m+T;if(Z<0||Z>=e.length)return;let b=[...e];[b[m],b[Z]]=[b[Z],b[m]],e=b,i=Z,V.onOpen?.(Z),n(),x();let B=C.querySelector(`.rd-row[data-i="${Z}"]`);B?.setAttribute("data-moved","");let R=B?.querySelector(T<0?".rd-up":".rd-down");(R&&!R.disabled?R:B?.querySelector(T<0?".rd-down":".rd-up"))?.focus()};d.querySelector(".rd-up")?.addEventListener("click",()=>F(-1)),d.querySelector(".rd-down")?.addEventListener("click",()=>F(1)),d.querySelector(".rd-remove")?.addEventListener("click",()=>{e=e.filter((Z,b)=>b!==m),i=-1,V.onOpen?.(-1),n(),x();let T=C.querySelectorAll(".rd-head");(T[Math.min(m,T.length-1)]??C.querySelector(".rd-add"))?.focus()})}function h2(){C.querySelectorAll(".rd-row").forEach(d=>{let m=e[Number(d.dataset.i)];if(!m)return;let f=(O,F,T)=>{let Z=d.querySelector(O);Z&&(M&&(Z.hass=M),Z.includeDomains=T,Z.value=F??"")};f(".rd-entity",m.entity,m.type==="sensor"?void 0:l(m.type)?["sensor","weather"]:["sensor"]),f(".rd-direction",m.direction_entity,["sensor"]),f(".rd-rate",m.rate_entity,["sensor"])})}function f2(){C.parentElement?.querySelectorAll("[data-levels-for]").forEach(m=>{m.hidden=!e.some(f=>f.type===m.dataset.levelsFor)})}return x(),f2(),{hass(d){M=d,h2()},sync(){C.querySelectorAll(".rd-row").forEach(d=>{let m=e[Number(d.dataset.i)];m&&_(d,m)})}}}var D2=C=>C==null?void 0:String(C);function r1(C){return`<div class="place-fields">
        ${g({id:"latitude",label:"Latitude",type:"number",min:-90,max:90,step:"any",value:D2(C.latitude)})}
        ${g({id:"longitude",label:"Longitude",type:"number",min:-180,max:180,step:"any",value:D2(C.longitude)})}
        ${g({id:"time_zone",label:"Time zone",value:C.time_zone,hint:"For weather in another place, such as -33.87, 151.21 and Australia/Sydney: the coordinates give the card that place's sun, and its times are shown in its time zone"})}
    </div>`}function t1(C,L){for(let H of["latitude","longitude"])C.querySelector(`#${H}`)?.addEventListener("change",V=>{let M=V.target.value.trim(),e=parseFloat(M);L({[H]:M&&isFinite(e)?e:void 0})});C.querySelector("#time_zone")?.addEventListener("change",H=>{L({time_zone:H.target.value.trim()||void 0})})}var i1=`
    .place-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; }
    .place-fields > :last-child { grid-column: 1 / -1; }
`;function g1(C){return C&&typeof C=="object"&&typeof C.action=="string"?C:void 0}function o1(C,L){return{entity:L,tap_action:g1(C?.tap_action),hold_action:g1(C?.hold_action),double_tap_action:g1(C?.double_tap_action)}}var J=["tap_action","hold_action","double_tap_action"],D5={tap_action:["ui.panel.lovelace.editor.card.generic.tap_action","Tap behavior"],hold_action:["ui.panel.lovelace.editor.card.generic.hold_action","Hold behavior"],double_tap_action:["ui.panel.lovelace.editor.card.generic.double_tap_action","Double tap behavior"]},N5=0,N1=(C,L)=>L2(C,...D5[L]),I5=J.map(C=>({name:C,selector:{ui_action:{default_action:C==="tap_action"?"more-info":"none"}},context:{entity_id:"entity"}}));function $(C,L,H,V,M={}){let e={...H},i=a=>{e={...e,...a},V(a)},t=a=>{let n=e[a]?.action;return n!==void 0&&Object.prototype.hasOwnProperty.call(M,n)?n:void 0},A=()=>{let a=Object.entries(M);if(!a.length)return[];let n=J[0],u=t(n)??"",p=`awc-action-${++N5}`,h=document.createElement("fieldset");return h.className="seg card-action-choice",h.innerHTML=`<legend class="seg-l">${c(N1(L,n))}</legend><div class="seg-track">`+[...a,["","Another action"]].map(([x,_])=>`<label><input type="radio" name="${p}" value="${c(x)}"${x===u?" checked":""}><span>${c(_)}</span></label>`).join("")+"</div>",h.querySelectorAll("input").forEach(x=>x.addEventListener("change",()=>{if(!x.checked)return;let _=x.value;i({[n]:_?{action:_}:void 0}),$(C,L,e,V,M),C.querySelectorAll(".card-action-choice input").forEach(_1=>{_1.value===_&&_1.focus()})})),[h]},l=Object.keys(M).length>0,v=()=>J.filter(a=>t(a)&&!(l&&a===J[0])).map(a=>{let n=document.createElement("div");return n.className="option card-action",n.innerHTML=`<span>${c(N1(L,a))}: <b>${c(M[t(a)]??"")}</b></span><button type="button" class="card-action-reset">${c(L2(L,"ui.common.reset","Reset"))}</button>`,n.querySelector("button").addEventListener("click",()=>{i({[a]:void 0}),$(C,L,e,V,M)}),n}),r=()=>{let a=document.createElement("ha-form");a.hass=L,a.data={...e},a.schema=I5.filter(n=>!t(n.name)),a.computeLabel=n=>N1(L,n.name),a.addEventListener("value-changed",n=>{n.stopPropagation();let u=n.detail?.value??{},p={};for(let h of J){let x=g1(u[h]);JSON.stringify(x)!==JSON.stringify(e[h])&&(p[h]=x)}a.data={...e,...p},Object.keys(p).length&&i(p)}),C.replaceChildren(...A(),...v(),a)};if(customElements.get("ha-form")){r();return}I2(C,L,()=>e,i,M),customElements.whenDefined("ha-form").then(()=>{C.isConnected&&r()}),W5()}function a1(C,L){let H=C?.querySelector("ha-form");H&&L&&(H.hass=L)}async function W5(){try{await(await(await window.loadCardHelpers?.())?.createCardElement({type:"tile",entity:"sun.sun"}))?.constructor?.getConfigElement?.()}catch{}}var z5=[{value:"default",label:"Default"},{value:"more-info",label:"More info"},{value:"navigate",label:"Navigate"},{value:"url",label:"Open a URL"},{value:"none",label:"Nothing"}],N2={navigate:{key:"navigation_path",label:"Path",placeholder:"/lovelace/weather"},url:{key:"url_path",label:"URL",placeholder:"https://"}};function I2(C,L,H,V,M={}){let e=[...z5,...Object.entries(M).map(([i,t])=>({value:i,label:t}))];C.innerHTML=J.map(i=>{let t=H()[i],A=t?N2[t.action]:void 0;return`<div class="option"><ha-select data-action="${i}" label="${c(N1(L,i))}"></ha-select></div>`+(A?`<div class="option">${g({id:`${i}-${A.key}`,label:A.label,placeholder:A.placeholder,value:typeof t?.[A.key]=="string"?t[A.key]:""})}</div>`:"")}).join("");for(let i of J){let t=H()[i],A=C.querySelector(`[data-action="${i}"]`);if(!A)continue;let l=t&&!e.some(n=>n.value===t.action)?[...e,{value:t.action,label:`${t.action} (set in YAML)`}]:e,v=()=>{A.options=l,A.value=t?.action??"default"};customElements.get("ha-select")?v():customElements.whenDefined("ha-select").then(v),A.addEventListener("selected",(n=>{let u=n.detail?.value;!u||u===(H()[i]?.action??"default")||(V({[i]:u==="default"?void 0:{action:u}}),I2(C,L,H,V,M))})),A.addEventListener("closed",n=>n.stopPropagation());let r=t?N2[t.action]:void 0;(r?C.querySelector(`#${i}-${r.key}`):null)?.addEventListener("input",n=>{let u=n.target.value.trim(),{[r.key]:p,...h}=H()[i]??{action:t.action};V({[i]:{...h,action:t.action,...u?{[r.key]:u}:{}}})})}}var G5=["christmas","new_year","halloween","meteors","national_day","lanterns","fireflies"];function A1(C){return C==="auto"||C===!0?"auto":G5.includes(C)?C:"off"}var U2={show_location:!0,temperature_decimals:0,compact:!1,background_only:!1,layout:"default",color_palette:"default",hero:"temperature",show_clock:!1,show_date:!1,show_forecast:!1,show_days:!1,forecast_days:7,forecast_metric:"temp",show_chips:!0,forecast_graph:"line",show_attributes:!0,show_attribute_labels:!0,show_attribute_icons:!0,show_indoor:!0,indoor_style:"label",show_flight_labels:!0,flight_label:"flight",plane_speed:1,planes_on_load:!1,seasonal:"off",seasonal_lights:!0,seasonal_lights_style:"warm",seasonal_flyovers:!0,seasonal_sky:!0,seasonal_snow:!0,animate:!0,spill_particles:!0,use_webgl:!1,disable_lightning_shake:!1,auto_pause:!1,dev_mode:!1,enable_day_night_cycle:!1,sunrise_hour:6,sunset_hour:20,night:"auto",night_red:!0,night_lux:5,wake_time:"07:00",show_note:!1,note_tone:"snarky",note_attribute:"note",note_max_age:180,sun_entity:"sun.sun",engine_mode:"auto"},W2=C=>C==null||typeof C=="string"&&!C.trim()||Array.isArray(C)&&!C.length,$2=C=>C===!0?"on":C===!1?"off":C;function C1(C,L,H=U2){let V=C;if(L.startsWith("engine_settings.")){let i=L.slice(16),t=V.engine_settings?.[i];return typeof t=="number"&&isFinite(t)&&t!==E[i]}if(L.startsWith("custom_colors."))return!W2(V.custom_colors?.[L.slice(14)]);let M=V[L];if(W2(M))return!1;if(!(L in H))return!0;let e=H[L];return L==="night"?$2(M)!==e:L==="wake_time"?String(M).replace(/^(\d):/,"0$1:")!==e:typeof e=="number"?Number(M)!==e:M!==e}var z1=C=>C.layout==="nightstand"?"none":C.show_forecast?"forecast":"more-info",z2=C=>C&&typeof C=="object"&&typeof C.action=="string"?C.action:void 0;function i2(C,L){let H=z2(C.tap_action),V=M=>{let e=z2(M);return e!==void 0&&e!=="none"};return H!==void 0&&H!==L||V(C.hold_action)||V(C.double_tap_action)}var G2=Object.keys(E).map(C=>`engine_settings.${C}`),U5=["sunny_bg","cloudy_bg","rainy_bg","stormy_bg","snowy_bg","windy_bg","fog_color"].map(C=>`custom_colors.${C}`),$5=["temperature_color","text_color","sun_color","rain_color","snow_color"].map(C=>`custom_colors.${C}`),P=C=>C.layout==="nightstand",I1=(C,L)=>!!C.show_forecast&&(L.all||!P(C)),n1=C=>C.animate!==!1,O1=C=>A1(C.seasonal)!=="off";function d1(C,L=()=>!0){let H=V=>V[C];return{[C]:{tier:"all",keys:[C],when:L,changed:V=>!B1(H(V))},[`${C}_custom`]:{tier:"all",keys:[C],when:V=>L(V)&&j(H(V)),changed:V=>j(H(V)),passing:!0}}}var o2={preset:{tier:"basic",keys:[]},entity:{tier:"basic",keys:["entity"]},name:{tier:"basic",keys:["name"]},show_location:{tier:"all",keys:["show_location"]},outdoor_sensor_entity:{tier:"all",keys:["outdoor_sensor_entity"]},feels_like_entity:{tier:"all",keys:["feels_like_entity"]},another_place:{tier:"all",keys:["latitude","longitude","time_zone"]},place_fields:{tier:"all",keys:["latitude","longitude","time_zone"],when:(C,L)=>L.place},layout:{tier:"all",keys:["compact","layout"]},background_only:{tier:"all",keys:["background_only"]},color_palette:{tier:"basic",keys:["color_palette"]},temperature_decimals:{tier:"all",keys:["temperature_decimals"]},temperature_unit:{tier:"all",keys:["temperature_unit"]},wind_speed_unit:{tier:"all",keys:["wind_speed_unit"]},...d1("temperature_size",C=>!P(C)),...d1("clock_size",C=>!P(C)&&(!!C.show_clock||!!C.show_date||C.hero==="clock")),...d1("condition_size",C=>!P(C)),...d1("readings_size",C=>!P(C)&&C.show_attributes!==!1),...d1("forecast_size",C=>!P(C)&&!!C.show_forecast),why_nightstand_only:{tier:"basic",keys:[],reason:!0,when:C=>!P(C)},alarm_entity:{tier:"basic",keys:["alarm_entity"],when:P},wake_time:{tier:"basic",keys:["wake_time"],when:P},night:{tier:"all",keys:["night"],when:P},night_sensor:{tier:"all",keys:["night_sensor"],when:C=>P(C)&&$2(C.night??"auto")==="auto"},night_lux:{tier:"all",keys:["night_lux"],when:C=>P(C)&&!!C.night_sensor},bed_time:{tier:"all",keys:["bed_time"],when:P},night_red:{tier:"all",keys:["night_red"],when:P},why_forecast_nightstand:{tier:"basic",keys:[],reason:!0,when:P},show_forecast:{tier:"basic",keys:["show_forecast"],when:(C,L)=>L.all||!P(C)},forecast_days:{tier:"all",keys:["show_days","forecast_days"],when:I1},forecast_metric:{tier:"all",keys:["forecast_metric"],when:I1},show_chips:{tier:"all",keys:["show_chips"],when:I1},forecast_graph:{tier:"all",keys:["forecast_graph"],when:I1},time_date:{tier:"all",keys:["show_clock","show_date"]},hero:{tier:"all",keys:["hero"]},note:{tier:"basic",keys:["show_note","note_entity"],when:(C,L)=>L.all||!P(C)},why_note_compact:{tier:"basic",keys:[],reason:!0,when:(C,L)=>!!C.compact&&!P(C)&&L.note!=="off"},why_note_nightstand:{tier:"basic",keys:[],reason:!0,when:P},note_tone:{tier:"basic",keys:["note_tone"],when:(C,L)=>L.note==="ai"},note_ai_task_entity:{tier:"all",keys:["note_ai_task_entity"],when:(C,L)=>L.note==="ai",promote:(C,L)=>L.noDefaultAi},note_calendar:{tier:"all",keys:["note_calendar"],when:(C,L)=>L.note==="ai"},note_entity:{tier:"basic",keys:["note_entity"],when:(C,L)=>L.note==="entity"},note_attribute:{tier:"all",keys:["note_attribute"],when:(C,L)=>L.note==="entity"},note_max_age:{tier:"all",keys:["note_max_age"],when:(C,L)=>L.note!=="off"},show_attributes:{tier:"all",keys:["show_attributes"]},readings:{tier:"all",keys:["readings","uv_levels","aqi_levels",...E1],when:C=>C.show_attributes!==!1,changed:C=>!D1(M1(C))||C1(C,"uv_levels")||C1(C,"aqi_levels")},reading_style:{tier:"all",keys:["show_attribute_labels","show_attribute_icons"],when:C=>C.show_attributes!==!1},indoor_temperature_entity:{tier:"all",keys:["indoor_temperature_entity"]},indoor_humidity_entity:{tier:"all",keys:["indoor_humidity_entity"]},indoor_line:{tier:"all",keys:["show_indoor","indoor_style"],when:C=>!!(C.indoor_temperature_entity||C.indoor_humidity_entity)},animate:{tier:"all",keys:["animate"]},spill_particles:{tier:"all",keys:["spill_particles"],when:n1},use_webgl:{tier:"all",keys:["use_webgl"],when:n1},lightning:{tier:"all",keys:["disable_lightning_shake"],when:n1},auto_pause:{tier:"all",keys:["auto_pause"]},max_fps:{tier:"all",keys:["max_fps"],when:n1},sky_follows:{tier:"all",keys:["enable_day_night_cycle"]},day_hours:{tier:"all",keys:["sunrise_hour","sunset_hour"],when:C=>!!C.enable_day_night_cycle},sun_entity:{tier:"all",keys:["sun_entity"]},moon_entity:{tier:"all",keys:["moon_entity"]},engine_mode:{tier:"all",keys:["engine_mode"],when:n1,changed:C=>X(C)==="manual"},amounts:{tier:"all",keys:G2,when:C=>n1(C)&&X(C)==="manual",changed:C=>X(C)==="manual"&&G2.some(L=>C1(C,L))},sky_colors:{tier:"all",keys:U5,when:C=>C.color_palette!=="theme"},why_sky_colors_theme:{tier:"all",keys:[],reason:!0,when:C=>C.color_palette==="theme"},ink_colors:{tier:"all",keys:$5},flights_entity:{tier:"all",keys:["flights_entity"]},plane_tags:{tier:"all",keys:["show_flight_labels","flight_label"],when:C=>!!C.flights_entity},plane_speed:{tier:"all",keys:["plane_speed"],when:C=>!!C.flights_entity},planes_on_load:{tier:"all",keys:["planes_on_load"],when:C=>!!C.flights_entity},seasonal:{tier:"all",keys:["seasonal"],changed:C=>A1(C.seasonal)!=="off"},seasonal_lights:{tier:"all",keys:["seasonal_lights","seasonal_lights_style"],when:O1},seasonal_flyovers:{tier:"all",keys:["seasonal_flyovers"],when:O1},seasonal_sky:{tier:"all",keys:["seasonal_sky"],when:O1},seasonal_snow:{tier:"all",keys:["seasonal_snow"],when:O1},country:{tier:"all",keys:["country"],when:(C,L)=>O1(C)&&L.place},aurora_entity:{tier:"all",keys:["aurora_entity"]},actions:{tier:"all",keys:["tap_action","hold_action","double_tap_action"],changed:C=>i2(C,z1(C))},dev_mode:{tier:"all",keys:["dev_mode"]}},Q5={start:["preset"],weather:["entity","name","show_location","outdoor_sensor_entity","feels_like_entity","another_place","place_fields"],look:["layout","background_only","color_palette","temperature_decimals"],units:["temperature_unit","wind_speed_unit"],nightstand:["why_nightstand_only","alarm_entity","wake_time","night","night_sensor","night_lux","bed_time","night_red"],forecast:["why_forecast_nightstand","show_forecast","forecast_days","forecast_metric","show_chips","forecast_graph","time_date","hero"],note:["note","why_note_compact","why_note_nightstand","note_tone","note_ai_task_entity","note_calendar","note_entity","note_attribute","note_max_age"],readings:["show_attributes","readings","reading_style","indoor_temperature_entity","indoor_humidity_entity","indoor_line"],text:["temperature_size","temperature_size_custom","clock_size","clock_size_custom","condition_size","condition_size_custom","readings_size","readings_size_custom","forecast_size","forecast_size_custom"],sky:["animate","spill_particles","use_webgl","lightning","auto_pause","max_fps","sky_follows","day_hours","sun_entity","moon_entity","engine_mode","amounts"],colors:["sky_colors","why_sky_colors_theme","ink_colors"],planes:["flights_entity","plane_tags","plane_speed","planes_on_load"],seasons:["seasonal","seasonal_lights","seasonal_snow","seasonal_flyovers","seasonal_sky","country","aurora_entity"],interactions:["actions"],dev:["dev_mode"]},a2=["readings","text","sky","colors","planes","seasons","interactions"],w1={rows:o2,sections:Q5,drawers:a2,defaults:U2};function Q2(C,L,H=w1){let V=H.rows[C];return!V||V.reason?!1:V.changed?V.changed(L):V.keys.some(M=>C1(L,M,H.defaults))}function A2(C,L,H,V,M=w1){let e=M.rows[C];return e?V.has(C)&&(!e.passing||!e.when||e.when(L,H))?!0:e.when&&!e.when(L,H)?!1:e.tier==="basic"||H.all||!!e.promote?.(L,H):!1}function q2(C,L,H,V,M=w1){return C.some(e=>!M.rows[e]?.reason&&A2(e,L,H,V,M))}var q5={compact:!1,color_palette:"default",show_hours:!0,show_summary:!0,forecast_days:7,forecast_metric:"temp",show_chips:!0,forecast_graph:"line",weather_effects:!1,use_webgl:!1,sun_entity:"sun.sun",dev_mode:!1},y1=C=>!!C.compact,t2=C=>y1(C)||C.show_hours!==!1,K2={rows:{entity:{tier:"basic",keys:["entity"]},layout:{tier:"basic",keys:["compact"]},color_palette:{tier:"basic",keys:["color_palette"]},show_summary:{tier:"all",keys:["show_summary"],when:C=>!y1(C)},show_hours:{tier:"all",keys:["show_hours"],when:C=>!y1(C)},forecast_days:{tier:"all",keys:["forecast_days"],when:C=>!y1(C)},forecast_metric:{tier:"basic",keys:["forecast_metric"],when:C=>t2(C)||(C.forecast_days??7)>0},show_chips:{tier:"all",keys:["show_chips"],when:C=>!y1(C)&&t2(C)},forecast_graph:{tier:"all",keys:["forecast_graph"],when:t2},...d1("forecast_size"),temperature_unit:{tier:"all",keys:["temperature_unit"]},wind_speed_unit:{tier:"all",keys:["wind_speed_unit"]},weather_effects:{tier:"all",keys:["weather_effects"]},use_webgl:{tier:"all",keys:["use_webgl"],when:C=>C.weather_effects===!0},sun_entity:{tier:"all",keys:["sun_entity"]},another_place:{tier:"all",keys:["latitude","longitude","time_zone"]},place_fields:{tier:"all",keys:["latitude","longitude","time_zone"],when:(C,L)=>L.place},actions:{tier:"all",keys:["tap_action","hold_action","double_tap_action"],changed:C=>i2(C,"forecast")},dev_mode:{tier:"all",keys:["dev_mode"]}},sections:{forecast:["entity","layout","color_palette","forecast_metric"],shows:["show_summary","show_hours","forecast_days","show_chips","forecast_graph","forecast_size","forecast_size_custom","weather_effects","use_webgl"],units:["temperature_unit","wind_speed_unit"],sky:["sun_entity","another_place","place_fields"],interactions:["actions"],dev:["dev_mode"]},drawers:[],defaults:q5},K5={compact:!1,color_palette:"default",show_header:!0,show_details:!0,daylight_delta:"day",direction:"auto",animate:!0,dev_mode:!1},W1=C=>!C.compact,j2={rows:{sun_entity:{tier:"basic",keys:["sun_entity"]},layout:{tier:"basic",keys:["compact"]},color_palette:{tier:"basic",keys:["color_palette"]},title:{tier:"all",keys:["title"],when:W1},show_header:{tier:"all",keys:["show_header"]},show_details:{tier:"all",keys:["show_details"],when:W1},moon_entity:{tier:"all",keys:["moon_entity"],when:C=>W1(C)&&C.show_details!==!1},daylight_delta:{tier:"all",keys:["daylight_delta"],when:C=>C.show_header!==!1||W1(C)&&C.show_details!==!1},direction:{tier:"all",keys:["direction"]},animate:{tier:"all",keys:["animate"]},weather_entity:{tier:"all",keys:["weather_entity"]},another_place:{tier:"all",keys:["latitude","longitude","time_zone"]},place_fields:{tier:"all",keys:["latitude","longitude","time_zone"],when:(C,L)=>L.place},actions:{tier:"all",keys:["tap_action","hold_action","double_tap_action"],changed:C=>i2(C,"more-info")},dev_mode:{tier:"all",keys:["dev_mode"]}},sections:{sun:["sun_entity","layout","color_palette"],shows:["title","show_header","show_details","daylight_delta","moon_entity","direction","animate"],sky:["weather_entity","another_place","place_fields"],interactions:["actions"],dev:["dev_mode"]},drawers:[],defaults:K5};var G1=["compact","layout","show_forecast","show_days","show_clock","show_date","hero","show_attributes","grid_options"],n2={width:640,height:540},U1=[{id:"standard",label:"Standard",description:"The sky, the temperature and four readings",options:{}},{id:"simple",label:"Simple",description:"The sky, the temperature and the condition, nothing else",options:{show_attributes:!1}},{id:"forecast",label:"Forecast",description:"The next hours under the readings; drag through them",options:{show_forecast:!0}},{id:"full",label:"Full info",description:"The time and date, the hours and the week",options:{show_forecast:!0,show_days:!0,show_clock:!0,show_date:!0}},{id:"strip",label:"Strip",description:"One line, to sit under other cards",options:{compact:!0}},{id:"bedside",label:"Bedside",description:"A clock that goes red on black at night",options:{layout:"nightstand"}},{id:"wall",label:"Wall",description:"A panel to read across the room",options:{show_forecast:!0,show_clock:!0,show_date:!0,grid_options:{columns:"full",rows:10}}}],j5={compact:!1,layout:"default",show_forecast:!1,show_days:!1,show_clock:!1,show_date:!1,hero:"temperature",show_attributes:!0},d2=C=>U1.find(L=>L.id===C);function p2(C){let L=C??{},H=(V,M)=>M[V]??j5[V];for(let V of U1){let M=V.options,e=G1.filter(t=>t!=="grid_options").every(t=>H(t,L)===H(t,M)),i=V.id!=="wall"||L.grid_options?.columns==="full";if(e&&i)return V.id}return null}var H1=C=>`<svg class="pre-art" viewBox="0 0 72 48" aria-hidden="true" focusable="false">${C}</svg>`,S=(C,L,H,V,M,e=1)=>`<rect class="${C}" x="${L}" y="${H}" width="${V}" height="${M}" rx="${e}"/>`,p1=(C,L,H=4)=>`<circle class="sun" cx="${C}" cy="${L}" r="${H}"/>`,Y2=C=>[10,24,38,52].map(L=>S("q",L,C,8,2)+S("ink",L,C+3.5,9,2.5)).join(""),m2=(C,L,H)=>{let V=H/5,M=[0,-1.5,-2.5,-1,1,.5],e=M.map((i,t)=>`${(C+t*V).toFixed(1)},${(L+i).toFixed(1)}`).join(" ");return M.map((i,t)=>S("q",C+t*V-1.5,L-7,3,1.6,.8)).join("")+`<polyline class="line" points="${e}"/>`},X2=(C,L,H,V,M=4)=>Array.from({length:V},(e,i)=>S("q",C,L+i*M,6,1.8)+S("bar",C+9,L+i*M,H-9,1.8,.9)).join(""),J2={standard:H1(S("card",4,6,64,36,4)+S("ink",10,11,15,9)+S("q",10,23,13,2.5)+p1(58,14)+Y2(31)),simple:H1(S("card",4,6,64,36,4)+S("ink",10,13,17,11)+S("q",10,28,15,2.5)+p1(58,14)),forecast:H1(S("card",4,2,64,44,4)+S("ink",10,6,14,8)+S("q",10,16,12,2)+p1(58,9,3.5)+Y2(21)+m2(12,40,48)),full:H1(S("card",4,1,64,46,4)+S("q",10,5,13,1.8)+S("ink",10,8,13,7)+S("q",10,17,11,1.8)+p1(58,8,3.5)+m2(12,28,48)+X2(10,32,50,4,3.6)),strip:H1(S("card",4,17,64,14,3.5)+S("ink",9,20.5,9,7)+S("q",21,22,15,1.8)+S("q",21,25.5,10,1.6)+p1(60,22,3)),bedside:H1(S("night",4,6,64,36,4)+S("red",12,15,22,11,1.5)+S("red-q",12,30,18,1.8)),wall:H1(S("card",2,5,68,38,4)+S("q",7,9,10,1.8)+S("ink",7,12,14,9)+S("q",7,23,11,1.8)+p1(62,12,3.5)+m2(9,37,30)+X2(46,28,20,4,3.4))};var C5="M20.56 3.91C21.15 4.5 21.15 5.45 20.56 6.03L16.67 9.92L18.79 19.11L17.38 20.53L13.5 13.1L9.6 17L9.96 19.47L8.89 20.53L7.13 17.35L3.94 15.58L5 14.5L7.5 14.87L11.37 11L3.94 7.09L5.36 5.68L14.55 7.8L18.44 3.91C19 3.33 20 3.33 20.56 3.91Z";var H5="M7 14C8.66 14 10 12.66 10 11C10 9.34 8.66 8 7 8C5.34 8 4 9.34 4 11C4 12.66 5.34 14 7 14M7 10C7.55 10 8 10.45 8 11C8 11.55 7.55 12 7 12C6.45 12 6 11.55 6 11C6 10.45 6.45 10 7 10M19 7H11V15H3V5H1V20H3V17H21V20H23V11C23 8.79 21.21 7 19 7M21 15H13V9H19C20.1 9 21 9.9 21 11Z";var V5="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";var L5="M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z";var e5="M6.92,19L5,17.08L13.06,9L15,10.94M20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L13.84,6.41L11.91,4.5L10.5,5.91L11.92,7.33L3,16.25V21H7.75L16.67,12.08L18.09,13.5L19.5,12.09L17.58,10.17L20.7,7.05C21.1,6.65 21.1,6 20.71,5.63Z";var M5="M2 4V7H7V19H10V7H15V4H2M21 9H12V12H15V19H18V12H21V9Z";var r5="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,14.4 19,16.5 17.3,18C15.9,16.7 14,16 12,16C10,16 8.2,16.7 6.7,18C5,16.5 4,14.4 4,12A8,8 0 0,1 12,4M14,5.89C13.62,5.9 13.26,6.15 13.1,6.54L11.81,9.77L11.71,10C11,10.13 10.41,10.6 10.14,11.26C9.73,12.29 10.23,13.45 11.26,13.86C12.29,14.27 13.45,13.77 13.86,12.74C14.12,12.08 14,11.32 13.57,10.76L13.67,10.5L14.96,7.29L14.97,7.26C15.17,6.75 14.92,6.17 14.41,5.96C14.28,5.91 14.15,5.89 14,5.89M10,6A1,1 0 0,0 9,7A1,1 0 0,0 10,8A1,1 0 0,0 11,7A1,1 0 0,0 10,6M7,9A1,1 0 0,0 6,10A1,1 0 0,0 7,11A1,1 0 0,0 8,10A1,1 0 0,0 7,9M17,9A1,1 0 0,0 16,10A1,1 0 0,0 17,11A1,1 0 0,0 18,10A1,1 0 0,0 17,9Z";var t5="M10,9A1,1 0 0,1 11,8A1,1 0 0,1 12,9V13.47L13.21,13.6L18.15,15.79C18.68,16.03 19,16.56 19,17.14V21.5C18.97,22.32 18.32,22.97 17.5,23H11C10.62,23 10.26,22.85 10,22.57L5.1,18.37L5.84,17.6C6.03,17.39 6.3,17.28 6.58,17.28H6.8L10,19V9M11,5A4,4 0 0,1 15,9C15,10.5 14.2,11.77 13,12.46V11.24C13.61,10.69 14,9.89 14,9A3,3 0 0,0 11,6A3,3 0 0,0 8,9C8,9.89 8.39,10.69 9,11.24V12.46C7.8,11.77 7,10.5 7,9A4,4 0 0,1 11,5Z";var i5="M12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5M12,2A7,7 0 0,1 19,9C19,14.25 12,22 12,22C12,22 5,14.25 5,9A7,7 0 0,1 12,2M12,4A5,5 0 0,0 7,9C7,10 7,12 12,18.71C17,12 17,10 17,9A5,5 0 0,0 12,4Z";var o5="M20,2A2,2 0 0,1 22,4V16A2,2 0 0,1 20,18H6L2,22V4C2,2.89 2.9,2 4,2H20M4,4V17.17L5.17,16H20V4H4M6,7H18V9H6V7M6,11H15V13H6V11Z";var a5="M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z";var A5="M11,13.5V21.5H3V13.5H11M9,15.5H5V19.5H9V15.5M12,2L17.5,11H6.5L12,2M12,5.86L10.08,9H13.92L12,5.86M17.5,13C20,13 22,15 22,17.5C22,20 20,22 17.5,22C15,22 13,20 13,17.5C13,15 15,13 17.5,13M17.5,15A2.5,2.5 0 0,0 15,17.5A2.5,2.5 0 0,0 17.5,20A2.5,2.5 0 0,0 20,17.5A2.5,2.5 0 0,0 17.5,15Z";var n5="M22.56 11.39C22.36 10.59 21.82 9.85 21.05 9.44L20.63 7.74C21.11 7.58 21.57 7.41 22 7.23V5C20 6.07 16.53 7.03 12 7.03S4 6.07 2 5V7.23C2.43 7.41 2.89 7.58 3.37 7.74L2.95 9.44C2.18 9.85 1.64 10.59 1.44 11.39C.905 13.57 .385 17.31 2.92 17.93C4 18.2 6 17.89 7.27 12.82C7.46 12 7.33 11.12 6.84 10.39L7.26 8.67C8.14 8.81 9.05 8.9 10 8.96V10.74C9.35 11.33 9 12.17 9 13C9 15.24 9.39 19 12 19C13.12 19 15 18.22 15 13C15 12.17 14.65 11.33 14 10.74V8.96C14.95 8.9 15.86 8.81 16.74 8.67L17.16 10.39C16.67 11.12 16.54 12 16.73 12.82C18 17.89 20 18.2 21.08 17.93C23.61 17.31 23.09 13.57 22.56 11.39M5.81 12.47C5.81 12.47 4.74 16.84 3.28 16.5C1.82 16.12 2.9 11.75 2.9 11.75S3.26 10.29 4.71 10.65 5.81 12.47 5.81 12.47M12 17.5C10.5 17.5 10.5 13 10.5 13S10.5 11.5 12 11.5 13.5 13 13.5 13 13.5 17.5 12 17.5M20.72 16.5C19.27 16.84 18.19 12.47 18.19 12.47S17.83 11 19.29 10.65 21.1 11.75 21.1 11.75 22.18 16.12 20.72 16.5Z";var d5="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";var p5="M12.74,5.47C15.1,6.5 16.35,9.03 15.92,11.46C17.19,12.56 18,14.19 18,16V16.17C18.31,16.06 18.65,16 19,16A3,3 0 0,1 22,19A3,3 0 0,1 19,22H6A4,4 0 0,1 2,18A4,4 0 0,1 6,14H6.27C5,12.45 4.6,10.24 5.5,8.26C6.72,5.5 9.97,4.24 12.74,5.47M11.93,7.3C10.16,6.5 8.09,7.31 7.31,9.07C6.85,10.09 6.93,11.22 7.41,12.13C8.5,10.83 10.16,10 12,10C12.7,10 13.38,10.12 14,10.34C13.94,9.06 13.18,7.86 11.93,7.3M13.55,3.64C13,3.4 12.45,3.23 11.88,3.12L14.37,1.82L15.27,4.71C14.76,4.29 14.19,3.93 13.55,3.64M6.09,4.44C5.6,4.79 5.17,5.19 4.8,5.63L4.91,2.82L7.87,3.5C7.25,3.71 6.65,4.03 6.09,4.44M18,9.71C17.91,9.12 17.78,8.55 17.59,8L19.97,9.5L17.92,11.73C18.03,11.08 18.05,10.4 18,9.71M3.04,11.3C3.11,11.9 3.24,12.47 3.43,13L1.06,11.5L3.1,9.28C3,9.93 2.97,10.61 3.04,11.3M19,18H16V16A4,4 0 0,0 12,12A4,4 0 0,0 8,16H6A2,2 0 0,0 4,18A2,2 0 0,0 6,20H19A1,1 0 0,0 20,19A1,1 0 0,0 19,18Z";var m5="M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z";var l5="M3.55 19.09L4.96 20.5L6.76 18.71L5.34 17.29M12 6C8.69 6 6 8.69 6 12S8.69 18 12 18 18 15.31 18 12C18 8.68 15.31 6 12 6M20 13H23V11H20M17.24 18.71L19.04 20.5L20.45 19.09L18.66 17.29M20.45 5L19.04 3.6L17.24 5.39L18.66 6.81M13 1H11V4H13M6.76 5.39L4.96 3.6L3.55 5L5.34 6.81L6.76 5.39M1 13H4V11H1M13 20H11V23H13";var l2=["km/h","mph","m/s","kn","ft/s"];function s5(C){let L=typeof C=="string"?C.trim().toLowerCase().replace("\xB0",""):"";return L==="c"||L==="celsius"?"C":L==="f"||L==="fahrenheit"?"F":L==="both"?"both":void 0}function v5(C){let L=typeof C=="string"?C.trim().toLowerCase():"",H=L==="kph"||L==="kmh"?"km/h":L==="kt"||L==="knots"?"kn":L==="ms"?"m/s":L;return l2.includes(H)?H:void 0}var u5="animated-weather-card:editor-all";function m1(){try{return localStorage.getItem(u5)==="1"}catch{return!1}}function l1(C){try{localStorage.setItem(u5,C?"1":"0")}catch{}}var z=C=>typeof requestAnimationFrame=="function"?requestAnimationFrame(C):setTimeout(C,16);function k1(C,L,H=!1){C.hasAttribute("data-open")!==L&&(C.toggleAttribute("data-open",L),L?H?C.setAttribute("data-settled",""):setTimeout(()=>{C.hasAttribute("data-open")&&C.setAttribute("data-settled","")},300):C.removeAttribute("data-settled"))}var Z5='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z"/></svg>',b1='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/></svg>',Y5={start:A5,weather:p5,look:a5,nightstand:H5,clock:V5,note:o5,readings:r5,motion:m5,colors:e5,planes:C5,seasons:n5,interactions:t5,shows:L5,place:i5,sun:l5,text:M5,units:d5},s2=C=>`<svg class="sec-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${Y5[C]}"/></svg>`,o=(C,L)=>`<div class="rv" data-row="${C}"><div class="rv-in"><div class="row">${L}</div></div></div>`,s=(C,L,H,V="")=>`<label class="sw"><span class="sw-t"><span class="sw-l">${L}</span>${V?`<span class="sw-h">${V}</span>`:""}</span><ha-switch id="${C}"${H?" checked":""}></ha-switch></label>`,w=(C,L,H,V="")=>`<ha-entity-picker id="${C}" label="${c(L)}" value="${c(String(H??""))}"${V?` helper="${c(V)}"`:""} allow-custom-entity></ha-entity-picker>`,y=(C,L,H="")=>`<ha-select id="${C}" label="${c(L)}"></ha-select>${H?`<p class="help">${H}</p>`:""}`,x5=[{value:"auto",label:"Same as Home Assistant"},{value:"C",label:"Celsius (\xB0C)"},{value:"F",label:"Fahrenheit (\xB0F)"}],X5={"km/h":"Kilometers per hour (km/h)",mph:"Miles per hour (mph)","m/s":"Meters per second (m/s)",kn:"Knots (kn)","ft/s":"Feet per second (ft/s)"},J5=[{value:"auto",label:"Same as Home Assistant"},...l2.map(C=>({value:C,label:X5[C]}))],$1=C=>o("temperature_unit",y("temperature_unit","Temperature unit",`Every temperature on this card, whatever unit Home Assistant uses${C?". Both keeps Home Assistant's and shows the other unit's temperature before the condition":""}`))+o("wind_speed_unit",y("wind_speed_unit","Wind speed unit","The wind and its gusts on this card"));function Q1(C,L,H,V){let M=s5(L.temperature_unit);I(C,"temperature_unit",H?[...x5,{value:"both",label:"Both (\xB0C and \xB0F)"}]:x5,M&&(H||M!=="both")?M:"auto",e=>V({temperature_unit:e==="auto"?void 0:e})),I(C,"wind_speed_unit",J5,v5(L.wind_speed_unit)??"auto",e=>V({wind_speed_unit:e==="auto"?void 0:e}))}var C3={xsmall:"Extra small",small:"Small",medium:"Default",large:"Large",xlarge:"Extra large"},H3=C=>[...Object.keys(P1).map(L=>({value:L,label:L==="medium"?"Default (the card's own size)":`${C3[L]} (${Math.round(S1(L,C)*100)}% of the default)`})),{value:"custom",label:"Custom size in px"}],Q=(C,L,H,V="")=>o(C,y(C,L,V))+o(`${C}_custom`,g({id:`${C}_custom`,label:`${L} size (px)`,type:"number",min:K[0],max:K[1],step:1,value:j(H)?String(c1(H)):"",hint:`The exact size, ${K[0]} to ${K[1]} px. The card shows it as it is, and doesn't shrink it to fit`}));function q1(C,L,H,V,M,e){let i=C.querySelector(`#${L}_custom`),t=c1(H)??Math.round(V*S1(H,M));I(C,L,H3(M),O2(H),A=>{if(A==="custom"){i&&(i.value=String(t)),e(t);return}t=Math.round(V*S1(A,M)),e(A==="medium"?void 0:A)}),i?.addEventListener("change",()=>{let A=c1(i.value);A!==null&&(t=Math.round(A),String(t)!==i.value&&(i.value=String(t)),e(t))})}var s1=C=>`<p class="why">${b1}<span>${C}</span></p>`,q=(C,L,H,V,M)=>`<fieldset class="seg" id="${C}"><legend class="seg-l">${L}</legend><div class="seg-track">${H.map(([e,i])=>`<label><input type="radio" name="awc-${C}-${M}" value="${e}"${e===V?" checked":""}><span>${i}</span></label>`).join("")}</div><p class="help" data-help="${C}"></p></fieldset>`,k=(C,L,H)=>{let[V,M]=typeof L=="string"?[void 0,L]:L;return`<section class="rv grp" data-sec="${C}"><div class="rv-in"><div class="grp-b">${M?`<h3 class="grp-h">${V?s2(V):""}<span>${M}</span></h3>`:""}${H}</div></div></section>`},v1=C=>`<div class="top">
          ${s("all_settings","Show all settings",C,"Settings you've changed always show")}
          <span class="vh" aria-live="polite" data-live></span>
        </div>`,x1=(C,L)=>C?`All settings shown.${L?" More sections at the end.":""}`:"Showing the basics, and the settings you've changed.";function u1(C,L,H,V,M,e){for(let A of Object.keys(L.rows))Q2(A,H,L)&&M.add(A);C.querySelectorAll("[data-row]").forEach(A=>k1(A,A2(A.dataset.row,H,V,M,L),e));let i=!1;for(let[A,l]of Object.entries(L.sections)){let v=q2(l,H,V,M,L),r=C.querySelector(`[data-sec="${A}"]`);r&&k1(r,v,e),v&&L.drawers.includes(A)&&(i=!0)}let t=C.querySelector("#all_settings");return t&&t.checked!==V.all&&(t.checked=V.all),i}function I(C,L,H,V,M){let e=C.querySelector(`#${L}`);if(!e)return;let i=()=>{e.options=H,e.value=V};customElements.get("ha-select")?i():customElements.whenDefined("ha-select").then(i),e.addEventListener("selected",(t=>{let A=t.detail?.value;!A||A===V||(V=A,e.value=A,M(A))})),e.addEventListener("closed",t=>t.stopPropagation())}function Z1(C,L,H){C.querySelectorAll(`[id="${L}"] input[type="radio"]`).forEach(V=>V.addEventListener("change",()=>{V.checked&&H(V.value)}))}function c5(C){return(Array.isArray(C)?C:typeof C=="string"?[C]:[]).map(String).filter(Boolean)}var Z2=[{value:"temp",label:"Temperature"},{value:"feels",label:"Feels like"},{value:"chance",label:"Chance of rain"},{value:"amount",label:"Rain amount"},{value:"uv",label:"UV index"},{value:"wind",label:"Wind"},{value:"gust",label:"Wind gusts"},{value:"humidity",label:"Humidity"},{value:"dew",label:"Dew point"},{value:"cloud",label:"Cloud cover"},{value:"pressure",label:"Pressure"}],c2=[{value:"line",label:"Line"},{value:"area",label:"Line with a soft fill"},{value:"bars",label:"Bars"},{value:"none",label:"No graph, the values alone"}],v2=[["windSpeed","Wind's effect",'<input type="range" id="windSpeed" min="0.5" max="5" step="0.1"'],["rainCount","Rain",'<input type="range" id="rainCount" min="0.5" max="3" step="0.1"'],["snowCount","Snow",'<input type="range" id="snowCount" min="0.5" max="3" step="0.1"'],["leafCount","Leaves on windy days",'<input type="range" id="leafCount" min="0.5" max="3" step="0.1"'],["cloudCount","Clouds, and stars at night",'<input type="range" id="cloudCount" min="1" max="6" step="1"'],["cloudBaseSize","Cloud size",'<input type="range" id="cloudBaseSize" min="0.5" max="2" step="0.1"'],["splashBounce","Splash height",'<input type="range" id="splashBounce" min="40" max="120" step="5"']],x2=[["sunny_bg","Sunny sky"],["cloudy_bg","Cloudy sky"],["rainy_bg","Rainy sky"],["stormy_bg","Stormy sky"],["snowy_bg","Snowy sky"],["windy_bg","Windy sky"],["fog_color","Fog"]],u2=[["temperature_color","Temperature"],["text_color","Text"],["sun_color","Sun"],["rain_color","Rain"],["snow_color","Snow"]],V3=0,D=class D extends HTMLElement{constructor(){super(...arguments);this._initialized=!1;this.uid=++V3;this.all=m1();this.pinned=new Set;this.openDrawers=new Set;this.readingOpen=-1;this.placeOn=!1;this.placeKept={};this.noDefaultAi=!1;this.refill={}}setConfig(H){let V=!this._config||Object.keys(H).length!==Object.keys(this._config).length||JSON.stringify(Object.keys(H).sort())!==JSON.stringify(Object.keys(this._config).sort());this._config={...H},this.isConnected&&V?this.render():this.isConnected&&this._initialized&&this.sync()}async connectedCallback(){this._config=this._config||{},await this.ensureEntityPickerLoaded(),this.render(),this._initialized=!0,this._hass&&this.updateEntityPickers()}disconnectedCallback(){this._cleanupSuppressHandler(),this.pinned.clear(),this.innerHTML=""}_cleanupSuppressHandler(){this._suppressHandler&&(window.removeEventListener("unhandledrejection",this._suppressHandler),this._suppressHandler=void 0),this._suppressTimeout&&(clearTimeout(this._suppressTimeout),this._suppressTimeout=void 0)}async ensureEntityPickerLoaded(){if(!customElements.get("ha-entity-picker"))try{let V=await(await window.loadCardHelpers()).createCardElement({type:"entities",entities:[]});this._cleanupSuppressHandler(),this._suppressHandler=M=>{(M.reason?.message?.includes("localize")||M.reason?.message?.includes("hass"))&&M.preventDefault()},window.addEventListener("unhandledrejection",this._suppressHandler);try{await V.constructor.getConfigElement?.()}finally{this._suppressTimeout=setTimeout(()=>this._cleanupSuppressHandler(),2e3)}}catch{}}ctx(){return{all:this.all,place:this.placeOn,note:this.noteSource(),noDefaultAi:this.noDefaultAi}}noteSource(){let H=this._config??{};return H.note_entity||this.noteChoice==="entity"?"entity":H.show_note?"ai":"off"}render(){let H=this._config??(this._config={}),V=this.uid,M=["latitude","longitude","time_zone"].some(p=>H[p]!==void 0&&H[p]!=="");this.placeOn=this.placeOn||M;let e=Object.fromEntries(Object.entries(H.engine_settings||{}).filter(([,p])=>typeof p=="number"&&isFinite(p))),i=H.custom_colors||{},t=H.layout==="nightstand"?"nightstand":H.compact?"compact":"default",A=(p,h,x,_)=>q(p,h,x,_,V),l=([p,h],x)=>`<div class="swc"><span class="chip${x?` ink ink-${p.replace("_color","")}`:""}"><input type="color" id="${p}" value="${c(i[p]||D.DEFAULT_COLORS[p])}"></span><label for="${p}">${h}</label><button type="button" class="tb color-reset" data-target="${p}" aria-label="Reset ${h}"${i[p]?"":" data-off"}>Reset</button></div>`,v={readings:"readings",text:"text",sky:"motion",colors:"colors",planes:"planes",seasons:"seasons",interactions:"interactions"},r=(p,h,x,_)=>`<section class="rv drw" data-sec="${p}" style="--i:${_}"><div class="rv-in"><div class="drw-b"><h3 class="drw-h"><button type="button" class="drw-btn" data-drawer="${p}" aria-expanded="false" aria-controls="awc-${p}-${V}">${s2(v[p])}<span class="drw-tx"><span class="drw-t">${h}</span><span class="drw-s" data-summary="${p}"></span></span>${Z5}</button></h3><div class="rv drw-c" id="awc-${p}-${V}" role="region" aria-label="${h}"><div class="rv-in"><div class="drw-in">${x}</div></div></div></div></div></section>`,a=p2(H),n=`<fieldset class="pre" id="preset"><legend class="vh">Start from a preset</legend><div class="pre-grid">${U1.map(p=>`<label class="pre-t"><input type="radio" name="awc-preset-${V}" value="${p.id}"${p.id===a?" checked":""}><span class="pre-c">${J2[p.id]}<span class="pre-n">${p.label}</span></span></label>`).join("")}</div><p class="help" data-help="preset"></p><p class="why" data-wall hidden>${b1}<span>The wall needs the card at least ${n2.width} \xD7 ${n2.height} px: give its section Double width (the section's settings, Width), or put it in a panel view. Smaller, it's the forecast with the time and date.</span></p></fieldset>`;this.innerHTML=`
      <div class="card-config" data-instant>
        ${v1(this.all)}

        ${k("start",["start","Start from"],o("preset",n))}

        ${k("weather",["weather","Weather"],[o("entity",`${w("entity","Weather entity",H.entity)}<p class="status" role="status" data-status="entity" hidden>${b1}<span>Pick a weather entity to start.</span></p>`),o("name",g({id:"name",label:"Place name",placeholder:"Weather",value:H.name,hint:"Shown above the temperature"})),o("show_location",s("show_location","Show the place name",H.show_location!==!1)),o("outdoor_sensor_entity",w("outdoor_sensor_entity","Temperature from",H.outdoor_sensor_entity,"A sensor of yours, shown instead of the weather entity's")),o("feels_like_entity",w("feels_like_entity","Feels like from",H.feels_like_entity,"Without one, the weather entity's own, when it reports one")),o("another_place",s("another_place","Weather for another place",this.placeOn,"Its sun, and its times in its time zone")),o("place_fields",r1(H))].join(""))}

        ${k("look",["look","Layout and colors"],[o("layout",A("layout","Layout",[["default","Regular"],["compact","Compact"],["nightstand","Nightstand"]],t)),o("background_only",s("background_only","Background only",!!H.background_only,"Sky and weather animations only, with no text, readings or tap action. Overrides Compact and Nightstand")),o("color_palette",A("color_palette","Colors",[["default","Sky"],["theme","Theme"]],H.color_palette==="theme"?"theme":"default")),o("temperature_decimals",s("temperature_decimals","One decimal",Number(H.temperature_decimals)===1,"21.5\xB0 rather than 22\xB0"))].join(""))}

        ${k("units",["units","Units"],$1(!0))}

        ${k("nightstand",["nightstand","Nightstand"],[o("why_nightstand_only",s1("These apply with the Nightstand layout.")),o("alarm_entity",w("alarm_entity","Next alarm",H.alarm_entity,"Optional. Your phone's next alarm sensor, or a date and time helper")),o("wake_time",g({id:"wake_time",label:"Wake time",placeholder:"07:00",value:H.wake_time,hint:"When you get up without an alarm"})),o("night",y("night","Night mode","Automatic: when the room goes dark, or from bed time without a light sensor")),o("night_sensor",w("night_sensor","Light sensor",H.night_sensor,"An illuminance sensor near the screen")),o("night_lux",g({id:"night_lux",label:"Dark below (lx)",type:"number",min:.1,step:"any",placeholder:"5",value:H.night_lux!==void 0?String(H.night_lux):"",hint:"Raise it if the screen or a street light keeps the room brighter"})),o("bed_time",g({id:"bed_time",label:"Bed time",placeholder:"22:30",value:H.bed_time,hint:"By default, 8 h 30 min before the alarm or wake time"})),o("night_red",s("night_red","Red at night",H.night_red!==!1,"Red on black, like a bedside clock"))].join(""))}

        ${k("forecast",["clock","Forecast and clock"],[o("why_forecast_nightstand",s1("The nightstand shows the time, the date and what's coming on its own.")),o("show_forecast",s("show_forecast","Forecast",!!H.show_forecast,"Today's high and low, the hours ahead, and the week on a tap")),o("forecast_days",y("forecast_days","Days under the hours")),o("forecast_metric",y("forecast_metric","Hours open on","The value the hours start on: the temperature, the rain, the wind and the rest")),o("show_chips",s("show_chips","Buttons under the hours",H.show_chips!==!1,"One for each value, to change what the hours show. Off, they stay on what Hours open on says")),o("forecast_graph",y("forecast_graph","Graph")),o("time_date",y("time_date","Time and date","Before the place name, in your profile's 12- or 24-hour format")),o("hero",A("hero","Big number",[["temperature","Temperature"],["clock","Time"]],H.hero==="clock"?"clock":"temperature"))].join(""))}

        ${k("note",["note","Weather note"],[o("note",`${y("note_source","Note")}<p class="help" data-help="note"></p><p class="status" role="status" id="note_status" hidden></p>`),o("why_note_compact",s1("The compact card has no room for the note.")),o("why_note_nightstand",s1("The nightstand doesn't show the note.")),o("note_tone",y("note_tone","Voice","Serious weather always gets plain advice")),o("note_ai_task_entity",w("note_ai_task_entity","AI Task",H.note_ai_task_entity,"Leave empty for your default AI Task")),o("note_calendar",w("note_calendar","Calendar",c5(H.note_calendar)[0],"For what to wear when you're out. Only the times reach your AI")),o("note_entity",w("note_entity","Note entity",H.note_entity,"A text helper or a sensor: its state is the short note")),o("note_attribute",g({id:"note_attribute",label:"Longer version",placeholder:"note",value:H.note_attribute,hint:"The attribute shown where there's room for two lines"})),o("note_max_age",g({id:"note_max_age",label:"Hide after (minutes)",type:"number",min:0,placeholder:"180",value:H.note_max_age!==void 0?String(H.note_max_age):"",hint:"Counted from when the note was written. 0 keeps it up"}))].join(""))}

        <div class="rv drws" data-drawers><div class="rv-in"><div class="drws-b">
          ${r("readings","Readings",[o("show_attributes",s("show_attributes","Show the readings",H.show_attributes!==!1)),o("readings",`<div class="readings-table"></div>
              <div data-levels-for="uv">${g({id:"uv_levels",label:"UV levels",placeholder:"3, 6, 8, 11",value:Array.isArray(H.uv_levels)?H.uv_levels.join(", "):H.uv_levels,hint:"Where moderate, high, very high and extreme start. The WHO's by default"})}</div>
              <div data-levels-for="aqi">${g({id:"aqi_levels",label:"Air quality levels",placeholder:"51, 101, 151, 201, 301",value:Array.isArray(H.aqi_levels)?H.aqi_levels.join(", "):H.aqi_levels,hint:"Where each US EPA level starts, unless your sensor uses another scale"})}</div>`),o("reading_style",y("reading_style","Each reading shows")),o("indoor_temperature_entity",w("indoor_temperature_entity","Indoor temperature",H.indoor_temperature_entity,"A line under the condition")),o("indoor_humidity_entity",w("indoor_humidity_entity","Indoor humidity",H.indoor_humidity_entity)),o("indoor_line",y("indoor_line","Indoor line starts with"))].join(""),0)}
          ${r("text","Text size",[`<p class="help">Small, Large and the rest are relative to the size the card gives each text, which changes with the card's width and with what fits. Custom is an exact size in px.</p>`,Q("temperature_size","Temperature",H.temperature_size),Q("clock_size","Time and date",H.clock_size),Q("condition_size","Condition",H.condition_size),Q("readings_size","Readings",H.readings_size),Q("forecast_size","Forecast",H.forecast_size,"The hours, their figures and the days")].join(""),0)}
          ${r("sky","Sky and motion",[o("animate",s("animate","Animate the weather",H.animate!==!1,"Off, a still sky in the weather's colors")),o("spill_particles",s("spill_particles","Let weather spill out",H.spill_particles!==!1,"Rain, snow and leaves fall past the card's edges")),o("use_webgl",s("use_webgl","WebGL (experimental)",H.use_webgl===!0,"Draw supported effects with WebGL when hardware acceleration is available")),o("lightning",s("lightning_shake","Shake on lightning",!H.disable_lightning_shake,"A small jolt when lightning strikes")),o("auto_pause",s("auto_pause","Pause in the background",!!H.auto_pause,"Also while this window isn't in front. The card always pauses off screen")),o("max_fps",g({id:"max_fps",label:"Frame rate cap (10\u201360 fps)",type:"number",min:10,max:60,placeholder:"Uncapped",value:H.max_fps!==void 0?String(H.max_fps):"",hint:"Cap GSAP and WebGL animations to save CPU on low-powered panels. The lowest cap on a dashboard applies to every card on it"})),o("sky_follows",A("sky_follows","Sky follows",[["sun","The sun"],["hours","Set hours"]],H.enable_day_night_cycle?"hours":"sun")),o("day_hours",`<div class="pair">${g({id:"sunrise_hour",label:"Day begins at",type:"number",min:0,max:23,placeholder:"6",value:H.sunrise_hour!==void 0?String(H.sunrise_hour):""})}${g({id:"sunset_hour",label:"Night begins at",type:"number",min:0,max:23,placeholder:"20",value:H.sunset_hour!==void 0?String(H.sunset_hour):""})}</div>`),o("sun_entity",w("sun_entity","Sun",H.sun_entity,"Sets the sky's time of day and the sunset reading. Usually sun.sun")),o("moon_entity",w("moon_entity","Moon phase",H.moon_entity,"The Moon integration's sensor. Else, worked out from the date")),o("engine_mode",s("engine_auto","Amounts follow the weather",X(H)==="auto","How hard it rains or snows, the cloud cover, how far you can see, and the wind and its gusts. Off, you set the amounts")),o("amounts",`<p class="sub-h">Amounts</p><div class="amt">${v2.map(([p,h,x])=>{let _=e[p]??E[p];return`<div class="amt-o"><label for="${p}">${h}</label><output for="${p}" data-out="${p}">${D.formatEngineValue(p,_)}</output>${x} value="${c(_)}" /></div>`}).join("")}</div><button type="button" class="tb reset-engine-btn" data-off>Reset amounts</button>`)].join(""),1)}
          ${r("colors","Custom colors",[o("sky_colors",`<p class="sub-h">Skies</p><p class="help">Each color replaces that condition's whole sky</p><div class="color-grid" id="color-grid">${x2.map(p=>l(p,!1)).join("")}</div>`),o("why_sky_colors_theme",s1("Sky colors apply with Colors set to Sky.")),o("ink_colors",`<p class="sub-h">Text and weather</p><div class="color-grid" id="ink-grid">${u2.map(p=>l(p,!0)).join("")}</div><button type="button" class="tb reset-colors-btn" id="reset-colors-btn" data-off>Reset all colors</button>`)].join(""),2)}
          ${r("planes","Planes",[o("flights_entity",w("flights_entity","Flights sensor",H.flights_entity,"Flightradar24's Current in area sensor. Each new flight crosses the card once")),o("plane_tags",y("plane_tags","Plane tags","Tags show only in open sky, never over the temperature")),o("plane_speed",y("plane_speed","Speed")),o("planes_on_load",s("planes_on_load","Fly the planes already up",!!H.planes_on_load,"When the dashboard opens, not only new arrivals"))].join(""),3)}
          ${r("seasons","Seasons",[o("seasonal",y("seasonal","Seasonal effects","Off unless you turn them on. Follow the calendar shows each season on its own days, where the card is: Christmas, Halloween, the new year, the meteor showers, your country's day, Lunar New Year and Diwali, and midsummer's fireflies")),o("seasonal_lights",y("seasonal_lights","Fairy lights","A string along the card's top edge, lit from dusk to dawn: warm white at Christmas, orange at Halloween")),o("seasonal_snow",s("seasonal_snow","Settled snow",H.seasonal_snow!==!1,"At Christmas, while it really snows, snow gathers along the card's foot, and melts after")),o("seasonal_flyovers",s("seasonal_flyovers","Fly-overs",H.seasonal_flyovers!==!1,"The sleigh at Christmas, a witch and bats at Halloween, and fireflies on a warm evening in midsummer's month")),o("seasonal_sky",s("seasonal_sky","Stars, fireworks and lanterns",H.seasonal_sky!==!1,"Christmas Eve's star, the meteor showers' shooting stars, fireworks on New Year's Eve and on your country's day, and sky lanterns on Lunar New Year and Diwali")),o("country",g({id:"country",label:"Country",value:H.country,hint:"This card is set to another place: its two-letter country code, such as FR, for the fireworks on its national day"})),o("aurora_entity",w("aurora_entity","Aurora",H.aurora_entity,"The Aurora integration's sensor. A clear night shows the aurora while it's on, or as strong as its percentage, with or without the seasons"))].join(""),4)}
          ${r("interactions","Interactions",o("actions",'<div id="actions-editor"></div>'),5)}
        </div></div></div>

        ${k("dev","",o("dev_mode",s("dev_mode","Simulated weather",!!H.dev_mode,"The dev card's weather, with no weather entity needed")))}
      </div>
      <style>${L1()}${i1}</style>
    `,this.attachEventListeners(),this.sync();for(let p of this.openDrawers)this.applyDrawer(p);this.syncColorInputs();let u=this.querySelector(".card-config");z(()=>z(()=>u?.removeAttribute("data-instant"))),setTimeout(()=>this.updateEntityPickers(),0)}attachEventListeners(){this.updateEntityPickers();let H=(r,a,n)=>this.querySelector(r)?.addEventListener(a,u=>n(u.target,u)),V=(r,a)=>this.querySelectorAll(`[id="${r}"] input[type="radio"]`).forEach(n=>n.addEventListener("change",()=>{n.checked&&a(n.value)}));H("#all_settings","change",r=>{this.all=!!r.checked,l1(this.all),this.sync();let a=this.querySelector("[data-live]");a&&(a.textContent=x1(this.all,!0))}),V("preset",r=>this.pickPreset(r)),H("#entity","value-changed",r=>this._set({entity:r.value})),H("#name","input",r=>this._set({name:r.value})),H("#country","change",r=>this._set({country:r.value.trim().toUpperCase()||void 0})),H("#show_location","change",r=>this._set({show_location:r.checked?void 0:!1}));for(let r of["outdoor_sensor_entity","feels_like_entity","alarm_entity","night_sensor","note_ai_task_entity","indoor_temperature_entity","indoor_humidity_entity","sun_entity","moon_entity","flights_entity","aurora_entity"])H(`#${r}`,"value-changed",a=>{this._set({[r]:a.value||void 0}),r==="note_ai_task_entity"&&this.syncNoteStatus()});H("#another_place","change",r=>{if(this.placeOn=!!r.checked,this.placeOn){Object.keys(this.placeKept).length?this._set(this.placeKept):this.sync();return}let a=this._config??{};this.placeKept=Object.fromEntries(["latitude","longitude","time_zone"].filter(n=>a[n]!==void 0).map(n=>[n,a[n]])),this.pinned.delete("place_fields"),this._set({latitude:void 0,longitude:void 0,time_zone:void 0})}),t1(this,r=>this._set(r)),V("layout",r=>{this._set(r==="compact"?{compact:!0,layout:void 0}:r==="nightstand"?{layout:"nightstand",compact:void 0}:{compact:void 0,layout:void 0}),this.mountActions()}),H("#background_only","change",r=>this._set({background_only:r.checked||void 0})),V("color_palette",r=>{this._set({color_palette:r==="theme"?r:void 0}),this.syncColorInputs()}),H("#temperature_decimals","change",r=>this._set({temperature_decimals:r.checked?1:void 0}));for(let r of["wake_time","bed_time"])H(`#${r}`,"input",a=>{let n=(a.value||"").trim();this._set({[r]:/^\d{1,2}:\d{2}$/.test(n)?n:void 0})});this._bindSelect("night",[{value:"auto",label:"Automatic"},{value:"on",label:"Always"},{value:"off",label:"Never"}],this._config?.night===!0?"on":this._config?.night===!1?"off":String(this._config?.night||"auto"),r=>{this._set({night:r==="auto"?void 0:r})}),H("#night_lux","input",r=>{let a=Number((r.value||"").trim());this._set({night_lux:Number.isFinite(a)&&a>0&&a!==5?a:void 0})}),H("#night_red","change",r=>this._set({night_red:r.checked?void 0:!1})),H("#show_chips","change",r=>this._set({show_chips:r.checked?void 0:!1})),H("#show_forecast","change",r=>{this._set({show_forecast:r.checked||void 0}),this.mountActions()});let M=this._config?.show_days?String(this._config?.forecast_days??7):"none";this._bindSelect("forecast_days",[{value:"none",label:"None"},...Array.from({length:10},(r,a)=>({value:String(a+1),label:a?`${a+1} days`:"1 day"}))],M,r=>{this._set(r==="none"?{show_days:void 0}:{show_days:!0,forecast_days:r==="7"?void 0:Number(r)})}),this._bindSelect("forecast_metric",Z2,this._config?.forecast_metric||"temp",r=>this._set({forecast_metric:r==="temp"?void 0:r})),this._bindSelect("forecast_graph",c2,this._config?.forecast_graph||"line",r=>this._set({forecast_graph:r==="line"?void 0:r})),this._bindSelect("time_date",this.timeDateOptions(),this.timeDateValue(),r=>{this._config?.hero==="clock"?this._set({show_date:r==="date"||void 0}):this._set({show_clock:r==="time"||r==="both"||void 0,show_date:r==="date"||r==="both"||void 0})}),V("hero",r=>{this._set({hero:r==="clock"?r:void 0}),this.refill.time_date?.(this.timeDateOptions(),this.timeDateValue())}),this._bindSelect("note_source",[{value:"off",label:"Off"},{value:"ai",label:"Written by your AI"},{value:"entity",label:"From an entity"}],this.noteSource(),r=>{let a=this._config??{};a.note_entity&&(this.noteEntityKept=a.note_entity),this.noteChoice=r==="entity"?"entity":void 0,r==="off"?this._set({show_note:void 0,note_entity:void 0}):r==="ai"?this._set({show_note:!0,note_entity:void 0}):this.noteEntityKept?this._set({note_entity:this.noteEntityKept,show_note:void 0}):(this.sync(),this.querySelector("#note_entity")?.focus()),this.syncNoteStatus()}),H("#note_entity","value-changed",r=>{let a=r.value||void 0;this.noteChoice=a?void 0:"entity",this._set(a?{note_entity:a,show_note:void 0}:{note_entity:void 0}),this.syncNoteStatus()}),this._bindSelect("note_tone",[{value:"snarky",label:"Snarky"},{value:"calm",label:"Calm"},{value:"friendly",label:"Friendly"},{value:"dry",label:"Dry"}],this._config?.note_tone||"snarky",r=>this._set({note_tone:r==="snarky"?void 0:r})),H("#note_calendar","value-changed",r=>{let a=[r.value,...c5(this._config?.note_calendar).slice(1)].filter(Boolean);this._set({note_calendar:a.length>1?a:a[0]||void 0})}),H("#note_attribute","input",r=>this._set({note_attribute:r.value.trim()||void 0})),H("#note_max_age","change",r=>{let a=r.value.trim(),n=parseInt(a);a?n>=0&&this._set({note_max_age:n===180?void 0:n}):this._set({note_max_age:void 0})}),H("#show_attributes","change",r=>this._set({show_attributes:r.checked?void 0:!1}));let e=this.querySelector(".readings-table");this.readingsEditor=e?E2(e,()=>this._config??{},r=>this._set(r),{open:this.readingOpen,onOpen:r=>{this.readingOpen=r}}):void 0,this.readingsEditor?.hass(this._hass);let i=(r,a)=>H(`#${r}`,"change",n=>{let u=n.value.trim(),p=u.split(",").map(x=>parseFloat(x)),h=p.length===a&&p.every((x,_)=>isFinite(x)&&(_===0||x>p[_-1]));this._set({[r]:u?h?p:u:void 0})});i("uv_levels",4),i("aqi_levels",5);let t=this._config??{};this._bindSelect("reading_style",[{value:"both",label:"Icon and label"},{value:"label",label:"Label"},{value:"icon",label:"Icon"},{value:"value",label:"The value alone"}],t.show_attribute_labels===!1?t.show_attribute_icons===!1?"value":"icon":t.show_attribute_icons===!1?"label":"both",r=>{this._set({show_attribute_labels:r==="icon"||r==="value"?!1:void 0,show_attribute_icons:r==="label"||r==="value"?!1:void 0})}),this._bindSelect("indoor_line",[{value:"label",label:'The word "Indoors"'},{value:"icon",label:"A house icon"},{value:"both",label:"Icon and word"},{value:"hidden",label:"Hidden"}],t.show_indoor===!1?"hidden":t.indoor_style||"label",r=>{this._set(r==="hidden"?{show_indoor:!1}:{show_indoor:void 0,indoor_style:r==="label"?void 0:r})}),H("#animate","change",r=>this._set({animate:r.checked?void 0:!1})),H("#spill_particles","change",r=>this._set({spill_particles:r.checked?void 0:!1})),H("#use_webgl","change",r=>this._set({use_webgl:r.checked||void 0})),H("#lightning_shake","change",r=>this._set({disable_lightning_shake:r.checked?void 0:!0})),H("#engine_auto","change",r=>{let a=this._config??{};r.checked&&this.pinned.delete("amounts"),this._set({engine_mode:r.checked?F1(a)?"auto":void 0:"manual"})}),H("#auto_pause","change",r=>this._set({auto_pause:r.checked||void 0})),H("#max_fps","change",r=>{let a=r.value.trim();if(!a){this._set({max_fps:void 0});return}let n=Math.round(Number(a));Number.isFinite(n)&&n>=10&&n<=60?this._set({max_fps:n}):this._set({max_fps:void 0})}),V("sky_follows",r=>this._set({enable_day_night_cycle:r==="hours"||void 0}));for(let[r,a]of[["sunrise_hour",6],["sunset_hour",20]])H(`#${r}`,"change",n=>{let u=n.value.trim(),p=parseInt(u);u?p>=0&&p<=23&&this._set({[r]:p===a?void 0:p}):this._set({[r]:void 0})});for(let[r]of v2){let a=this.querySelector(`#${r}`);a&&(this.syncFill(a),a.addEventListener("input",()=>{let n=this.querySelector(`[data-out="${r}"]`);n&&(n.textContent=D.formatEngineValue(r,parseFloat(a.value))),this.syncFill(a)}),a.addEventListener("change",()=>this._updateEngineConfig(r,parseFloat(a.value))))}H(".reset-engine-btn","click",(r,a)=>{a.preventDefault(),this._resetEngineSettings()});for(let[r]of[...x2,...u2])H(`#${r}`,"input",a=>this.paintChip(a)),H(`#${r}`,"change",a=>this._updateColorConfig(r,a.value));this.querySelectorAll(".color-reset").forEach(r=>r.addEventListener("click",a=>{a.preventDefault(),this._resetColorConfig(r.dataset.target)})),H(".reset-colors-btn","click",(r,a)=>{a.preventDefault(),this._resetAllColors()});let A=this._config??{};this._bindSelect("plane_tags",[{value:"flight",label:"Flight number and aircraft"},{value:"route",label:"Route (Lisbon \u2192 Paris)"},{value:"both",label:"Route and flight number"},{value:"none",label:"None"}],A.show_flight_labels===!1?"none":A.flight_label||"flight",r=>{this._set(r==="none"?{show_flight_labels:!1}:{show_flight_labels:void 0,flight_label:r==="flight"?void 0:r})}),Q1(this,A,!0,r=>this._set(r));let l=A.hero==="clock";for(let r of J1){let a=r===(l?"clock_size":"temperature_size"),n=r==="clock_size"&&l?V1.temperature_size:r==="temperature_size"&&l?V1.condition_size:V1[r];q1(this,r,A[r],n,a,u=>this._set({[r]:u}))}let v=String(A.plane_speed??1);this._bindSelect("plane_speed",[{value:"1",label:"Usual"},{value:"0.5",label:"Half"},{value:"0.25",label:"A quarter"},...["1","0.5","0.25"].includes(v)?[]:[{value:v,label:`${v}\xD7 (set in YAML)`}]],v,r=>this._set({plane_speed:r==="1"?void 0:Number(r)})),H("#planes_on_load","change",r=>this._set({planes_on_load:r.checked||void 0})),this._bindSelect("seasonal",[{value:"off",label:"Off"},{value:"auto",label:"Follow the calendar"},{value:"christmas",label:"Christmas, whatever the date"},{value:"new_year",label:"New Year, whatever the date"},{value:"halloween",label:"Halloween, whatever the date"},{value:"meteors",label:"Meteor showers, whatever the date"},{value:"national_day",label:"National-day fireworks, whatever the date"},{value:"lanterns",label:"Sky lanterns, whatever the date"},{value:"fireflies",label:"Fireflies, whatever the date"}],A1(A.seasonal),r=>this._set({seasonal:r==="off"?void 0:r})),this._bindSelect("seasonal_lights",[{value:"warm",label:"Warm white"},{value:"multi",label:"Colors"},{value:"none",label:"None"}],A.seasonal_lights===!1?"none":A.seasonal_lights_style==="multi"?"multi":"warm",r=>{this._set(r==="none"?{seasonal_lights:!1}:{seasonal_lights:void 0,seasonal_lights_style:r==="multi"?"multi":void 0})});for(let r of["seasonal_snow","seasonal_flyovers","seasonal_sky"])H(`#${r}`,"change",a=>this._set({[r]:a.checked?void 0:!1}));this.mountActions(),H("#dev_mode","change",r=>this._set({dev_mode:r.checked||void 0})),this.querySelectorAll(".drw-btn").forEach(r=>r.addEventListener("click",()=>{let a=r.dataset.drawer;this.openDrawers.has(a)?this.openDrawers.delete(a):this.openDrawers.add(a),this.applyDrawer(a)})),this.syncNoteStatus()}applyDrawer(H){let V=this.openDrawers.has(H);this.querySelector(`[data-drawer="${H}"]`)?.setAttribute("aria-expanded",String(V));let M=this.querySelector(`[data-sec="${H}"] .drw-c`);M&&k1(M,V,!!this.querySelector(".card-config[data-instant]"))}timeDateOptions(){return this._config?.hero==="clock"?[{value:"off",label:"Off"},{value:"date",label:"Date"}]:[{value:"off",label:"Off"},{value:"time",label:"Time"},{value:"date",label:"Date"},{value:"both",label:"Time and date"}]}timeDateValue(){let H=this._config??{};return H.hero==="clock"?H.show_date?"date":"off":H.show_clock&&H.show_date?"both":H.show_clock?"time":H.show_date?"date":"off"}sync(){let H=this.querySelector(".card-config");if(!H)return;let V=this._config??{},M=this.ctx(),e=H.hasAttribute("data-instant");H.toggleAttribute("data-all",M.all);let i=u1(H,w1,V,M,this.pinned,e),t=this.querySelector("[data-drawers]");t&&k1(t,i,e);let A=(r,a)=>{let n=this.querySelector(r);n&&n.textContent!==a&&(n.textContent=a)},l=p2(V);this.querySelectorAll('#preset input[type="radio"]').forEach(r=>{r.checked=r.value===l}),A('[data-help="preset"]',l?d2(l).description:"Your own mix. Pick one to start again from it"),this.querySelector("[data-wall]")?.toggleAttribute("hidden",l!=="wall");let v=V.layout==="nightstand"?"nightstand":V.compact?"compact":"default";A('[data-help="layout"]',{default:"The sky, the temperature and your readings",compact:"One line, to sit under other cards",nightstand:"A bedside clock that goes dark at night"}[v]),A('[data-help="color_palette"]',V.color_palette==="theme"?"Your dashboard theme's colors, light or dark":"Colors from the weather and the time of day"),A('[data-help="hero"]',V.hero==="clock"?"The time leads, and the temperature starts the condition's line":"The temperature leads the card"),A('[data-help="sky_follows"]',V.enable_day_night_cycle?"Day and night change at the hours you set":"Dawn, day, dusk and night follow the sun"),A('[data-help="note"]',{off:"A line under the conditions: what's coming and what to wear",ai:"Your AI writes it from the forecast. The card grows a row to fit it",entity:"Text from a helper or a sensor of yours"}[M.note]);for(let r of a2)A(`[data-summary="${r}"]`,this.summary(r));this.querySelector('[data-status="entity"]')?.toggleAttribute("hidden",!!V.entity||!!V.dev_mode),this.querySelector(".reset-engine-btn")?.toggleAttribute("data-off",!Object.keys(E).some(r=>C1(V,`engine_settings.${r}`))),this.syncPlaceholder(),this.readingsEditor?.sync()}summary(H){let V=this._config??{};if(H==="readings"){let t=M1(V),A=t.filter(l=>l.view).length;return[V.show_attributes===!1?"Off":t.filter(l=>!l.view).map(f1).join(", ")||"None",A?`${A} in the forecast view`:"",V.indoor_temperature_entity||V.indoor_humidity_entity?"Indoors":""].filter(Boolean).join(" \xB7 ")}if(H==="sky"){if(V.animate===!1)return"Still";let t=Object.keys(E).filter(l=>C1(V,`engine_settings.${l}`)).length,A=X(V)==="auto"?"amounts follow the weather":t?`${t} ${t===1?"amount":"amounts"} changed`:"amounts set by hand";return["Moving",V.spill_particles===!1?"inside the card":"",V.enable_day_night_cycle?"set hours":"",A].filter(Boolean).join(" \xB7 ")}if(H==="colors"){let t=Object.values(V.custom_colors||{}).filter(Boolean).length;return t?`${t} ${t===1?"color":"colors"} set`:"None set"}if(H==="text"){let t={temperature_size:"temperature",clock_size:"time",condition_size:"condition",readings_size:"readings",forecast_size:"forecast"},A=J1.filter(l=>!B1(V[l])).map(l=>t[l]);return A.length?`Changed: ${A.join(", ")}`:"The card's own"}if(H==="planes")return V.flights_entity||"Needs a Flightradar24 sensor";if(H==="seasons")return{off:"Off",auto:"Following the calendar",christmas:"Christmas",new_year:"New Year",halloween:"Halloween",meteors:"Meteor showers",national_day:"National-day fireworks",lanterns:"Sky lanterns",fireflies:"Fireflies"}[A1(V.seasonal)];let M=V.tap_action?.action??z1(V),e={forecast:"A tap opens the forecast","more-info":"A tap opens the weather's details",none:"A tap does nothing",navigate:"A tap goes to a view",url:"A tap opens a link",toggle:"A tap toggles",assist:"A tap opens Assist"},i=["hold_action","double_tap_action"].filter(t=>{let A=V[t]?.action;return A&&A!=="none"}).length;return(e[M]??"A tap runs an action")+(i?" \xB7 more gestures set":"")}syncPlaceholder(){let H=this.querySelector("#name"),V=this._config?.entity,M=V?this._hass?.states?.[V]?.attributes?.friendly_name:void 0;!H||typeof M!="string"||!M||H.getAttribute("placeholder")===M||(H.setAttribute("placeholder",M),H.placeholder=M)}_bindSelect(H,V,M,e){let i=this.querySelector(`#${H}`);if(!i)return;let t={options:V,current:M},A=()=>{i.options=t.options,i.value=t.current};this.refill[H]=(l,v)=>{t={options:l,current:v},customElements.get("ha-select")&&A()},customElements.get("ha-select")?A():customElements.whenDefined("ha-select").then(A),i.addEventListener("selected",(l=>{let v=l.detail?.value;!v||v===i.value&&v===t.current||(i.value=v,t={...t,current:v},e(v))})),i.addEventListener("closed",l=>l.stopPropagation())}mountActions(){let H=this.querySelector("#actions-editor");if(!H)return;let V=o1(this._config,this._config?.entity),M=z1(this._config??{}),e=M==="more-info"?void 0:{action:M};$(H,this._hass,V.tap_action||!e?V:{...V,tap_action:e},i=>{let t={...i};e&&"tap_action"in i&&(t.tap_action=i.tap_action===void 0?{action:"more-info"}:i.tap_action.action===e.action?void 0:i.tap_action),this._set(t)},{forecast:"Forecast"})}syncNoteStatus(){this.updateNoteStatus()}async updateNoteStatus(){let H=this.querySelector("#note_status"),V=this._hass;if(!H)return;let M=this.noteSource()==="ai",e="",i=!1;M&&V&&(V.config?.components?.includes("ai_task")?this._config?.note_ai_task_entity||(this.noteDefault??(this.noteDefault=V.callWS({type:"ai_task/preferences/get"}).then(t=>t?.gen_data_entity_id??null).catch(()=>null)),await this.noteDefault||(e="You have no default AI Task. Pick one below, or set one in Settings \u2192 System \u2192 AI.",i=!0)):e="The note needs Home Assistant 2025.8 or later, with an AI integration that provides an AI Task, such as OpenAI or Anthropic."),H.dataset.text!==e&&(H.dataset.text=e,H.innerHTML=e?`${b1}<span></span>`:"",e&&(H.querySelector("span").textContent=e),H.hidden=!e),i!==this.noDefaultAi&&(this.noDefaultAi=i,this.sync())}_set(H){this._patchConfig(H),this.sync()}_patchConfig(H){this._config||(this._config={});let V=this._config;for(let[M,e]of Object.entries(H))e===""||e===null||e===void 0?delete V[M]:V[M]=e;this._fireConfigChanged()}pickPreset(H){let V=d2(H);if(V){for(let[M,e]of Object.entries(o2))e.keys.some(i=>G1.includes(i))&&this.pinned.delete(M);this._patchConfig({...Object.fromEntries(G1.map(M=>[M,void 0])),...V.options}),this.render(),this.querySelector(`#preset input[value="${H}"]`)?.focus()}}_updateConfig(H,V){this._set({[H]:V})}_updateEngineConfig(H,V){let e={...(this._config??(this._config={})).engine_settings||{}};V===E[H]?delete e[H]:e[H]=V,this._set({engine_settings:Object.keys(e).length?e:void 0,...this.staysManual(e)})}staysManual(H){let V=this._config??{};return V.engine_mode===void 0&&!F1({...V,engine_settings:H})?{engine_mode:"manual"}:{}}_resetEngineSettings(){for(let[H]of v2){let V=this.querySelector(`#${H}`),M=E[H];V&&(V.value=String(M),this.syncFill(V));let e=this.querySelector(`[data-out="${H}"]`);e&&(e.textContent=D.formatEngineValue(H,M))}this._set({engine_settings:void 0,...this.staysManual({})}),this.querySelector("#windSpeed")?.focus()}syncFill(H){let V=Number(H.min),M=Number(H.max),e=Number(H.value);H.style.setProperty("--fill",`${Math.max(0,Math.min(100,(e-V)/(M-V)*100))}%`)}static formatEngineValue(H,V){return H==="cloudCount"?String(Math.round(V)):H==="splashBounce"?`${Math.round(V)}%`:`${V.toFixed(1)}\xD7`}static hex(H){if(H){if(/^#[0-9a-f]{6}$/i.test(H))return H.toLowerCase();if(/^#[0-9a-f]{3}$/i.test(H))return`#${[...H.slice(1)].map(V=>V+V).join("")}`.toLowerCase();try{let V=document.createElement("canvas").getContext("2d");if(!V)return;V.fillStyle="#000",V.fillStyle=H;let M=String(V.fillStyle);if(/^#[0-9a-f]{6}$/i.test(M))return M;let e=M.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);return e?`#${e.slice(1,4).map(i=>Number(i).toString(16).padStart(2,"0")).join("")}`:void 0}catch{return}}}syncColorInputs(){let H=this._config?.custom_colors||{},V=this._config?.color_palette==="theme"?"var(--card-background-color, #fff)":D.DEFAULT_COLORS.sunny_bg;for(let[M]of[...x2,...u2]){let e=this.querySelector(`#${M}`);e&&(e.value=D.hex(H[M])??D.DEFAULT_COLORS[M],e.parentElement.style.setProperty("--sky",V),this.paintChip(e))}this._syncColorResets()}paintChip(H){let V=D.hex(H.value);V&&H.parentElement.style.setProperty("--c",V)}_updateColorConfig(H,V){let M={...this._config?.custom_colors||{},[H]:V};this._set({custom_colors:M}),this._syncColorResets()}_syncColorResets(){let H=this._config?.custom_colors||{};this.querySelectorAll(".color-reset").forEach(V=>{V.toggleAttribute("data-off",!H[V.dataset.target])}),this.querySelector("#reset-colors-btn")?.toggleAttribute("data-off",!Object.values(H).some(Boolean))}_resetColorConfig(H){let V={...this._config?.custom_colors||{}};delete V[H],this._set({custom_colors:Object.keys(V).length?V:void 0});let M=this.querySelector(`#${H}`);M&&(M.value=D.DEFAULT_COLORS[H]||M.value,this.paintChip(M),M.focus()),this._syncColorResets()}_resetAllColors(){this._set({custom_colors:void 0}),this.syncColorInputs()}_fireConfigChanged(){let H=new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0});this.dispatchEvent(H)}set hass(H){this._hass=H,this._initialized&&this.isConnected&&this.updateEntityPickers()}updateEntityPickers(){if(!this._hass||!this.isConnected||!this._initialized)return;this.syncNoteStatus(),this.syncPlaceholder(),a1(this.querySelector("#actions-editor"),this._hass),this.readingsEditor?.hass(this._hass),[{id:"#entity",domains:["weather"]},{id:"#outdoor_sensor_entity",domains:["sensor"]},{id:"#feels_like_entity",domains:["sensor"]},{id:"#indoor_temperature_entity",domains:["sensor"]},{id:"#indoor_humidity_entity",domains:["sensor"]},{id:"#sun_entity",domains:["sun"]},{id:"#moon_entity",domains:["sensor"]},{id:"#flights_entity",domains:["sensor"]},{id:"#aurora_entity",domains:["binary_sensor","sensor"]},{id:"#alarm_entity",domains:["sensor","input_datetime"]},{id:"#night_sensor",domains:["sensor"]},{id:"#note_entity",domains:["sensor","input_text"]},{id:"#note_ai_task_entity",domains:["ai_task"]},{id:"#note_calendar",domains:["calendar"]}].forEach(({id:V,domains:M})=>{let e=this.querySelector(V);e&&(e.hass=this._hass,e.includeDomains=M)})}};D.DEFAULT_COLORS={sunny_bg:Y("sunny","day").mid,rainy_bg:Y("rainy","day").mid,snowy_bg:Y("snowy","day").mid,stormy_bg:Y("stormy","day").mid,windy_bg:Y("windy","day").mid,cloudy_bg:Y("cloudy","day").mid,fog_color:"#e0e0e0",text_color:e1(G(V2)),temperature_color:e1(G(V2)),sun_color:"#ffd67a",rain_color:"#deeaff",snow_color:"#f7fbff"};var K1=D;var L3=0,j1=class extends HTMLElement{constructor(){super(...arguments);this._config={};this._initialized=!1;this.uid=++L3;this.all=m1();this.pinned=new Set;this.placeOn=!1;this.placeKept={}}setConfig(H){let V=JSON.stringify(H)===JSON.stringify(this._config);this._config={...H},this._initialized&&!V&&this._render()}set hass(H){this._hass=H,this._initialized&&this.isConnected&&(this._updatePickers(),a1(this.querySelector("#st-actions"),H))}async connectedCallback(){this._config=this._config||{},await this._ensureEntityPickerLoaded(),this._render(),this._initialized=!0,this._hass&&this._updatePickers()}disconnectedCallback(){this.pinned.clear(),this.innerHTML=""}async _ensureEntityPickerLoaded(){if(!customElements.get("ha-entity-picker"))try{let V=await(await window.loadCardHelpers()).createCardElement({type:"entities",entities:[]}),M=e=>{(e.reason?.message?.includes("localize")||e.reason?.message?.includes("hass"))&&e.preventDefault()};window.addEventListener("unhandledrejection",M);try{await V.constructor.getConfigElement?.()}catch{}setTimeout(()=>window.removeEventListener("unhandledrejection",M),2e3)}catch{}}ctx(){return{all:this.all,place:this.placeOn,note:"off",noDefaultAi:!1}}_render(){let H=this._config;this.placeOn=this.placeOn||["latitude","longitude","time_zone"].some(M=>H[M]!==void 0&&H[M]!==""),this.innerHTML=`
            <div class="card-config" data-instant>
              ${v1(this.all)}
              ${k("sun",["sun","Sun"],[o("sun_entity",w("sun-picker","Sun entity",H.sun_entity)),o("layout",q("layout","Layout",[["regular","Regular"],["compact","Compact"]],H.compact?"compact":"regular",this.uid)),o("color_palette",q("color_palette","Colors",[["default","Sky"],["theme","Theme"]],H.color_palette==="theme"?"theme":"default",this.uid))].join(""))}
              ${k("shows",["shows","What it shows"],[o("title",g({id:"title",label:"Title (optional)",value:H.title,hint:"Above the next sunrise or sunset"})),o("show_header",s("show_header","Next sunrise or sunset",H.show_header!==!1,"The headline time and the countdown to it")),o("show_details",s("show_details","Details",H.show_details!==!1,"First and last light, solar noon, daylight and the moon")),o("daylight_delta",y("daylight_delta","Compare with","How much earlier or later the sunrise or sunset is, and how much longer or shorter the day")),o("moon_entity",w("moon-picker","Moon phase",H.moon_entity,"The Moon integration's sensor")),o("direction",y("direction","Direction","From your location, the sun runs right to left south of the equator")),o("animate",s("animate","Animate the sun",H.animate!==!1,"Off, the sun's light rests and the path isn't drawn in"))].join(""))}
              ${k("sky",["place","Sky and place"],[o("weather_entity",w("weather-picker","Share the sky of",H.weather_entity,"Without one, the sky of the weather card on the same sun")),o("another_place",s("another_place","Another place",this.placeOn,"Its sun, from its coordinates, and its times in its time zone")),o("place_fields",r1(H))].join(""))}
              ${k("interactions",["interactions","Interactions"],o("actions",'<div id="st-actions"></div>'))}
              ${k("dev","",o("dev_mode",s("dev_mode","Simulated weather",!!H.dev_mode,"The dev card's sun and sky, with no sun entity needed")))}
            </div>
            <style>${L1()}${i1}</style>
        `,this._updatePickers(),this._attachListeners(),$(this.querySelector("#st-actions"),this._hass,o1(this._config,this._config.sun_entity),M=>this._update(M)),this.sync();let V=this.querySelector(".card-config");z(()=>z(()=>V?.removeAttribute("data-instant")))}_updatePickers(){let H=[{id:"#sun-picker",domains:["sun"]},{id:"#moon-picker",domains:["sensor"]},{id:"#weather-picker",domains:["weather"]}];for(let V of H){let M=this.querySelector(V.id);M&&(this._hass&&(M.hass=this._hass),M.includeDomains=V.domains)}}_attachListeners(){this.querySelector("#all_settings")?.addEventListener("change",V=>{this.all=!!V.target.checked,l1(this.all),this.sync();let M=this.querySelector("[data-live]");M&&(M.textContent=x1(this.all,!1))}),this.querySelector("#sun-picker")?.addEventListener("value-changed",V=>{this._update({sun_entity:V.detail.value||void 0})}),this.querySelector("#moon-picker")?.addEventListener("value-changed",V=>{this._update({moon_entity:V.detail.value||void 0})}),this.querySelector("#weather-picker")?.addEventListener("value-changed",V=>{this._update({weather_entity:V.detail.value||void 0})}),this.querySelector("#title")?.addEventListener("input",V=>{this._update({title:V.target.value||void 0})}),Z1(this,"layout",V=>this._update({compact:V==="compact"||void 0})),Z1(this,"color_palette",V=>this._update({color_palette:V==="theme"?"theme":void 0}));let H=(V,M)=>{this.querySelector(`#${V}`)?.addEventListener("change",e=>this._update(M(e.target.checked)))};H("show_header",V=>({show_header:V?void 0:!1})),H("show_details",V=>({show_details:V?void 0:!1})),H("animate",V=>({animate:V?void 0:!1})),H("dev_mode",V=>({dev_mode:V||void 0})),I(this,"daylight_delta",[{value:"day",label:"Yesterday"},{value:"week",label:"Last week"},{value:"month",label:"Last month"},{value:"none",label:"Nothing"}],this._config.daylight_delta??"day",V=>this._update({daylight_delta:V==="day"?void 0:V})),I(this,"direction",[{value:"auto",label:"From your location"},{value:"left_to_right",label:"Left to right"},{value:"right_to_left",label:"Right to left"}],this._config.direction??"auto",V=>this._update({direction:V==="auto"?void 0:V})),this.querySelector("#another_place")?.addEventListener("change",V=>{if(this.placeOn=!!V.target.checked,this.placeOn){Object.keys(this.placeKept).length?this._update(this.placeKept):this.sync();return}let M=this._config;this.placeKept=Object.fromEntries(["latitude","longitude","time_zone"].filter(e=>M[e]!==void 0).map(e=>[e,M[e]])),this.pinned.delete("place_fields"),this._update({latitude:void 0,longitude:void 0,time_zone:void 0})}),t1(this,V=>this._update(V))}sync(){let H=this.querySelector(".card-config");if(!H)return;let V=this._config;u1(H,j2,V,this.ctx(),this.pinned,H.hasAttribute("data-instant"));let M=(e,i)=>{let t=this.querySelector(e);t&&t.textContent!==i&&(t.textContent=i)};M('[data-help="layout"]',V.compact?"One line: the next sunrise or sunset beside the sun's path":"The sun's path through the day, the next sunrise or sunset, and the day's details"),M('[data-help="color_palette"]',V.color_palette==="theme"?"Your dashboard theme's colors, light or dark":"The sky of the weather it shares, at the time of day")}_update(H){let V={...this._config,...H};for(let M of Object.keys(V))(V[M]===void 0||V[M]==="")&&delete V[M];this._config=V,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0})),this.sync()}};var S2=["0","3","5","7","10"].map(C=>({value:C,label:C==="0"?"No days":`${C} days`})),e3=0,Y1=class extends HTMLElement{constructor(){super(...arguments);this._config={};this._initialized=!1;this.uid=++e3;this.all=m1();this.pinned=new Set;this.placeOn=!1;this.placeKept={}}setConfig(H){let V=JSON.stringify(H)===JSON.stringify(this._config);this._config={...H},this._initialized&&!V&&this._render()}set hass(H){this._hass=H,this._initialized&&this.isConnected&&(this._updatePickers(),a1(this.querySelector("#fc-actions"),H))}async connectedCallback(){await this._ensureEntityPickerLoaded(),this._render(),this._initialized=!0,this._hass&&this._updatePickers()}disconnectedCallback(){this.pinned.clear(),this.innerHTML=""}async _ensureEntityPickerLoaded(){if(!customElements.get("ha-entity-picker"))try{let V=await(await window.loadCardHelpers()).createCardElement({type:"entities",entities:[]}),M=e=>{(e.reason?.message?.includes("localize")||e.reason?.message?.includes("hass"))&&e.preventDefault()};window.addEventListener("unhandledrejection",M);try{await V.constructor.getConfigElement?.()}catch{}setTimeout(()=>window.removeEventListener("unhandledrejection",M),2e3)}catch{}}ctx(){return{all:this.all,place:this.placeOn,note:"off",noDefaultAi:!1}}_render(){let H=this._config;this.placeOn=this.placeOn||["latitude","longitude","time_zone"].some(M=>H[M]!==void 0&&H[M]!==""),this.innerHTML=`
            <div class="card-config" data-instant>
              ${v1(this.all)}
              ${k("forecast",["weather","Forecast"],[o("entity",w("weather-picker","Weather entity",H.entity)),o("layout",q("layout","Layout",[["card","Card"],["strip","Strip"]],H.compact?"strip":"card",this.uid)),o("color_palette",q("color_palette","Colors",[["default","Sky"],["theme","Theme"]],H.color_palette==="theme"?"theme":"default",this.uid)),o("forecast_metric",y("forecast_metric","Hours show","Temperature, rain, wind and the rest: what the hours and the days open on"))].join(""))}
              ${k("shows",["shows","What it shows"],[o("show_summary",s("show_summary","The line at the top",H.show_summary!==!1,'What turns and when: "Rain from 17:00 to 19:00". While you drag, it names the hour and brings you back to now')),o("show_hours",s("show_hours","The hours",H.show_hours!==!1,"The hourly row and its chips: drag it, and the sky goes there")),o("forecast_days",y("forecast_days","Days")),o("show_chips",s("show_chips","Buttons under the hours",H.show_chips!==!1,"One for each value, to change what the hours show. Off, they stay on what Hours show says")),o("forecast_graph",y("forecast_graph","Graph")),Q("forecast_size","Text size",H.forecast_size,"The hours, their figures and the days. Small and Large are relative to the card's own size; Custom is the figures' exact size in px"),o("weather_effects",s("weather_effects","Weather",!!H.weather_effects,"Rain, snow, fog, wind and lightning behind the forecast, going to the hour you drag to")),o("use_webgl",s("use_webgl","WebGL (experimental)",H.use_webgl===!0,"Draw supported effects with WebGL when hardware acceleration is available"))].join(""))}
              ${k("units",["units","Units"],$1(!1))}
              ${k("sky",["place","Sun and place"],[o("sun_entity",w("sun-picker","Sun",H.sun_entity,"Sets the sky's time of day and the icons' light. Usually sun.sun")),o("another_place",s("another_place","Weather for another place",this.placeOn,"Its sun, and its times in its time zone")),o("place_fields",r1(H))].join(""))}
              ${k("interactions",["interactions","Interactions"],o("actions",'<div id="fc-actions"></div>'))}
              ${k("dev","",o("dev_mode",s("dev_mode","Simulated weather",!!H.dev_mode,"The dev card's weather, with no weather entity needed")))}
            </div>
            <style>${L1()}${i1}</style>
        `,this._updatePickers(),this._bind(),this.sync();let V=this.querySelector(".card-config");z(()=>z(()=>V?.removeAttribute("data-instant")))}_bind(){let H=this._config;this.querySelector("#all_settings")?.addEventListener("change",t=>{this.all=!!t.target.checked,l1(this.all),this.sync();let A=this.querySelector("[data-live]");A&&(A.textContent=x1(this.all,!1))}),this.querySelector("#weather-picker")?.addEventListener("value-changed",t=>{this._update({entity:t.detail.value||void 0})}),this.querySelector("#sun-picker")?.addEventListener("value-changed",t=>{this._update({sun_entity:t.detail.value||void 0})}),Z1(this,"layout",t=>this._update({compact:t==="strip"||void 0})),Z1(this,"color_palette",t=>this._update({color_palette:t==="theme"?"theme":void 0}));let V=(t,A)=>{this.querySelector(`#${t}`)?.addEventListener("change",l=>this._update(A(l.target.checked)))};V("show_summary",t=>({show_summary:t?void 0:!1})),V("show_hours",t=>({show_hours:t?void 0:!1})),V("show_chips",t=>({show_chips:t?void 0:!1})),V("weather_effects",t=>({weather_effects:t||void 0})),V("use_webgl",t=>({use_webgl:t||void 0})),V("dev_mode",t=>({dev_mode:t||void 0})),I(this,"forecast_metric",Z2,H.forecast_metric??"temp",t=>this._update({forecast_metric:t==="temp"?void 0:t})),I(this,"forecast_graph",c2,H.forecast_graph??"line",t=>this._update({forecast_graph:t==="line"?void 0:t})),Q1(this,H,!1,t=>this._update(t)),q1(this,"forecast_size",H.forecast_size,V1.forecast_size,!1,t=>this._update({forecast_size:t}));let M=String(H.forecast_days??7),e=S2.some(t=>t.value===M)||!Number.isFinite(Number(M))?S2:[...S2,{value:M,label:`${M} day${M==="1"?"":"s"}`}].sort((t,A)=>Number(t.value)-Number(A.value));I(this,"forecast_days",e,M,t=>this._update({forecast_days:t==="7"?void 0:Number(t)})),this.querySelector("#another_place")?.addEventListener("change",t=>{if(this.placeOn=!!t.target.checked,this.placeOn){Object.keys(this.placeKept).length?this._update(this.placeKept):this.sync();return}let A=this._config;this.placeKept=Object.fromEntries(["latitude","longitude","time_zone"].filter(l=>A[l]!==void 0).map(l=>[l,A[l]])),this.pinned.delete("place_fields"),this._update({latitude:void 0,longitude:void 0,time_zone:void 0})}),t1(this,t=>this._update(t));let i=o1(this._config,this._config.entity);$(this.querySelector("#fc-actions"),this._hass,i.tap_action?i:{...i,tap_action:{action:"forecast"}},t=>this._update(t.tap_action===void 0&&"tap_action"in t?{...t,tap_action:{action:"more-info"}}:t.tap_action?.action==="forecast"?{...t,tap_action:void 0}:t),{forecast:"Forecast"})}sync(){let H=this.querySelector(".card-config");if(!H)return;let V=this._config;u1(H,K2,V,this.ctx(),this.pinned,H.hasAttribute("data-instant"));let M=(e,i)=>{let t=this.querySelector(e);t&&t.textContent!==i&&(t.textContent=i)};M('[data-help="layout"]',V.compact?"The hours alone, to sit under the compact weather card":"The hours and the week ahead"),M('[data-help="color_palette"]',V.color_palette==="theme"?"Your dashboard theme's colors, light or dark":"Colors from the weather and the time of day")}_updatePickers(){let H=[{id:"#weather-picker",domains:["weather"]},{id:"#sun-picker",domains:["sun"]}];for(let V of H){let M=this.querySelector(V.id);M&&(this._hass&&(M.hass=this._hass),M.includeDomains=V.domains)}}_update(H){let V={...this._config,...H};for(let M of Object.keys(V))(V[M]===void 0||V[M]==="")&&delete V[M];this._config=V,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0})),this.sync()}};customElements.get("animated-weather-card-editor")||customElements.define("animated-weather-card-editor",K1);customElements.get("animated-sun-tracker-editor")||customElements.define("animated-sun-tracker-editor",j1);customElements.get("animated-forecast-card-editor")||customElements.define("animated-forecast-card-editor",Y1);})();
