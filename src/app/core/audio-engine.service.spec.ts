import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { AudioEngineService } from './audio-engine.service';

/**
 * Covers the state the UI binds to. The synthesis itself needs a real
 * AudioContext, so it is exercised in the browser rather than here.
 */
describe('AudioEngineService', () => {
    let engine: AudioEngineService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        engine = TestBed.inject(AudioEngineService);
    });

    it('starts silent, on the piano, at the top of the phrase', () => {
        expect(engine.playing()).toBe(false);
        expect(engine.timbre()).toBe('piano');
        expect(engine.step()).toBe(0);
        expect(engine.chordName()).toBe('Dm9');
    });

    it('switches voice without starting playback', () => {
        engine.setTimbre('reed');
        expect(engine.timbre()).toBe('reed');
        expect(engine.playing()).toBe(false);
    });

    it('derives the eighth-note grid from the tempo', () => {
        // 68 bpm -> a quarter note is 60/68s, an eighth is half that.
        expect(engine.secondsPerStep).toBeCloseTo(60 / engine.tempo / 2, 10);
    });

    it('does not build an audio graph until asked to play', () => {
        expect(engine.analyser).toBeNull();
    });
});
