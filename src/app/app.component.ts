import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PortfolioComponent } from './portfolio/portfolio.component';
import { RailComponent } from './portfolio/rail.component';

@Component({
    selector: 'app-root',
    imports: [RailComponent, PortfolioComponent],
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styles: [
        `
            .skip {
                position: fixed;
                top: 12px;
                left: 12px;
                z-index: 100;
                padding: 11px 18px;
                border-radius: 4px;
                background: var(--brass);
                color: var(--ink);
                font-family: var(--mono);
                font-size: 11px;
                letter-spacing: 0.16em;
                text-transform: uppercase;
                transform: translateY(-160%);
                transition: transform 0.3s var(--ease-out);
            }

            .skip:focus {
                transform: none;
            }
        `,
    ],
})
export class AppComponent {}
