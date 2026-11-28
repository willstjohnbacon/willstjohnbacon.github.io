import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RevealDirective } from '../core/reveal.directive';
import {
    APPS,
    APPS_SECTION,
    APP_STATUS_LABELS,
    AppId,
    ROADMAP,
} from './content';

/** One mark on the illustrative Point & Figure chart. */
export interface PnfMark {
    kind: 'x' | 'o';
    /** Centre of the box, in the SVG's own units. */
    cx: number;
    cy: number;
}

/**
 * Columns are [direction, first box, last box], counted in boxes up from the
 * chart floor. They only have to look like a rising Point & Figure chart; no
 * real instrument is behind them, so nothing here is a measurement.
 */
const PNF_COLUMNS: ['x' | 'o', number, number][] = [
    ['x', 1, 5],
    ['o', 4, 2],
    ['x', 3, 7],
    ['o', 6, 4],
    ['x', 5, 9],
    ['o', 8, 6],
    ['x', 7, 10],
];

const PNF_BOX = 13;
const PNF_LEFT = 94;
const PNF_FLOOR = 148;

/** Build the marks once; the template just draws them. */
export function buildPnfMarks(): PnfMark[] {
    return PNF_COLUMNS.flatMap(([kind, from, to], col) => {
        const lo = Math.min(from, to);
        const hi = Math.max(from, to);
        const marks: PnfMark[] = [];
        for (let row = lo; row <= hi; row++) {
            marks.push({
                kind,
                cx: PNF_LEFT + col * 16,
                cy: PNF_FLOOR - row * PNF_BOX + PNF_BOX / 2,
            });
        }
        return marks;
    });
}

/**
 * "Building now": the current apps, each with a hand-drawn stand-in for its
 * window, then a Now / Next / Later strip. All copy comes from content.ts.
 */
@Component({
    selector: 'app-apps-showcase',
    imports: [RevealDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './apps-showcase.component.html',
    styleUrl: './apps-showcase.component.scss',
})
export class AppsShowcaseComponent {
    readonly section = APPS_SECTION;
    readonly apps = APPS;
    readonly roadmap = ROADMAP;
    readonly statusLabels = APP_STATUS_LABELS;
    readonly pnfMarks = buildPnfMarks();

    /** A month of the ledger visual: money in, money out. */
    readonly months = [
        { inn: 46, out: 30 },
        { inn: 44, out: 38 },
        { inn: 52, out: 34 },
        { inn: 48, out: 42 },
        { inn: 56, out: 36 },
        { inn: 54, out: 40 },
    ];

    appName(id: AppId): string {
        return this.apps.find((a) => a.id === id)?.name ?? id;
    }
}
