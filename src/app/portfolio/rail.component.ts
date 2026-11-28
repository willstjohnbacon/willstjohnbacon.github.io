import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    OnDestroy,
    signal,
} from '@angular/core';

interface Marker {
    id: string;
    label: string;
    /** Where the section sits in the document, 0–1. */
    at: number;
}

const SECTIONS: { id: string; label: string }[] = [
    { id: 'top', label: 'Top' },
    { id: 'signal', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'building', label: 'Building' },
    { id: 'rack', label: 'Stack' },
    { id: 'route', label: 'Route' },
    { id: 'frequencies', label: 'Off the clock' },
    { id: 'contact', label: 'Contact' },
];

/**
 * Arrangement rail. The playhead is not decoration — its position is
 * literally where the reader is in the document.
 */
@Component({
    selector: 'app-rail',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <!-- Mobile: the playhead collapses to a progress hairline. -->
        <div
            class="thread"
            [style.transform]="'scaleX(' + progress() + ')'"
        ></div>

        <nav class="rail" aria-label="Sections">
            <a class="mark" href="#top" aria-label="Back to top">
                <span class="monogram">WSJB</span>
            </a>

            <div class="lane">
                <span class="lane-line"></span>
                <span
                    class="playhead"
                    [style.top.%]="progress() * 100"
                    aria-hidden="true"
                ></span>

                @for (m of markers(); track m.id) {
                    <a
                        class="tick"
                        [class.tick--on]="m.id === activeId()"
                        [style.top.%]="m.at * 100"
                        [href]="'#' + m.id"
                        [attr.aria-current]="
                            m.id === activeId() ? 'true' : null
                        "
                    >
                        <span class="tick-dash"></span>
                        <span class="tick-label">{{ m.label }}</span>
                    </a>
                }
            </div>

            <p class="readout">
                <span class="readout-value">{{ percent() }}</span>
                <span class="readout-unit">%</span>
            </p>
        </nav>
    `,
    styles: [
        `
            :host {
                position: fixed;
                inset: 0 auto 0 0;
                width: var(--rail);
                z-index: 40;
                pointer-events: none;
            }

            .rail {
                display: none;
                height: 100%;
                flex-direction: column;
                align-items: center;
                justify-content: space-between;
                padding: 26px 0 22px;
                pointer-events: auto;
                border-right: 1px solid var(--ink-line-soft);
                background: rgba(11, 10, 20, 0.82);
            }

            .thread {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                height: 2px;
                background: linear-gradient(
                    90deg,
                    var(--brass),
                    var(--signal)
                );
                transform-origin: 0 50%;
                z-index: 60;
                pointer-events: none;
            }

            .monogram {
                font-family: var(--mono);
                font-size: 10px;
                letter-spacing: 0.3em;
                color: var(--brass);
                writing-mode: vertical-rl;
                transition: color 0.3s var(--ease);
            }

            .mark:hover .monogram {
                color: var(--brass-lit);
            }

            .lane {
                position: relative;
                flex: 1;
                width: 100%;
                margin: 26px 0;
            }

            .lane-line {
                position: absolute;
                left: 50%;
                top: 0;
                bottom: 0;
                width: 1px;
                background: var(--ink-line);
                transform: translateX(-50%);
            }

            .playhead {
                position: absolute;
                left: 50%;
                width: 15px;
                height: 2px;
                margin-left: -7.5px;
                background: var(--brass);
                box-shadow: 0 0 14px 1px rgba(232, 176, 75, 0.8);
                transition: top 0.12s linear;
            }

            .tick {
                position: absolute;
                left: 50%;
                transform: translate(-50%, -50%);
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 20px;
            }

            .tick-dash {
                width: 7px;
                height: 1px;
                background: var(--bone-faint);
                transition:
                    width 0.35s var(--ease-out),
                    background 0.35s var(--ease);
            }

            .tick:hover .tick-dash,
            .tick--on .tick-dash {
                width: 15px;
                background: var(--signal);
            }

            .tick-label {
                position: absolute;
                left: calc(100% + 4px);
                font-family: var(--mono);
                font-size: 10px;
                letter-spacing: 0.16em;
                text-transform: uppercase;
                white-space: nowrap;
                color: var(--bone);
                background: var(--ink-raise);
                border: 1px solid var(--ink-line);
                border-radius: 3px;
                padding: 4px 9px;
                opacity: 0;
                transform: translateX(-6px);
                pointer-events: none;
                transition:
                    opacity 0.3s var(--ease),
                    transform 0.3s var(--ease-out);
            }

            .tick:hover .tick-label,
            .tick:focus-visible .tick-label {
                opacity: 1;
                transform: none;
            }

            .readout {
                font-family: var(--mono);
                font-size: 10px;
                letter-spacing: 0.1em;
                color: var(--bone-faint);
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1px;
            }

            .readout-value {
                color: var(--signal);
                font-variant-numeric: tabular-nums;
            }

            @media (min-width: 900px) {
                .rail {
                    display: flex;
                }
                .thread {
                    display: none;
                }
            }
        `,
    ],
})
export class RailComponent implements AfterViewInit, OnDestroy {
    readonly markers = signal<Marker[]>([]);
    readonly progress = signal(0);
    readonly percent = signal(0);
    readonly activeId = signal('top');

    private frame = 0;
    private readonly onScroll = (): void => this.schedule();
    private readonly onResize = (): void => {
        this.measure();
        this.schedule();
    };

    ngAfterViewInit(): void {
        // Sections mount over a couple of frames; measure once settled.
        setTimeout(() => {
            this.measure();
            this.update();
        }, 120);

        window.addEventListener('scroll', this.onScroll, { passive: true });
        window.addEventListener('resize', this.onResize);
    }

    ngOnDestroy(): void {
        window.removeEventListener('scroll', this.onScroll);
        window.removeEventListener('resize', this.onResize);
        cancelAnimationFrame(this.frame);
    }

    private measure(): void {
        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;
        if (scrollable <= 0) {
            return;
        }

        this.markers.set(
            SECTIONS.map(({ id, label }) => {
                const node = document.getElementById(id);
                const at = node
                    ? Math.min(1, Math.max(0, node.offsetTop / scrollable))
                    : 0;
                return { id, label, at };
            }),
        );
    }

    private schedule(): void {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.update());
    }

    private update(): void {
        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;
        const progress =
            scrollable > 0
                ? Math.min(1, Math.max(0, window.scrollY / scrollable))
                : 0;

        // The active section is the last one whose top has passed the
        // reading line, a third of the way down the viewport.
        const line = window.scrollY + window.innerHeight * 0.34;
        let active = 'top';
        for (const { id } of SECTIONS) {
            const node = document.getElementById(id);
            if (node && node.offsetTop <= line) {
                active = id;
            }
        }

        // Signals drop repeat values, so a scroll that does not cross a
        // whole percent costs nothing.
        this.progress.set(progress);
        this.percent.set(Math.round(progress * 100));
        this.activeId.set(active);
    }
}
