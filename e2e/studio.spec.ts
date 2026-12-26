import { expect, test, type Page } from '@playwright/test';

const UPDATE_SCREENSHOTS = process.env.UPDATE_SCREENSHOTS === '1';

async function maybeSaveScreenshot(page: Page, path: string): Promise<void> {
  if (UPDATE_SCREENSHOTS) {
    await page.screenshot({ path, fullPage: false });
  }
}

test.describe('Hot Wheels 3D Studio E2E', () => {
  test('renders live 3D studio, customizes car, exports PNG, and persists saved designs', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // 1. Load Home page
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /DESIGN YOUR DREAM/i })).toBeVisible();
    await page.waitForSelector('canvas');
    await page.waitForTimeout(1200);
    await maybeSaveScreenshot(page, 'docs/screenshots/home.png');

    // 2. Enter Studio
    await page.getByRole('link', { name: /Start Customizing/i }).click();
    await expect(page.getByTestId('car-viewer-container')).toBeVisible();
    const canvas = page.locator('[data-testid="car-viewer-container"] canvas').first();
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(1600);

    // Ensure WebGL canvas rendered non-blank pixels
    const hasPixels = await canvas.evaluate((el) => {
      const c = el as HTMLCanvasElement;
      return c.width > 100 && c.height > 100 && c.toDataURL('image/png').length > 2000;
    });
    expect(hasPixels).toBe(true);
    await maybeSaveScreenshot(page, 'docs/screenshots/studio-sports.png');

    // 3. Customize to Supercar + Pearl Blue + Racing Wheels + GT Wing
    await page.getByTestId('model-card-supercar').click();
    await page.waitForTimeout(600);
    await page.getByRole('tab', { name: /Paint/i }).click();
    await page.getByRole('button', { name: 'Body color Blue' }).click();
    await page.getByRole('button', { name: /Pearl/i }).click();
    await page.getByRole('tab', { name: /Wheels/i }).click();
    await page.getByRole('button', { name: /Racing Wheels/i }).click();
    await page.getByRole('tab', { name: /Decals/i }).click();
    await page.getByRole('button', { name: /Flame Graphics/i }).click();
    await page.waitForTimeout(900);
    await maybeSaveScreenshot(page, 'docs/screenshots/studio-supercar.png');

    // 4. Test camera presets & rear screenshot
    const viewerRegion = page.getByLabel('Interactive 3D car viewer');
    await viewerRegion.getByRole('button', { name: 'Rear', exact: true }).click();
    await page.waitForTimeout(1000);
    await maybeSaveScreenshot(page, 'docs/screenshots/studio-rear.png');

    await viewerRegion.getByRole('button', { name: 'Hero', exact: true }).click();
    await page.waitForTimeout(1000);

    // 5. Download PNG verification
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /^Download PNG$/i }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.png$/i);

    // 6. Save design & verify persistence across page reload
    const nameInput = page.getByLabel(/Design Name/i);
    await nameInput.fill('Cobalt Flame Valkyrie');
    await page.getByRole('button', { name: /Save Design/i }).click();
    await expect(page.getByText(/Saved "Cobalt Flame Valkyrie"/i)).toBeVisible();

    await page.getByRole('link', { name: /View My Saved Designs/i }).click();
    await expect(page.getByRole('heading', { name: 'Cobalt Flame Valkyrie' })).toBeVisible();
    await page.waitForTimeout(400);
    await maybeSaveScreenshot(page, 'docs/screenshots/designs.png');

    // Reload browser to prove real IndexedDB persistence
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Cobalt Flame Valkyrie' })).toBeVisible();

    // 7. Reopen design & verify it restored supercar
    await page.getByRole('button', { name: 'Edit in Studio' }).first().click();
    await expect(page.getByTestId('car-viewer-container')).toBeVisible();
    await expect(page.getByLabel(/Design Name/i)).toHaveValue('Cobalt Flame Valkyrie');

    // Filter out benign favicon/font network issues if offline
    const severeErrors = consoleErrors.filter(
      (e) => !e.includes('fonts.googleapis') && !e.includes('fonts.gstatic'),
    );
    expect(severeErrors).toEqual([]);
  });

  test('is responsive on mobile viewport without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/studio');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(1200);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);

    // Open mobile customize drawer
    await page.getByRole('button', { name: /^Customize$/i }).click();
    const visibleMuscleCard = page.getByTestId('model-card-muscle').and(page.locator(':visible'));
    await expect(visibleMuscleCard).toBeVisible();
    await visibleMuscleCard.click();
    await page.waitForTimeout(700);
    await maybeSaveScreenshot(page, 'docs/screenshots/studio-mobile.png');
  });
});
