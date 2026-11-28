import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import {
    AppsShowcaseComponent,
    buildPnfMarks,
} from './apps-showcase.component';
import { APPS, ROADMAP } from './content';

describe('AppsShowcaseComponent', () => {
    let root: HTMLElement;
    let component: AppsShowcaseComponent;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppsShowcaseComponent],
        }).compileComponents();
        const fixture = TestBed.createComponent(AppsShowcaseComponent);
        fixture.detectChanges();
        component = fixture.componentInstance;
        root = fixture.nativeElement as HTMLElement;
    });

    it('renders one card per app, in content order', () => {
        const names = [...root.querySelectorAll('.app-name')].map((n) =>
            n.textContent?.trim(),
        );
        expect(names).toEqual(APPS.map((a) => a.name));
    });

    it('renders a status chip and every tag for each app', () => {
        const cards = root.querySelectorAll('.app');
        APPS.forEach((app, i) => {
            expect(cards[i].querySelector('.status')?.textContent).toContain(
                'In development',
            );
            const tags = [...cards[i].querySelectorAll('.chip')].map((c) =>
                c.textContent?.trim(),
            );
            expect(tags).toEqual(app.tags);
        });
    });

    it('draws one decorative window per app, hidden from assistive tech', () => {
        const windows = root.querySelectorAll('.win');
        expect(windows).toHaveLength(APPS.length);
        for (const win of windows) {
            expect(win.getAttribute('aria-hidden')).toBe('true');
            expect(win.querySelector('svg')).not.toBeNull();
        }
    });

    it('keeps heading order: one h2, app names and roadmap title at h3, phases at h4', () => {
        expect(root.querySelectorAll('h2')).toHaveLength(1);
        expect(root.querySelectorAll('h3')).toHaveLength(APPS.length + 1);
        expect(
            [...root.querySelectorAll('h4')].map((h) => h.textContent?.trim()),
        ).toEqual(ROADMAP.map((c) => c.label));
    });

    it('renders every roadmap item under its phase', () => {
        const cols = root.querySelectorAll('.road-col');
        ROADMAP.forEach((column, i) => {
            expect(cols[i].getAttribute('data-phase')).toBe(column.phase);
            expect(cols[i].querySelectorAll('.road-item')).toHaveLength(
                column.items.length,
            );
        });
    });

    it('uses the section id the rail points at', () => {
        expect(root.querySelector('section')?.id).toBe('building');
    });

    it('never uses the measurement colour for anything it draws', () => {
        // Nothing here is measured, so aqua (--signal) must not appear.
        expect(root.innerHTML).not.toContain('measure-value');
        expect(root.querySelector('[class*="signal"]')).toBeNull();
    });

    it('looks up app names for the roadmap tags', () => {
        expect(component.appName('table-for-two')).toBe('Table for Two');
    });
});

describe('buildPnfMarks', () => {
    it('alternates X and O columns, each at its own x', () => {
        const marks = buildPnfMarks();
        const xs = [...new Set(marks.map((m) => m.cx))];
        const kinds = xs.map((x) => marks.find((m) => m.cx === x)?.kind);
        expect(kinds).toEqual(['x', 'o', 'x', 'o', 'x', 'o', 'x']);
    });

    it('stays inside the chart area', () => {
        for (const m of buildPnfMarks()) {
            expect(m.cx).toBeGreaterThan(86);
            expect(m.cx).toBeLessThan(292);
            expect(m.cy).toBeGreaterThan(0);
            expect(m.cy).toBeLessThan(148);
        }
    });
});
