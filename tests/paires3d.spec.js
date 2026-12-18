const { test, expect } = require("@playwright/test");
const fs = require("fs"), path = require("path");
const FIXTURE = fs.readFileSync(path.join(__dirname, "fixtures/chaussure-test.glb"));

/* Déclare un modèle pour « deep » dès que drop.js crée window.DROP, sans crochet de test dans le site */
async function avecModele(page, { statut = 200, delai = 0, coeurs } = {}){
  await page.addInitScript(c => {
    if (c) Object.defineProperty(navigator, "hardwareConcurrency", { get: () => c });
    let d; Object.defineProperty(window, "DROP", { configurable: true,
      get: () => d, set: v => { v.MODELES.deep = ["deep-dunk-travis"]; d = v; } });
  }, coeurs);
  await page.route("**/Image/drop/3d/deep-dunk-travis.glb", async r => {
    if (delai) await new Promise(f => setTimeout(f, delai));
    if (statut !== 200) return r.fulfill({ status: statut, body: "" });
    r.fulfill({ status: 200, contentType: "model/gltf-binary", body: FIXTURE });
  });
}
async function allerA(page, id){
  await page.evaluate(id => {
    const pn = document.querySelector(`.panneau.produit[aria-labelledby="p-${id}"]`);
    const s = document.querySelector("#collection"), track = document.querySelector("#track");
    if (document.documentElement.classList.contains("horizontal")) {
      const k = Array.prototype.indexOf.call(track.children, pn), total = s.offsetHeight - innerHeight;
      scrollTo({ top: s.offsetTop + (k / (track.children.length - 1)) * total, behavior: "instant" });
    } else pn.scrollIntoView({ block: "center", behavior: "instant" });
  }, id);
}
const relief = (page, id) => page.locator(`.panneau.produit[aria-labelledby="p-${id}"] .relief`);

test("le premier écran ne charge ni three.js ni modèle", async ({ page }) => {
  await avecModele(page);
  const demandes = [];
  page.on("request", r => demandes.push(r.url()));
  await page.goto("/");
  await page.waitForTimeout(800);
  expect(demandes.filter(u => /three-paires|\.glb/.test(u))).toEqual([]);
});

test("la paire passe en 3D à l'approche", async ({ page }) => {
  await avecModele(page);
  await page.goto("/");
  await allerA(page, "deep");
  const r = relief(page, "deep");
  await expect(r).toHaveClass(/en-3d/, { timeout: 8000 });
  const w = await r.locator("canvas").evaluate(c => c.width);
  expect(w).toBeGreaterThan(0);
});

test("modèle en 404 : la photo reste, sans erreur", async ({ page }) => {
  const erreurs = []; page.on("pageerror", e => erreurs.push(e.message));
  await avecModele(page, { statut: 404 });
  await page.goto("/");
  await allerA(page, "deep");
  await page.waitForTimeout(2500);
  await expect(relief(page, "deep")).not.toHaveClass(/en-3d/);
  await expect(relief(page, "deep").locator(".relief-sujet")).toBeVisible();
  expect(erreurs).toEqual([]);
});

test("modèle lent : la photo reste affichée en attendant", async ({ page }) => {
  await avecModele(page, { delai: 5000 });
  await page.goto("/");
  await allerA(page, "deep");
  await page.waitForTimeout(1500);
  await expect(relief(page, "deep")).not.toHaveClass(/en-3d/);
  await expect(relief(page, "deep").locator(".relief-sujet")).toBeVisible();
});

test("appareil modeste (4 cœurs) : pas de 3D", async ({ page }) => {
  await avecModele(page, { coeurs: 4 });
  await page.goto("/");
  await allerA(page, "deep");
  await page.waitForTimeout(2500);
  await expect(page.locator(".relief canvas")).toHaveCount(0);
});

test("mouvement réduit : pas de 3D", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await avecModele(page);
  await page.goto("/");
  await allerA(page, "deep");
  await page.waitForTimeout(2500);
  await expect(page.locator(".relief canvas")).toHaveCount(0);
});

test("redimensionnement : un seul canevas, à la taille de la paire", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "fenêtre d'ordinateur");
  await avecModele(page);
  await page.goto("/");
  await allerA(page, "deep");
  await expect(relief(page, "deep")).toHaveClass(/en-3d/, { timeout: 8000 });
  await page.setViewportSize({ width: 600, height: 900 });
  await page.waitForTimeout(500);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  await allerA(page, "deep");
  await expect(relief(page, "deep")).toHaveClass(/en-3d/, { timeout: 8000 });
  await page.waitForTimeout(300);
  await expect(page.locator("canvas.paire3d")).toHaveCount(1);
  const [c, s] = await relief(page, "deep").evaluate(r => {
    const a = r.querySelector("canvas.paire3d").getBoundingClientRect(), b = r.querySelector(".boite3d").getBoundingClientRect();
    return [[a.width, a.height], [b.width, b.height]];
  });
  expect(Math.abs(c[0] - s[0])).toBeLessThanOrEqual(2);
  expect(Math.abs(c[1] - s[1])).toBeLessThanOrEqual(2);
});

test("projet.html : la paire passe en 3D", async ({ page }) => {
  await avecModele(page);
  await page.goto("/projet.html?id=deep");
  await expect(page.locator(".relief").first()).toHaveClass(/en-3d/, { timeout: 8000 });
});

test("en 3D, la photo de la boîte vide remplace la photo détourée", async ({ page }) => {
  await avecModele(page);
  await page.goto("/projet.html?id=deep");
  const r = page.locator(".relief").first();
  await expect(r).toHaveClass(/en-3d/, { timeout: 10000 });
  const vide = r.locator("img.relief-vide");
  await expect(vide).toHaveAttribute("src", /deep-dunk-travis-vide\.jpg$/);
  await expect.poll(() => vide.evaluate(e => getComputedStyle(e).opacity)).toBe("1");
  await expect.poll(() => r.locator(".relief-photo").evaluate(e => getComputedStyle(e).opacity)).toBe("0");
});

test("sans 3D, la photo de la boîte vide n'est ni chargée ni visible", async ({ page }) => {
  const demandes = [];
  page.on("request", q => demandes.push(q.url()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projet.html?id=deep");
  await page.waitForTimeout(1500);
  expect(demandes.filter(u => /-vide\.jpg/.test(u))).toEqual([]);
  await expect(page.locator(".relief .relief-photo").first()).toBeVisible();
});
