import { FALLOUT_PX } from './particle-pool';

export const PARTICLE_FLOATS = 12;
const MAX_PIXELS = 1_500_000;
const SPILL_MARGIN = 8;
const MAX_SIDE_SPILL = 200;

type Kind = 'rain' | 'snow' | 'sleet';
const surfaces = new WeakMap<HTMLElement, PrecipitationSurface>();
const order: Kind[] = ['rain', 'snow', 'sleet'];
let warned = false;

function warn(error: unknown): void {
    if (warned) return;
    warned = true;
    console.warn('Animated Weather Card: WebGL precipitation unavailable; using standard effects.', error);
}

export function mountWebGLParticles<T extends WebGLParticles>(
    card: HTMLElement, layer: Element, kind: Kind, spill: boolean,
    create: (surface: PrecipitationSurface, options: BatchOptions) => T,
    initialize: (renderer: T) => void, fallback: () => void, color?: string,
): T | undefined {
    let surface = surfaces.get(card);
    let renderer: T | undefined;
    try {
        if (!surface) {
            surface = new PrecipitationSurface(card, spill);
            surfaces.set(card, surface);
        }
        renderer = create(surface, { layer, kind, fallback, color });
        surface.add(renderer);
        initialize(renderer);
        return renderer;
    } catch (error) {
        warn(error);
        renderer?.stop();
        surface?.releaseIfEmpty();
        return undefined;
    }
}

function compile(gl: WebGL2RenderingContext, kind: number, source: string): WebGLShader {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error('Could not allocate a precipitation shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Could not compile a precipitation shader: ${error}`);
}

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
    const program = gl.createProgram();
    if (!program) throw new Error('Could not allocate the precipitation program');
    const shaders: WebGLShader[] = [];
    try {
        shaders.push(compile(gl, gl.VERTEX_SHADER, vertex));
        shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragment));
        for (const shader of shaders) gl.attachShader(program, shader);
        gl.linkProgram(program);
        if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
        throw new Error(`Could not link the precipitation shaders: ${gl.getProgramInfoLog(program)}`);
    } catch (error) {
        gl.deleteProgram(program);
        throw error;
    } finally {
        for (const shader of shaders) gl.deleteShader(shader);
    }
}

export interface BatchOptions {
    layer: Element;
    kind: Kind;
    fallback: () => void;
    color?: string;
}

/** One framebuffer, clock driver and resize observer for all precipitation on a card. */
export class PrecipitationSurface {
    readonly gl: WebGL2RenderingContext;
    readonly quad: WebGLBuffer;
    width = -1;
    height = -1;
    private readonly canvas = document.createElement('canvas');
    private readonly frame = document.createElement('div');
    private readonly observer: ResizeObserver;
    private readonly colorReader: CanvasRenderingContext2D;
    private readonly maxBufferSize: number;
    private readonly batches: WebGLParticles[] = [];
    private frameId = 0;
    private lastDrawTime = 0;
    private side = -1;
    private frameWidth = 0;
    private frameHeight = 0;
    private closed = false;

    constructor(private readonly card: HTMLElement, private readonly spill: boolean) {
        const color = document.createElement('canvas');
        color.width = color.height = 1;
        const reader = color.getContext('2d', { willReadFrequently: true });
        if (!reader || typeof ResizeObserver !== 'function') throw new Error('Canvas color or size tracking unavailable');
        this.colorReader = reader;
        const { canvas } = this;
        const gl = canvas.getContext('webgl2', {
            alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true,
        });
        if (!gl) throw new Error('Hardware WebGL 2 unavailable');
        this.gl = gl;
        let quad: WebGLBuffer | null = null;
        let observer: ResizeObserver | undefined;
        try {
            quad = gl.createBuffer();
            if (!quad) throw new Error('Could not allocate the precipitation quad');
            this.quad = quad;
            this.maxBufferSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            canvas.className = 'precipitation-webgl';
            this.frame.className = 'precipitation-surface';
            this.frame.setAttribute('aria-hidden', 'true');
            this.frame.appendChild(canvas);
            // Beside the rain, snow and sleet containers it draws for: behind the sun and the words, and free to spill
            card.insertBefore(this.frame, card.querySelector(':scope > .wind-container'));
            this.observer = observer = new ResizeObserver(() => {
                if (this.resize() && !this.frameId) this.draw();
            });
            observer.observe(card);
            canvas.addEventListener('webglcontextlost', this.contextLost);
        } catch (error) {
            observer?.disconnect();
            gl.deleteBuffer(quad);
            this.releaseContext();
            throw error;
        }
    }

    add(batch: WebGLParticles): void {
        this.batches.push(batch);
        this.batches.sort((a, b) => order.indexOf(a.effect) - order.indexOf(b.effect));
        this.resize();
    }

    remove(batch: WebGLParticles): void {
        const i = this.batches.indexOf(batch);
        if (i !== -1) this.batches.splice(i, 1);
        if (this.closed || this.releaseIfEmpty()) return;
        this.resize();
        this.schedule();
        if (!this.frameId) this.draw();
    }

    private resize(): boolean {
        const { gl, canvas, card } = this;
        const widthPx = card.offsetWidth;
        const heightPx = card.offsetHeight;
        const side = this.spill ? Math.min(MAX_SIDE_SPILL, Math.ceil(Math.max(0, ...this.batches.map(b => b.sideSpill(heightPx)))) + SPILL_MARGIN) : 0;
        if (widthPx === this.width && heightPx === this.height && side === this.side) return false;
        this.width = widthPx;
        this.height = heightPx;
        this.side = side;
        const width = this.frameWidth = Math.max(1, widthPx + side * 2);
        const height = this.frameHeight = Math.max(1, heightPx + (this.spill ? FALLOUT_PX + SPILL_MARGIN : 0));
        const maxDpr = this.card.hasAttribute('data-low-power') ? 1 : 2;
        const ratio = Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(MAX_PIXELS / (width * height)),
            this.maxBufferSize / Math.max(width, height));
        canvas.style.left = `${-side}px`;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.width = Math.max(1, Math.round(width * ratio));
        canvas.height = Math.max(1, Math.round(height * ratio));
        gl.viewport(0, 0, canvas.width, canvas.height);
        return true;
    }

    /** A colour as the card computes it: the rain's is a custom property, which a canvas can't read */
    resolveColor(color: string): string {
        if (!color.includes('var(')) return color;
        this.frame.style.color = color;
        return getComputedStyle(this.frame).color || '#fff';
    }

    readColor(color: string): Uint8ClampedArray {
        const ctx = this.colorReader;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#fff';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        return ctx.getImageData(0, 0, 1, 1).data;
    }

    drawIfIdle(initial: boolean): void {
        if (initial || !this.frameId) this.draw();
        if (initial && this.gl.getError() !== this.gl.NO_ERROR) throw new Error('WebGL could not draw the particle field');
    }

    private draw(now?: number): void {
        if (this.closed || this.gl.isContextLost()) return;
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
        for (const batch of this.batches) batch.draw(this.frameWidth, this.frameHeight, this.side, now);
    }

    private readonly tick = (now: number): void => {
        this.frameId = 0;
        const maxFps = Number(this.card.dataset.maxFps) || 0;
        if (maxFps > 0 && this.lastDrawTime > 0 && now - this.lastDrawTime < 1000 / maxFps - 2) {
            this.schedule();
            return;
        }
        this.lastDrawTime = now;
        this.draw(now);
        this.schedule();
    };

    schedule(): void {
        if (!this.closed && this.batches.some(b => b.running)) {
            if (!this.frameId) this.frameId = window.requestAnimationFrame(this.tick);
        } else if (this.frameId) {
            window.cancelAnimationFrame(this.frameId);
            this.frameId = 0;
        }
    }

    releaseIfEmpty(): boolean {
        if (this.batches.length) return false;
        this.close();
        return true;
    }

    private readonly contextLost = (): void => {
        if (this.closed) return;
        warn('Shared WebGL context lost');
        const batches = [...this.batches];
        this.close();
        for (const batch of batches) batch.stop();
        for (const batch of batches) {
            try { batch.fallback(); }
            catch (error) { console.error('Animated Weather Card: could not start standard precipitation.', error); }
        }
    };

    private close(): void {
        if (this.closed) return;
        this.closed = true;
        surfaces.delete(this.card);
        this.schedule();
        this.observer.disconnect();
        this.canvas.removeEventListener('webglcontextlost', this.contextLost);
        this.gl.deleteBuffer(this.quad);
        this.releaseContext();
    }

    private releaseContext(): void {
        if (!this.gl.isContextLost()) this.gl.getExtension('WEBGL_lose_context')?.loseContext();
        this.frame.remove();
    }
}

/** One shader batch in the shared surface, with its own particles, tint and lifecycle. */
export abstract class WebGLParticles {
    protected data = new Float32Array(0);
    protected dirty = false;
    protected time = 0;
    protected get width(): number { return this.surface.width; }
    protected get height(): number { return this.surface.height; }
    get effect(): Kind { return this.batch.kind; }
    get running(): boolean { return this.playing; }
    private readonly program: WebGLProgram;
    private readonly vao: WebGLVertexArrayObject;
    private readonly buffer: WebGLBuffer;
    private readonly timeUniform: WebGLUniformLocation | null;
    private readonly frameUniform: WebGLUniformLocation | null;
    private readonly tintUniform: WebGLUniformLocation | null;
    private drawnCount = 0;
    private playing = false;
    private stopped = false;
    private lastFrame?: number;
    private lastColor = '';
    private tint = new Uint8ClampedArray([255, 255, 255, 255]);
    private nextColorRead = 0;

    constructor(private readonly surface: PrecipitationSurface, private readonly batch: BatchOptions,
                readonly sideSpill: (height: number) => number, vertex: string, fragment: string) {
        const { gl, quad } = surface;
        const program = link(gl, vertex, fragment);
        const buffer = gl.createBuffer();
        const vao = gl.createVertexArray();
        if (!buffer || !vao) {
            gl.deleteVertexArray(vao);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            throw new Error('Could not allocate the precipitation batch');
        }
        this.program = program;
        this.buffer = buffer;
        this.vao = vao;
        this.timeUniform = gl.getUniformLocation(program, 'time');
        this.frameUniform = gl.getUniformLocation(program, 'frame');
        this.tintUniform = gl.getUniformLocation(program, 'tint');
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        for (let i = 1; i <= 3; i++) {
            gl.enableVertexAttribArray(i);
            gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PARTICLE_FLOATS * 4, (i - 1) * 16);
            gl.vertexAttribDivisor(i, 1);
        }
        gl.bindVertexArray(null);
    }

    protected reserve(count: number): void {
        if (count * PARTICLE_FLOATS <= this.data.length) return;
        const data = new Float32Array(Math.max(this.data.length * 2, count * PARTICLE_FLOATS));
        data.set(this.data);
        this.data = data;
        const { gl } = this.surface;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        this.dirty = true;
    }

    draw(width: number, height: number, side: number, now?: number): void {
        if (now !== undefined && this.playing) {
            // A stalled frame must not jump through a whole fall.
            if (this.lastFrame !== undefined) this.time += Math.min(0.1, (now - this.lastFrame) / 1000);
            this.lastFrame = now;
            this.drawnCount = this.advance();
        }
        if (!this.drawnCount) return;
        const { layer, color } = this.batch;
        const container = layer.parentElement;
        if (!container) return;
        const style = getComputedStyle(layer);
        const parent = getComputedStyle(container);
        // The slide and condition fades still drive the original layers.
        const opacity = parent.display === 'none' || style.display === 'none' ? 0
            : Number(style.opacity || 1) * Number(parent.opacity || 1);
        if (!opacity) return;
        if (this.time >= this.nextColorRead) {
            const css = this.surface.resolveColor(color ?? (style.color || '#fff'));
            if (css !== this.lastColor) this.tint = this.surface.readColor(this.lastColor = css);
            this.nextColorRead = this.time + 1;
        }
        const { gl } = this.surface;
        gl.useProgram(this.program);
        gl.bindVertexArray(this.vao);
        if (this.dirty) {
            gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.drawnCount * PARTICLE_FLOATS);
            this.dirty = false;
        }
        const [r, g, b, a] = this.tint;
        gl.uniform4f(this.tintUniform, r / 255, g / 255, b / 255, a / 255 * opacity);
        gl.uniform4f(this.frameUniform, width, height, side, 0);
        gl.uniform1f(this.timeUniform, this.time);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.drawnCount);
    }

    protected paint(count: number, initial: boolean): void {
        this.drawnCount = count;
        this.surface.drawIfIdle(initial);
    }

    protected abstract advance(): number;

    pause(): void {
        this.playing = false;
        this.lastFrame = undefined;
        this.surface.schedule();
    }

    resume(): void {
        if (this.stopped) return;
        this.playing = true;
        this.surface.schedule();
    }

    stop(): void {
        if (this.stopped) return;
        this.stopped = true;
        this.playing = false;
        const { gl } = this.surface;
        gl.deleteVertexArray(this.vao);
        gl.deleteBuffer(this.buffer);
        gl.deleteProgram(this.program);
        this.surface.remove(this);
    }

    fallback(): void { this.batch.fallback(); }
}
