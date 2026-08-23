import { Injectable, OnDestroy, signal } from '@angular/core';

export type Timbre = 'piano' | 'reed' | 'voice';

interface Chord {
    name: string;
    /** Sustained bed, MIDI. */
    pad: number[];
    /** Notes the lead is allowed to pick from, low to high, MIDI. */
    lead: number[];
    /** Bass root, MIDI. */
    bass: number;
}

/**
 * D dorian. Every note in every pool belongs to the mode, so the walk
 * cannot land on a wrong note — the randomness only ever chooses
 * between good options. Same principle as the Sonic Pi EPQ.
 */
const PROGRESSION: Chord[] = [
    {
        name: 'Dm9',
        pad: [62, 65, 69, 72],
        lead: [69, 72, 74, 76, 77, 81, 84],
        bass: 38,
    },
    {
        name: 'Gadd9',
        pad: [62, 67, 71, 74],
        lead: [67, 71, 74, 76, 79, 83, 86],
        bass: 43,
    },
    {
        name: 'B♭maj7',
        pad: [62, 65, 70, 74],
        lead: [70, 74, 77, 79, 82, 86, 89],
        bass: 34,
    },
    {
        name: 'Am7',
        pad: [64, 67, 72, 76],
        lead: [69, 72, 76, 79, 81, 84, 88],
        bass: 45,
    },
];

const BPM = 68;
const STEPS_PER_CHORD = 16; // two bars of 4/4, counted in eighths
const TOTAL_STEPS = STEPS_PER_CHORD * PROGRESSION.length;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.16;

const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

@Injectable({ providedIn: 'root' })
export class AudioEngineService implements OnDestroy {
    readonly playing = signal(false);
    readonly timbre = signal<Timbre>('piano');
    readonly chordName = signal(PROGRESSION[0].name);
    /** 0–15 within the current chord, read off the audio clock. */
    readonly step = signal(0);

    analyser: AnalyserNode | null = null;

    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;
    private dry: GainNode | null = null;
    private wet: GainNode | null = null;

    private timer: number | null = null;
    private frame = 0;

    private stepIndex = 0;
    private nextStepTime = 0;
    /** Audio-clock time at which step 0 sounded. */
    private origin = 0;
    /** Index into the current chord's lead pool — the walk's position. */
    private walk = 3;

    get secondsPerStep(): number {
        return 60 / BPM / 2;
    }

    get tempo(): number {
        return BPM;
    }

    toggle(): void {
        if (this.playing()) {
            this.stop();
        } else {
            void this.start();
        }
    }

    setTimbre(t: Timbre): void {
        this.timbre.set(t);
    }

    async start(): Promise<void> {
        const ctx = this.ensureContext();
        if (ctx.state === 'suspended') {
            await ctx.resume();
        }

        this.stepIndex = 0;
        this.walk = 3;
        this.origin = ctx.currentTime + 0.08;
        this.nextStepTime = this.origin;
        this.playing.set(true);

        // Fade the master in so starting never clicks.
        const g = this.master!.gain;
        g.cancelScheduledValues(ctx.currentTime);
        g.setValueAtTime(0.0001, ctx.currentTime);
        g.exponentialRampToValueAtTime(0.85, ctx.currentTime + 0.7);

        this.timer = window.setInterval(() => this.tick(), LOOKAHEAD_MS);
        this.frame = requestAnimationFrame(this.readClock);
    }

    stop(): void {
        if (this.timer !== null) {
            window.clearInterval(this.timer);
            this.timer = null;
        }
        cancelAnimationFrame(this.frame);
        this.playing.set(false);

        if (this.ctx && this.master) {
            const now = this.ctx.currentTime;
            const g = this.master.gain;
            g.cancelScheduledValues(now);
            g.setValueAtTime(Math.max(g.value, 0.0001), now);
            g.exponentialRampToValueAtTime(0.0001, now + 0.45);
        }
    }

    ngOnDestroy(): void {
        this.stop();
        void this.ctx?.close();
    }

    // ---------------------------------------------------------------
    // Graph
    // ---------------------------------------------------------------

    private ensureContext(): AudioContext {
        if (this.ctx) {
            return this.ctx;
        }

        const Ctor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
                .webkitAudioContext;
        const ctx = new Ctor();
        this.ctx = ctx;

        const master = ctx.createGain();
        master.gain.value = 0.0001;

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.knee.value = 22;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.006;
        comp.release.value = 0.24;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.72;
        this.analyser = analyser;

        const reverb = ctx.createConvolver();
        reverb.buffer = this.impulse(ctx, 2.8, 2.6);

        this.dry = ctx.createGain();
        this.dry.gain.value = 0.76;
        this.wet = ctx.createGain();
        this.wet.gain.value = 0.42;

        this.dry.connect(master);
        this.wet.connect(reverb);
        reverb.connect(master);

        master.connect(comp);
        comp.connect(analyser);
        analyser.connect(ctx.destination);

        this.master = master;
        return ctx;
    }

    /** Decaying noise burst — a serviceable room without shipping an IR file. */
    private impulse(
        ctx: AudioContext,
        seconds: number,
        decay: number,
    ): AudioBuffer {
        const rate = ctx.sampleRate;
        const length = Math.floor(rate * seconds);
        const buf = ctx.createBuffer(2, length, rate);

        for (let c = 0; c < 2; c++) {
            const data = buf.getChannelData(c);
            for (let i = 0; i < length; i++) {
                const t = i / length;
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
            }
        }
        return buf;
    }

    private send(node: AudioNode): void {
        node.connect(this.dry!);
        node.connect(this.wet!);
    }

    // ---------------------------------------------------------------
    // Scheduler — lookahead, so timing never depends on the event loop
    // ---------------------------------------------------------------

    private tick(): void {
        const ctx = this.ctx;
        if (!ctx) {
            return;
        }

        while (this.nextStepTime < ctx.currentTime + SCHEDULE_AHEAD_S) {
            this.scheduleStep(this.stepIndex, this.nextStepTime);
            this.nextStepTime += this.secondsPerStep;
            this.stepIndex = (this.stepIndex + 1) % TOTAL_STEPS;
        }
    }

    /**
     * The readout follows the audio clock rather than the scheduler, so the
     * pips light up when a note is heard, not when it was queued up to a
     * sixth of a second earlier. Signals ignore repeat values, so this only
     * wakes change detection on an actual step change.
     */
    private readClock = (): void => {
        const ctx = this.ctx;
        if (!ctx || !this.playing()) {
            return;
        }

        const elapsed = ctx.currentTime - this.origin;
        if (elapsed >= 0) {
            const position =
                Math.floor(elapsed / this.secondsPerStep) % TOTAL_STEPS;
            this.step.set(position % STEPS_PER_CHORD);
            this.chordName.set(
                PROGRESSION[Math.floor(position / STEPS_PER_CHORD)].name,
            );
        }

        this.frame = requestAnimationFrame(this.readClock);
    };

    private scheduleStep(step: number, time: number): void {
        const chord = PROGRESSION[Math.floor(step / STEPS_PER_CHORD)];
        const local = step % STEPS_PER_CHORD;

        // Chord change: lay the bed and the root down.
        if (local === 0) {
            const dur = STEPS_PER_CHORD * this.secondsPerStep;
            chord.pad.forEach((n, i) => {
                this.pad(midiToHz(n - 12), time + i * 0.05, dur);
            });
            this.bass(midiToHz(chord.bass), time, dur * 0.55);
        }
        if (local === 8) {
            this.bass(
                midiToHz(chord.bass + 7),
                time,
                STEPS_PER_CHORD * this.secondsPerStep * 0.35,
            );
        }

        // Lead: a weighted random walk that rests as often as it speaks.
        const onBeat = local % 2 === 0;
        const chance = onBeat ? 0.62 : 0.34;

        if (Math.random() < chance) {
            this.walk = Math.max(
                0,
                Math.min(
                    chord.lead.length - 1,
                    this.walk + this.pickInterval(),
                ),
            );
            this.lead(
                midiToHz(chord.lead[this.walk]),
                time,
                this.secondsPerStep * (onBeat ? 3.4 : 1.9),
                onBeat ? 0.5 : 0.34,
            );
        }
    }

    /** Small moves are common, leaps are rare — that is what makes it sing. */
    private pickInterval(): number {
        const r = Math.random();
        if (r < 0.34) return 1;
        if (r < 0.64) return -1;
        if (r < 0.76) return 2;
        if (r < 0.88) return -2;
        if (r < 0.95) return 3;
        return -3;
    }

    // ---------------------------------------------------------------
    // Voices
    // ---------------------------------------------------------------

    private lead(
        hz: number,
        time: number,
        dur: number,
        velocity: number,
    ): void {
        switch (this.timbre()) {
            case 'piano':
                return this.piano(hz, time, dur, velocity);
            case 'reed':
                return this.reed(hz, time, dur, velocity);
            case 'voice':
                return this.voice(hz, time, dur, velocity);
        }
    }

    /** Struck: instant attack, long decay, filter closing as it dies. */
    private piano(hz: number, t: number, dur: number, vel: number): void {
        const ctx = this.ctx!;
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 0.8;
        filter.frequency.setValueAtTime(Math.min(hz * 9, 9000), t);
        filter.frequency.exponentialRampToValueAtTime(
            Math.max(hz * 1.6, 320),
            t + dur * 0.8,
        );

        const specs: [OscillatorType, number, number][] = [
            ['triangle', 1, 1],
            ['sine', 2, 0.3],
            ['triangle', 1.002, 0.42],
        ];

        specs.forEach(([type, mult, level]) => {
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.value = hz * mult;
            const g = ctx.createGain();
            g.gain.value = level;
            osc.connect(g);
            g.connect(filter);
            osc.start(t);
            osc.stop(t + dur + 0.1);
        });

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(vel, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(vel * 0.25, t + dur * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        filter.connect(gain);
        this.send(gain);
    }

    /** Blown: breath in the tone, and the note keeps moving while held. */
    private reed(hz: number, t: number, dur: number, vel: number): void {
        const ctx = this.ctx!;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = hz;

        // Vibrato that arrives after the note has settled, as a player does.
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 5.3;
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.0001, t);
        lfoGain.gain.linearRampToValueAtTime(9, t + dur * 0.45);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.detune);
        lfo.start(t);
        lfo.stop(t + dur + 0.1);

        const body = ctx.createBiquadFilter();
        body.type = 'bandpass';
        body.frequency.value = 1150;
        body.Q.value = 1.1;

        const tame = ctx.createBiquadFilter();
        tame.type = 'lowpass';
        tame.frequency.value = 3400;

        // A whisper of breath noise under the reed.
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer(ctx, dur + 0.2);
        const noiseHp = ctx.createBiquadFilter();
        noiseHp.type = 'highpass';
        noiseHp.frequency.value = 1800;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = vel * 0.05;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(vel * 0.72, t + 0.085);
        gain.gain.setValueAtTime(vel * 0.72, t + dur * 0.7);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(body);
        body.connect(tame);
        tame.connect(gain);
        noise.connect(noiseHp);
        noiseHp.connect(noiseGain);
        noiseGain.connect(gain);

        this.send(gain);
        osc.start(t);
        osc.stop(t + dur + 0.1);
        noise.start(t);
        noise.stop(t + dur + 0.1);
    }

    /** Sung: two formants shaping an /a/, and vibrato you cannot switch off. */
    private voice(hz: number, t: number, dur: number, vel: number): void {
        const ctx = this.ctx!;
        const gain = ctx.createGain();

        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.value = 730;
        f1.Q.value = 7;

        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.frequency.value = 1090;
        f2.Q.value = 9;

        const f2Gain = ctx.createGain();
        f2Gain.gain.value = 0.65;

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 5;
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.0001, t);
        lfoGain.gain.linearRampToValueAtTime(13, t + dur * 0.5);
        lfo.connect(lfoGain);
        lfo.start(t);
        lfo.stop(t + dur + 0.1);

        (['sawtooth', 'triangle'] as OscillatorType[]).forEach((type, i) => {
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.value = hz;
            lfoGain.connect(osc.detune);
            const g = ctx.createGain();
            g.gain.value = i === 0 ? 0.5 : 0.7;
            osc.connect(g);
            g.connect(f1);
            g.connect(f2);
            osc.start(t);
            osc.stop(t + dur + 0.1);
        });

        f1.connect(gain);
        f2.connect(f2Gain);
        f2Gain.connect(gain);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(vel * 1.5, t + 0.16);
        gain.gain.setValueAtTime(vel * 1.5, t + dur * 0.62);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        this.send(gain);
    }

    /** The bed. Same for every timbre — it is the room, not the player. */
    private pad(hz: number, t: number, dur: number): void {
        const ctx = this.ctx!;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = hz;

        const detuned = ctx.createOscillator();
        detuned.type = 'triangle';
        detuned.frequency.value = hz;
        detuned.detune.value = 7;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1500;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.09, t + dur * 0.3);
        gain.gain.setValueAtTime(0.09, t + dur * 0.62);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(filter);
        detuned.connect(filter);
        filter.connect(gain);
        this.send(gain);

        osc.start(t);
        detuned.start(t);
        osc.stop(t + dur + 0.1);
        detuned.stop(t + dur + 0.1);
    }

    private bass(hz: number, t: number, dur: number): void {
        const ctx = this.ctx!;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = hz;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.3, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(gain);
        this.send(gain);
        osc.start(t);
        osc.stop(t + dur + 0.1);
    }

    private noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
        const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
        const buf = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buf;
    }
}
