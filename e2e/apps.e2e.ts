import { expect, test, type Page } from '@playwright/test';

const APP_NAMES = ['Senko Analytics', 'Financierge', 'Table for Two'];

/** Collect anything the page logs as an error, or throws. */
function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
    });
    return errors;
}

test.describe('Building now section', () => {
    test('loads without console errors and shows the section', async ({
        page,
    }) => {
        const errors = watchErrors(page);
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const section = page.locator('#building');
        await section.scrollIntoViewIfNeeded();
        await expect(section).toBeVisible();
        await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
        expect(errors).toEqual([]);
    });

    test('shows exactly the three chosen apps and nothing else', async ({
        page,
    }) => {
        await page.goto('/');
        const cards = page.locator('#building [data-testid="apps"] > li');
        await expect(cards).toHaveCount(3);
        await expect(cards.getByRole('heading', { level: 3 })).toHaveText(
            APP_NAMES,
        );

        const text = (
            await page.locator('#building').innerText()
        ).toLowerCase();
        for (const hidden of [
            'cinder',
            'larder',
            'jarvis',
            'nas stack',
            'trading framework',
        ]) {
            expect(text).not.toContain(hidden);
        }
    });

    test('gives every app a status and 3 to 5 tags', async ({ page }) => {
        await page.goto('/');
        const cards = page.locator('#building [data-testid="apps"] > li');
        for (let i = 0; i < 3; i++) {
            const card = cards.nth(i);
            await expect(card.locator('.status')).toHaveText(/In development/);
            const tags = await card.locator('.chip').count();
            expect(tags).toBeGreaterThanOrEqual(3);
            expect(tags).toBeLessThanOrEqual(5);
        }
    });

    test('shows a Now / Next / Later strip labelled as intentions', async ({
        page,
    }) => {
        await page.goto('/');
        const road = page.locator('#building [data-testid="roadmap"]');
        await expect(road.getByRole('heading', { level: 4 })).toHaveText([
            'Now',
            'Next',
            'Later',
        ]);
        await expect(road).toContainText('Intentions, not promises');
    });

    test('appears in the section rail and the rail link scrolls to it', async ({
        page,
    }) => {
        await page.goto('/');
        const tick = page.locator('a.tick[href="#building"]');
        await expect(tick).toHaveCount(1);
        await tick.click({ force: true });
        await expect(page).toHaveURL(/#building$/);
    });
});

test.describe('Responsive', () => {
    for (const width of [375, 390]) {
        test(`has no horizontal overflow at ${width}px`, async ({
            browser,
        }) => {
            const context = await browser.newContext({
                viewport: { width, height: 800 },
                deviceScaleFactor: 1,
            });
            const page = await context.newPage();
            await page.goto('/');
            await page.waitForLoadState('networkidle');
            await page.locator('#building').scrollIntoViewIfNeeded();

            const overflow = await page.evaluate(() => {
                const doc = document.documentElement;
                const wide = [...document.querySelectorAll('#building *')]
                    .filter(
                        (el) =>
                            el.getBoundingClientRect().right >
                            window.innerWidth + 1,
                    )
                    .map((el) => el.className.toString());
                return {
                    scrollWidth: doc.scrollWidth,
                    innerWidth: window.innerWidth,
                    wide,
                };
            });
            expect(overflow.scrollWidth).toBeLessThanOrEqual(
                overflow.innerWidth,
            );
            expect(overflow.wide).toEqual([]);
            await context.close();
        });
    }

    test('respects reduced motion: the section is visible without scrolling in', async ({
        browser,
    }) => {
        const context = await browser.newContext({
            reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        await page.goto('/');
        await expect(page.locator('#building .app').first()).toHaveCSS(
            'opacity',
            '1',
        );
        await context.close();
    });
});
