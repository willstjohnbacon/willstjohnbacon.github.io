import {
    AfterViewInit,
    Directive,
    ElementRef,
    OnDestroy,
    Renderer2,
    inject,
    input,
} from '@angular/core';

/**
 * Reveals an element once, when it first crosses into view.
 * Styling lives in styles.scss under [data-reveal]; this only flips state.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements AfterViewInit, OnDestroy {
    /** Stagger, in milliseconds. */
    readonly appReveal = input<number>(0);

    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private observer: IntersectionObserver | null = null;

    ngAfterViewInit(): void {
        const node = this.el.nativeElement;

        this.renderer.setAttribute(node, 'data-reveal', '');
        this.renderer.setStyle(
            node,
            '--reveal-delay',
            `${this.appReveal()}ms`,
        );

        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            this.renderer.setAttribute(node, 'data-reveal', 'in');
            return;
        }

        this.observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        this.renderer.setAttribute(node, 'data-reveal', 'in');
                        this.observer?.disconnect();
                    }
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
        );

        this.observer.observe(node);
    }

    ngOnDestroy(): void {
        this.observer?.disconnect();
    }
}
