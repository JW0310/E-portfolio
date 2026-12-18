const { test, expect } = require("@playwright/test");

function surveiller(page){
  const erreurs = [];
  page.on("pageerror", e => erreurs.push(e.message));
  page.on("console", m => { if (m.type() === "error") erreurs.push(m.text()); });
  return erreurs;
}

test("accueil : six paires, aucune erreur console", async ({ page }) => {
  const erreurs = surveiller(page);
  await page.goto("/");
  await expect(page.locator(".produit")).toHaveCount(6);
  await page.waitForTimeout(500);
  expect(erreurs).toEqual([]);
});

test("projet.html?id=deep affiche la paire", async ({ page }) => {
  await page.goto("/projet.html?id=deep");
  await expect(page.locator(".relief").first()).toBeVisible();
});

module.exports = { surveiller };
