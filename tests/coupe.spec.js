const { test, expect } = require("@playwright/test");

async function allerAuPanneau(page, k){        /* k : index dans la piste (0 = ouverture) */
  await page.evaluate(k => {
    const s = document.querySelector("#collection"), track = document.querySelector("#track");
    const total = s.offsetHeight - innerHeight;
    scrollTo({ top: s.offsetTop + (k / (track.children.length - 1)) * total, behavior: "instant" });
  }, k);
}
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };

test("bureau : une bande de la couleur suivante balaie l'écran entre deux paires", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "collection horizontale");
  await page.goto("/");
  await allerAuPanneau(page, 1); await page.waitForTimeout(700);
  await allerAuPanneau(page, 2);
  const coupe = page.locator("#collection .pin > .coupe");
  await expect(coupe).toHaveClass(/on/, { timeout: 1000 });
  const attendu = rgb(await page.evaluate(() => DROP.COLORIS.superstore.bg));
  await expect(coupe).toHaveCSS("background-color", attendu);
  await expect(coupe).toHaveCSS("pointer-events", "none");
  await expect(coupe).toHaveAttribute("aria-hidden", "true");
});

test("mobile : la bande passe à l'entrée de chaque paire", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "collection verticale");
  await page.goto("/");
  const p2 = page.locator(".panneau.produit").nth(1);
  await p2.scrollIntoViewIfNeeded();
  const coupe = p2.locator(":scope > .coupe");
  await expect(coupe).toHaveClass(/on/, { timeout: 1500 });
  const attendu = rgb(await page.evaluate(() => DROP.COLORIS.superstore.bg));
  await expect(coupe).toHaveCSS("background-color", attendu);
});

test("clavier : le bouton de la troisième fiche reste atteignable et visible", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "clavier");
  await page.goto("/");
  const cible = page.locator('.panneau.produit').nth(2).locator(".btn-fiche");
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press("Tab");
    if (await cible.evaluate(e => e === document.activeElement)) break;
  }
  await expect(cible).toBeFocused();
  await page.waitForTimeout(800);
  const b = await cible.boundingBox();
  expect(b.x).toBeGreaterThanOrEqual(0); expect(b.y).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(1440); expect(b.y + b.height).toBeLessThanOrEqual(900);
});

test("mouvement réduit : aucune bande", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".panneau.produit").nth(1).scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await expect(page.locator(".coupe")).toHaveCount(0);
});
