const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:5174';
const REPORT_DIR = path.resolve(__dirname, '..', 'ui-reports');
if (!fs.existsSync(REPORT_DIR)) fs.mkdirSync(REPORT_DIR, { recursive: true });

(async() => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const consoleMessages = [];
    const dialogs = [];

    page.on('console', msg => {
        const text = `[${new Date().toISOString()}] ${msg.type().toUpperCase()}: ${msg.text()}`;
        consoleMessages.push(text);
        console.log(text);
    });

    page.on('dialog', async dialog => {
        const text = `[${new Date().toISOString()}] DIALOG: ${dialog.message()}`;
        dialogs.push(text);
        console.log(text);
        await dialog.accept();
    });

    try {
        // Login as admin using demo account
        await page.goto(BASE + '/login', { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
        // Select admin role tab
        const adminTab = page.locator('button', { hasText: 'admin' }).first();
        if (await adminTab.count()) await adminTab.click();
        // Click Use Demo Account
        const demoBtn = page.locator('button', { hasText: 'Use Demo Account' }).first();
        if (await demoBtn.count()) {
            await demoBtn.click();
        } else {
            // fallback: fill credentials and submit
            await page.fill('input[type="email"]', 'admin@techtrack.com');
            await page.fill('input[type="password"]', 'admin123');
            await page.click('button:has-text("Sign In")');
        }

        await page.waitForURL('**/admin/**', { timeout: 5000 }).catch(() => {});

        // Inventory
        await page.goto(BASE + '/admin/inventory', { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(REPORT_DIR, 'inventory_before.png'), fullPage: true });

        // Try editing first product row
        const firstRow = page.locator('tbody tr').first();
        if (await firstRow.count()) {
            const editBtn = firstRow.locator('button', { hasText: 'Edit' }).first();
            if (await editBtn.count()) {
                await editBtn.click();
                const input = firstRow.locator('input[type="number"]').first();
                if (await input.count()) {
                    await input.fill('99');
                }
                const saveBtn = firstRow.locator('button', { hasText: 'Save' }).first();
                if (await saveBtn.count()) {
                    await saveBtn.click();
                    await page.waitForTimeout(800);
                }
            }
        }
        await page.screenshot({ path: path.join(REPORT_DIR, 'inventory_after.png'), fullPage: true });

        // POS
        await page.goto(BASE + '/admin/pos', { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(REPORT_DIR, 'pos_before.png'), fullPage: true });

        // Add first product to cart
        const addBtn = page.locator('button', { hasText: 'Add' }).first();
        if (await addBtn.count()) await addBtn.click();
        await page.waitForTimeout(300);

        // Complete sale (handle dialog)
        await page.click('button:has-text("Complete Sale")').catch(() => {});
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(REPORT_DIR, 'pos_after.png'), fullPage: true });

        // Reports
        await page.goto(BASE + '/admin/reports', { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(REPORT_DIR, 'reports.png'), fullPage: true });

        // Export downloads
        try {
            const [download] = await Promise.all([
                page.waitForEvent('download', { timeout: 5000 }),
                page.click('button:has-text("Export Sales")').catch(() => page.click('button:has-text("Export Sales (CSV)")').catch(() => {}))
            ]);
            const dlPath = path.join(REPORT_DIR, 'sales_report.csv');
            await download.saveAs(dlPath);
        } catch (e) {
            consoleMessages.push('No sales download captured: ' + (e.message || e));
        }

        try {
            const [download2] = await Promise.all([
                page.waitForEvent('download', { timeout: 5000 }),
                page.click('button:has-text("Export Inventory")').catch(() => page.click('button:has-text("Export Inventory (CSV)")').catch(() => {}))
            ]);
            const dlPath2 = path.join(REPORT_DIR, 'inventory_report.csv');
            await download2.saveAs(dlPath2);
        } catch (e) {
            consoleMessages.push('No inventory download captured: ' + (e.message || e));
        }

        // Settings
        await page.goto(BASE + '/admin/settings', { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        // Update store name
        const storeInput = page.locator('input').first();
        if (await storeInput.count()) {
            await storeInput.fill('TechTrack Demo');
            await page.click('button:has-text("Save")').catch(() => {});
            await page.waitForTimeout(300);
        }
        await page.screenshot({ path: path.join(REPORT_DIR, 'settings.png'), fullPage: true });

        // Save logs
        fs.writeFileSync(path.join(REPORT_DIR, 'console.log'), consoleMessages.join('\n') + '\n');
        fs.writeFileSync(path.join(REPORT_DIR, 'dialogs.log'), dialogs.join('\n') + '\n');

        console.log('UI checks complete. Reports saved to:', REPORT_DIR);
    } catch (err) {
        console.error('UI check encountered an error:', err);
        fs.writeFileSync(path.join(REPORT_DIR, 'error.log'), String(err));
    } finally {
        await browser.close();
    }
})();