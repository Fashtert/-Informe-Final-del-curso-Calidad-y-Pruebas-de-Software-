const { test, expect } = require('@playwright/test');
// Pruebas de solo lectura: no se completan compras ni se envían datos personales.
test.describe('Plaza Vea Online - flujos críticos', () => {
  test('CP-F-01 buscar un producto existente', async ({ page }) => {
    await page.goto('/');
    const t0 = Date.now();
    await page.getByPlaceholder(/buscar/i).fill('leche');
    await page.keyboard.press('Enter');
    await expect(page.locator('[class*="product"]').first()).toBeVisible();
    console.log(`CP-NF-02 tiempo búsqueda: ${(Date.now() - t0) / 1000}s`);
  });
  test('CP-F-02 buscar un producto inexistente', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder(/buscar/i).fill('xqzwvk98765');
    await page.keyboard.press('Enter');
    await expect(page.getByText(/no encontr|sin resultados|no hay/i).first()).toBeVisible();
  });
  test('CP-F-06 abrir detalle de producto', async ({ page }) => {
    await page.goto('/leche');
    await page.locator('a[href$="/p"]').first().click();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByText(/S\/\s?\d/).first()).toBeVisible();
  });
  test('CP-NF-08 interfaz adaptable sin desbordamiento horizontal', async ({ page }) => {
    await page.goto('/');
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(sobra).toBeLessThanOrEqual(1);
  });
});
