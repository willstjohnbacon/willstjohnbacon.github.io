import { describe, expect, it } from 'vitest';

import {
    APPS,
    APPS_SECTION,
    APP_STATUS_LABELS,
    INSTRUMENTS,
    PROJECTS,
    RACK,
    ROADMAP,
    TIMELINE,
} from './content';

describe('content', () => {
    it('gives every project a unique id', () => {
        const ids = PROJECTS.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('gives every project a metric with all three parts', () => {
        for (const project of PROJECTS) {
            expect(project.metric.label, project.id).toBeTruthy();
            expect(project.metric.value, project.id).toBeTruthy();
            expect(project.metric.unit, project.id).toBeTruthy();
        }
    });

    it('only counts up figures that are actually numeric', () => {
        for (const project of PROJECTS.filter(
            (p) => p.countTo !== undefined,
        )) {
            const digits = project.metric.value.replace(/,/g, '');
            expect(Number(digits), project.id).toBe(project.countTo);
        }
    });

    it('never repeats the unit inside the value', () => {
        // "77" + suffix "%" must not be followed by a unit of "% dissertation".
        for (const project of PROJECTS) {
            const suffix = project.countSuffix;
            if (suffix) {
                expect(
                    project.metric.unit.startsWith(suffix),
                    project.id,
                ).toBe(false);
            }
        }
    });

    it('runs the timeline forwards and lands on exactly one current entry', () => {
        const years = TIMELINE.map((entry) => Number(entry.from));
        expect(years).toEqual([...years].sort((a, b) => a - b));
        expect(TIMELINE.filter((e) => e.state === 'current')).toHaveLength(1);
    });

    it('offers one timbre per instrument', () => {
        expect(INSTRUMENTS.map((i) => i.id)).toEqual([
            'piano',
            'reed',
            'voice',
        ]);
    });

    it('leaves no rack group empty', () => {
        for (const group of RACK) {
            expect(group.items.length, group.label).toBeGreaterThan(0);
        }
    });
});

describe('current apps content', () => {
    it('shows exactly the three chosen apps, in order', () => {
        expect(APPS.map((a) => a.id)).toEqual([
            'senko',
            'financierge',
            'table-for-two',
        ]);
        expect(APPS.map((a) => a.name)).toEqual([
            'Senko Analytics',
            'Financierge',
            'Table for Two',
        ]);
    });

    it('gives every app a pitch, a known status and three to five tags', () => {
        for (const app of APPS) {
            expect(app.pitch, app.id).toBeTruthy();
            expect(APP_STATUS_LABELS[app.status], app.id).toBeTruthy();
            expect(app.tags.length, app.id).toBeGreaterThanOrEqual(3);
            expect(app.tags.length, app.id).toBeLessThanOrEqual(5);
            expect(new Set(app.tags).size, app.id).toBe(app.tags.length);
        }
    });

    it('draws a different illustration for each app', () => {
        expect(new Set(APPS.map((a) => a.visual)).size).toBe(APPS.length);
    });

    it('runs the roadmap Now, Next, Later with one item per app in each', () => {
        expect(ROADMAP.map((c) => c.phase)).toEqual(['now', 'next', 'later']);
        for (const column of ROADMAP) {
            expect(
                column.items.map((i) => i.app).sort(),
                column.phase,
            ).toEqual(APPS.map((a) => a.id).sort());
            for (const item of column.items) {
                expect(item.text, `${column.phase}/${item.app}`).toBeTruthy();
            }
        }
    });

    it('calls the roadmap intentions, not promises', () => {
        expect(APPS_SECTION.roadmapNote).toMatch(/intentions, not promises/i);
    });

    it('keeps private apps, hostnames, links and addresses out of the copy', () => {
        const copy = JSON.stringify({ APPS_SECTION, APPS, ROADMAP });
        for (const banned of [
            /cinder/i,
            /larder/i,
            /jarvis/i,
            /\bnas\b/i,
            /trading framework/i,
            /https?:/i,
            /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,
            /\.local\b|\.internal\b/i,
            /[\w.]+@[\w.]+/,
        ]) {
            expect(copy).not.toMatch(banned);
        }
    });

    it('invents no dates or metrics in the roadmap', () => {
        for (const column of ROADMAP) {
            for (const item of column.items) {
                expect(item.text, item.app).not.toMatch(
                    /\b20\d\d\b|\bQ[1-4]\b/,
                );
                expect(item.text, item.app).not.toMatch(/\d+\s?%/);
            }
        }
    });
});
