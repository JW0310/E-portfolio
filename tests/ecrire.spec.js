const { test, expect } = require("@playwright/test");

/* texte que l'on voit : la partie déjà écrite, ou tout le paragraphe s'il n'est pas animé */
const visible = loc => loc.evaluate(p => { const e = p.querySelector(".ecrit"); return e ? e.textContent : p.textContent; });

test("le détail de la première étape s'écrit puis est complet", async ({ page }) => {
  await page.goto("/");
  const p = page.locator("#drops .detail").first();
  const attendu = await page.evaluate(() => CONTENU.parcours[0].detail);
  await p.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  expect((await visible(p)).length).toBeLessThan(attendu.length);
  await expect.poll(() => visible(p), { timeout: 2500 }).toBe(attendu);
});

test("l'écriture ne décale pas la mise en page", async ({ page }) => {
  await page.goto("/");
  const drops = page.locator("#drops");
  await drops.scrollIntoViewIfNeeded();
  const avant = (await drops.boundingBox()).height;
  await page.waitForTimeout(2000);
  const apres = (await drops.boundingBox()).height;
  expect(Math.abs(apres - avant)).toBeLessThanOrEqual(1);
});

test("le texte complet reste lisible par les lecteurs d'écran", async ({ page }) => {
  await page.goto("/");
  const attendu = await page.evaluate(() => CONTENU.parcours[0].detail);
  await expect(page.locator("#drops .detail").first().locator(".sr")).toHaveText(attendu);
});

test("mouvement réduit : texte complet tout de suite", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const p = page.locator("#drops .detail").first();
  await p.scrollIntoViewIfNeeded();
  expect(await visible(p)).toBe(await page.evaluate(() => CONTENU.parcours[0].detail));
});
