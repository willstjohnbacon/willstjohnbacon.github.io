import { describe, expect, it } from 'vitest';

import { INSTRUMENTS, PROJECTS, RACK, TIMELINE } from './content';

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
