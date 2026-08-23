import {
    Directive,
    ElementRef,
    HostListener,
    OnDestroy,
    OnInit,
    Renderer2,
    inject,
    input,
} from '@angular/core';

/**
 * Pulls an element a little way toward the pointer. Pointer devices only,
 * and only when the visitor has not asked for less motion.
 */
@Directive({ selector: '[appMagnetic]' })
export class MagneticDirective implements OnInit, OnDestroy {
    /** How far the element may travel, in pixels. */
    readonly strength = input<number>(14);

    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);

    private active = false;
    private frame = 0;

    ngOnInit(): void {
        this.active =
            window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    ngOnDestroy(): void {
        cancelAnimationFrame(this.frame);
    }

    @HostListener('pointermove', ['$event'])
    onMove(event: PointerEvent): void {
        if (!this.active) {
            return;
        }

        const node = this.el.nativeElement;
        const box = node.getBoundingClientRect();
        const dx = (event.clientX - (box.left + box.width / 2)) / box.width;
        const dy = (event.clientY - (box.top + box.height / 2)) / box.height;
        const strength = this.strength();

        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
            this.renderer.setStyle(
                node,
                'transform',
                `translate3d(${dx * strength}px, ${dy * strength}px, 0)`,
            );
        });
    }

    @HostListener('pointerleave')
    onLeave(): void {
        cancelAnimationFrame(this.frame);
        this.renderer.setStyle(
            this.el.nativeElement,
            'transform',
            'translate3d(0,0,0)',
        );
    }
}
