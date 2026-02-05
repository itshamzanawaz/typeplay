import { test } from '@playwright/test';
import * as fs from 'fs';
import path from 'path';

test('Google Maps Scraper', async ({ page }) => {
    const query = process.env.SEARCH_QUERY || 'Gyms in London';
    const target = parseInt(process.env.TARGET_COUNT || '10');

    // 1. Navigate
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });

    // 2. Handle potential Cookie Consent
    const cookieBtn = page.getByRole('button', { name: 'Accept all' });
    if (await cookieBtn.isVisible()) await cookieBtn.click();

    // 3. Search
    const searchInput = page.locator('input[name="q"]');
    await searchInput.fill(query);
    await searchInput.press('Enter');

    // 4. Wait for results container
    const feed = page.locator('div[role="feed"]');
    await feed.waitFor({ state: 'visible', timeout: 30000 });

    const resultsMap = new Map();

    // 5. Scroll and Collect
    while (resultsMap.size < target) {
        const items = await page.locator('a.hfpxzc').all();

        for (const item of items) {
            const name = await item.getAttribute('aria-label');
            const href = await item.getAttribute('href');
            if (name && href) {
                resultsMap.set(href, { name, link: href });
            }
            if (resultsMap.size >= target) break;
        }

        if (resultsMap.size < target) {
            await feed.evaluate(node => node.scrollBy(0, 4000));
            await page.waitForTimeout(1500); // Wait for load

            // Check for end of results
            if (await page.getByText(/You've reached the end/i).isVisible()) break;
        }
    }

    // 6. Save Data
    const dataPath = path.resolve(__dirname, '../data');
    if (!fs.existsSync(dataPath)) fs.mkdirSync(dataPath);
    fs.writeFileSync(path.join(dataPath, 'results.json'), JSON.stringify(Array.from(resultsMap.values()), null, 2));
});