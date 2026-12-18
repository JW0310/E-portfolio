// Banc de test du site : sert la racine du dépôt comme Netlify, puis teste sur ordinateur et sur téléphone.
// Utilise le Google Chrome installé (channel "chrome") : aucun navigateur à télécharger.
const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: ".",
  timeout: 30000,
  fullyParallel: true,
  reporter: "line",
  workers: 2,
  webServer: { command: "node serveur.js 5193", url: "http://127.0.0.1:5193/", reuseExistingServer: true },
  use: { baseURL: "http://127.0.0.1:5193" },
  projects: [
    { name: "bureau", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, channel: "chrome" } },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium", channel: "chrome" } }
  ]
});
