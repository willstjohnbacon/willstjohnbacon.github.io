import {
    AfterViewInit,
    Directive,
    ElementRef,
    OnDestroy,
    inject,
    input,
} from '@angular/core';

/**
 * Counts a measured figure up from zero the first time it is seen.
 * Only ever applied to numbers that are real.
 */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements AfterViewInit, OnDestroy {
    readonly appCountUp = input<number>(0);
    readonly suffix = input<string>('');
    readonly duration = input<number>(1600);

    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
    private observer: IntersectionObserver | null = null;
    private frame = 0;

    ngAfterViewInit(): void {
        const render = (value: number): void => {
            this.el.nativeElement.textContent =
                Math.round(value).toLocaleString('en-GB') + this.suffix();
        };

        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            render(this.appCountUp());
            return;
        }

        render(0);

        this.observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((e) => e.isIntersecting)) {
                    return;
                }
                this.observer?.disconnect();
                this.run(render);
            },
            { threshold: 0.5 },
        );

        this.observer.observe(this.el.nativeElement);
    }

    ngOnDestroy(): void {
        this.observer?.disconnect();
        cancelAnimationFrame(this.frame);
    }

    private run(render: (value: number) => void): void {
        const start = performance.now();
        const target = this.appCountUp();
        const duration = this.duration();

        const step = (now: number): void => {
            const t = Math.min(1, (now - start) / duration);
            // Ease out quint — fast off the mark, long settle.
            render(target * (1 - Math.pow(1 - t, 5)));
            if (t < 1) {
                this.frame = requestAnimationFrame(step);
            }
        };

        this.frame = requestAnimationFrame(step);
    }
}
