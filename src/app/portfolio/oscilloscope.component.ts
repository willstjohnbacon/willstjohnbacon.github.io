import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnDestroy,
    inject,
    viewChild,
} from '@angular/core';

import { AudioEngineService } from '../core/audio-engine.service';

/**
 * Draws the score. When the engine is running this is the real signal off
 * an AnalyserNode; when it is silent the same trace is synthesised, so the
 * hero is never a dead rectangle.
 *
 * The render loop is a bare requestAnimationFrame and touches no signals,
 * so it never wakes change detection.
 */
@Component({
    selector: 'app-oscilloscope',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<canvas #cv aria-hidden="true"></canvas>`,
    styles: [
        `
            :host {
                display: block;
                position: relative;
                width: 100%;
                height: 100%;
            }
            canvas {
                display: block;
                width: 100%;
                height: 100%;
            }
        `,
    ],
})
export class OscilloscopeComponent implements AfterViewInit, OnDestroy {
    private readonly canvasRef =
        viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
    private readonly engine = inject(AudioEngineService);

    private ctx: CanvasRenderingContext2D | null = null;
    private raf = 0;
    private ro: ResizeObserver | null = null;
    private time = 0;
    // Explicitly backed by an ArrayBuffer: the analyser methods reject
    // the SharedArrayBuffer case that a bare Uint8Array now admits.
    private data: Uint8Array<ArrayBuffer> | null = null;
    private freq: Uint8Array<ArrayBuffer> | null = null;
    private w = 0;
    private h = 0;

    ngAfterViewInit(): void {
        const canvas = this.canvasRef().nativeElement;
        this.ctx = canvas.getContext('2d');
        if (!this.ctx) {
            return;
        }

        this.resize();
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(canvas);

        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (still) {
            this.grid();
            this.trace(this.sample());
            return;
        }

        this.loop();
    }

    ngOnDestroy(): void {
        cancelAnimationFrame(this.raf);
        this.ro?.disconnect();
    }

    private resize(): void {
        const canvas = this.canvasRef().nativeElement;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();

        this.w = Math.max(1, Math.round(rect.width));
        this.h = Math.max(1, Math.round(rect.height));
        canvas.width = this.w * dpr;
        canvas.height = this.h * dpr;
        this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    private loop = (): void => {
        this.raf = requestAnimationFrame(this.loop);
        this.time += 0.016;

        const ctx = this.ctx;
        if (!ctx) {
            return;
        }

        // Phosphor decay: erase toward transparent rather than painting over,
        // so the ambient wash behind the canvas stays visible.
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
        ctx.fillRect(0, 0, this.w, this.h);
        ctx.globalCompositeOperation = 'source-over';

        this.grid();
        this.spectrum();
        this.trace(this.sample());
    };

    /** Live analyser data if we have it, otherwise a plausible stand-in. */
    private sample(): Float32Array {
        const points = 320;
        const out = new Float32Array(points);
        const analyser = this.engine.analyser;

        if (this.engine.playing() && analyser) {
            const bins = analyser.fftSize;
            if (!this.data || this.data.length !== bins) {
                this.data = new Uint8Array(bins);
            }
            analyser.getByteTimeDomainData(this.data);

            const stride = bins / points;
            for (let i = 0; i < points; i++) {
                out[i] = (this.data[Math.floor(i * stride)] - 128) / 128;
            }
            return out;
        }

        // Silent: three drifting partials and a slow breath envelope.
        for (let i = 0; i < points; i++) {
            const x = i / points;
            const breath = 0.42 + 0.28 * Math.sin(this.time * 0.34);
            out[i] =
                breath *
                (Math.sin(x * 15 + this.time * 1.15) * 0.5 +
                    Math.sin(x * 27 - this.time * 0.72) * 0.28 +
                    Math.sin(x * 6.5 + this.time * 0.42) * 0.34) *
                Math.sin(Math.PI * x); // taper to zero at both ends
        }
        return out;
    }

    private grid(): void {
        const ctx = this.ctx!;
        ctx.save();
        ctx.strokeStyle = 'rgba(39, 33, 56, 0.55)';
        ctx.lineWidth = 1;

        for (let i = 1; i < 4; i++) {
            const y = Math.round((this.h / 4) * i) + 0.5;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.w, y);
            ctx.stroke();
        }
        ctx.restore();
    }

    private spectrum(): void {
        const analyser = this.engine.analyser;
        if (!this.engine.playing() || !analyser) {
            return;
        }

        const bins = analyser.frequencyBinCount;
        if (!this.freq || this.freq.length !== bins) {
            this.freq = new Uint8Array(bins);
        }
        analyser.getByteFrequencyData(this.freq);

        const ctx = this.ctx!;
        const bars = 64;
        const gap = 3;
        const width = (this.w - gap * (bars - 1)) / bars;

        ctx.save();
        ctx.fillStyle = 'rgba(95, 224, 206, 0.14)';
        for (let i = 0; i < bars; i++) {
            // Log-ish spread: the low end deserves more of the width.
            const idx = Math.floor(Math.pow(i / bars, 1.7) * bins * 0.55);
            const level = this.freq[idx] / 255;
            const barHeight = level * this.h * 0.34;
            ctx.fillRect(
                i * (width + gap),
                this.h - barHeight,
                width,
                barHeight,
            );
        }
        ctx.restore();
    }

    private trace(points: Float32Array): void {
        const ctx = this.ctx!;
        const mid = this.h / 2;
        const amp = this.h * 0.4;

        const gradient = ctx.createLinearGradient(0, 0, this.w, 0);
        gradient.addColorStop(0, 'rgba(184, 121, 42, 0.15)');
        gradient.addColorStop(0.22, '#e8b04b');
        gradient.addColorStop(0.55, '#f7cd7c');
        gradient.addColorStop(0.82, '#5fe0ce');
        gradient.addColorStop(1, 'rgba(95, 224, 206, 0.15)');

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowBlur = 18;
        ctx.shadowColor = 'rgba(232, 176, 75, 0.55)';

        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
            const x = (i / (points.length - 1)) * this.w;
            const y = mid + points[i] * amp;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        ctx.restore();
    }
}
