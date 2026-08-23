import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { PROJECTS } from './content';
import { HeroComponent } from './hero/hero.component';
import { PortfolioComponent } from './portfolio.component';

describe('PortfolioComponent', () => {
    let portfolio: PortfolioComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        portfolio = TestBed.runInInjectionContext(
            () => new PortfolioComponent(),
        );
    });

    it('opens the first clip so the pattern is visible on arrival', () => {
        expect(portfolio.openId()).toBe(PROJECTS[0].id);
    });

    it('solos one clip at a time', () => {
        portfolio.toggleClip(PROJECTS[2].id);
        expect(portfolio.openId()).toBe(PROJECTS[2].id);
    });

    it('closes a clip when it is toggled again', () => {
        portfolio.toggleClip(PROJECTS[0].id);
        expect(portfolio.openId()).toBeNull();
    });
});

describe('HeroComponent name layout', () => {
    let hero: HeroComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        hero = TestBed.runInInjectionContext(() => new HeroComponent());
    });

    it('splits the name into two lines', () => {
        expect(hero.nameLines).toHaveLength(2);
    });

    it('keeps each word whole so a line cannot break mid-name', () => {
        const words = hero.nameLines[1].map((w) =>
            w.glyphs.map((g) => g.ch).join(''),
        );
        expect(words).toEqual(['St', 'John-Bacon']);
    });

    it('staggers every glyph forwards, continuing across the line break', () => {
        const delays = hero.nameLines
            .flat()
            .flatMap((w) => w.glyphs.map((g) => g.delay));

        expect(delays).toEqual([...delays].sort((a, b) => a - b));
        expect(new Set(delays).size).toBe(delays.length);
    });

    it('labels the reed voice with the short name that fits the control', () => {
        expect(hero.timbres.map((t) => t.short)).toEqual([
            'Piano',
            'Sax',
            'Voice',
        ]);
    });
});
