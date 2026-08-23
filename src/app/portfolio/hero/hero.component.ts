import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { MagneticDirective } from '../../core/magnetic.directive';
import { AudioEngineService, Timbre } from '../../core/audio-engine.service';
import { COORDINATES, INSTRUMENTS, PROFILE } from '../content';
import { OscilloscopeComponent } from '../oscilloscope.component';

interface Glyph {
    ch: string;
    delay: number;
}

/** A word is kept whole so a line can never break inside a name. */
interface Word {
    glyphs: Glyph[];
}

@Component({
    selector: 'app-hero',
    imports: [OscilloscopeComponent, MagneticDirective],
    templateUrl: './hero.component.html',
    styleUrl: './hero.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
    readonly engine = inject(AudioEngineService);

    readonly profile = PROFILE;
    readonly coordinates = COORDINATES;

    /** Short labels for the control strip; the full story is further down. */
    readonly timbres: { id: Timbre; short: string }[] = INSTRUMENTS.map(
        (instrument) => ({
            id: instrument.id,
            short: instrument.id === 'reed' ? 'Sax' : instrument.name,
        }),
    );

    readonly nameLines: Word[][] = this.layOut([
        PROFILE.firstName,
        PROFILE.lastName,
    ]);

    /** One pip per eighth-note in the two-bar phrase. */
    readonly pips: number[] = Array.from({ length: 16 }, (_, i) => i);

    /**
     * Splits the name into words, then characters, stamping each with the
     * moment it should rise. One continuous stagger across both lines.
     */
    private layOut(lines: string[]): Word[][] {
        let index = 0;

        return lines.map((line) =>
            line.split(' ').map((word) => ({
                glyphs: [...word].map((ch) => ({
                    ch,
                    delay: 260 + index++ * 34,
                })),
            })),
        );
    }
}
