import { chromium } from '@playwright/test';
const SCRATCHPAD = '/private/tmp/claude-501/-Users-mansi/6ef21986-7d56-4365-8e7d-6c94a5a6b882/scratchpad';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1470, height: 775 } });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(4000);

await page.click('text=View in light mode');
await page.waitForTimeout(2000);
await page.screenshot({ path: `${SCRATCHPAD}/v3-unfocused.png` });

await page.click('text=Click to explore');
await page.waitForTimeout(500);
await page.screenshot({ path: `${SCRATCHPAD}/v3-focused.png` });

// Walk around
for (let i = 0; i < 10; i++) { await page.keyboard.down('w'); await page.waitForTimeout(30); await page.keyboard.up('w'); }
await page.waitForTimeout(200);
await page.keyboard.press('e');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${SCRATCHPAD}/v3-interact.png` });

// Walk to kitchen
for (let i = 0; i < 30; i++) { await page.keyboard.down('d'); await page.waitForTimeout(30); await page.keyboard.up('d'); }
await page.waitForTimeout(200);
await page.keyboard.press('e');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${SCRATCHPAD}/v3-kitchen.png` });

// Walk down to living room
for (let i = 0; i < 25; i++) { await page.keyboard.down('s'); await page.waitForTimeout(30); await page.keyboard.up('s'); }
for (let i = 0; i < 20; i++) { await page.keyboard.down('a'); await page.waitForTimeout(30); await page.keyboard.up('a'); }
await page.waitForTimeout(200);
await page.keyboard.press('e');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${SCRATCHPAD}/v3-living.png` });

// Test chat
await page.click('button:has-text("💬")').catch(() => {});
await page.waitForTimeout(500);
const input = page.locator('input[placeholder*="Ask"]').first();
if (await input.isVisible()) {
  await input.click();
  await input.type('What are Mansi projects?', { delay: 40 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${SCRATCHPAD}/v3-chat.png` });
}

await browser.close();
console.log('Done');
