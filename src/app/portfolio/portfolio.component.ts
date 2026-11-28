import { Component, inject, signal } from '@angular/core';

import { CountUpDirective } from '../core/count-up.directive';
import { MagneticDirective } from '../core/magnetic.directive';
import { RevealDirective } from '../core/reveal.directive';
import { AudioEngineService, Timbre } from '../core/audio-engine.service';
import {
    ABOUT,
    ASIDES,
    INSTRUMENTS,
    PROFILE,
    PROJECTS,
    RACK,
    TIMELINE,
} from './content';
import { AppsShowcaseComponent } from './apps-showcase.component';
import { HeroComponent } from './hero/hero.component';

@Component({
    selector: 'app-portfolio',
    imports: [
        HeroComponent,
        AppsShowcaseComponent,
        RevealDirective,
        MagneticDirective,
        CountUpDirective,
    ],
    templateUrl: './portfolio.component.html',
    styleUrl: './portfolio.component.scss',
})
export class PortfolioComponent {
    readonly engine = inject(AudioEngineService);

    readonly profile = PROFILE;
    readonly about = ABOUT;
    readonly projects = PROJECTS;
    readonly rack = RACK;
    readonly timeline = TIMELINE;
    readonly instruments = INSTRUMENTS;
    readonly asides = ASIDES;
    readonly year = new Date().getFullYear();

    /** One clip open at a time, like soloing a track. */
    readonly openId = signal<string | null>(PROJECTS[0].id);

    toggleClip(id: string): void {
        this.openId.update((current) => (current === id ? null : id));
    }

    /** Play this voice, from the section that explains where it comes from. */
    async audition(id: Timbre): Promise<void> {
        this.engine.setTimbre(id);
        if (!this.engine.playing()) {
            await this.engine.start();
        }
    }
}
