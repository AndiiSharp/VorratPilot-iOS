import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  epochDayFromIso,
  evaluateItem,
  computeCockpitMetrics,
  simulateWasteReduction,
  parsePantryOcrText,
  matchRecipes,
  evaluateBbkReadiness,
  encodePlainBackup,
  decodePlainBackup,
  encodeEncryptedBackup,
  decodeEncryptedBackup,
  isEncryptedBackup,
} from "../src-web/domain.js";

const TODAY = epochDayFromIso("2026-12-24");

describe("VorratPilotDomainTests (20 Android unit tests ported 1:1)", () => {
  it("01. freshness_expiredItemDetected", () => {
    const info = evaluateItem({ name: "Milch", expiryEpochDay: TODAY - 2, quantity: 1, unit: "LITER" }, TODAY);
    assert.equal(info.status, "EXPIRED");
    assert.equal(info.daysRemaining, -2);
  });

  it("02. freshness_criticalWithin3Days", () => {
    const info = evaluateItem({ name: "Hackfleisch", expiryEpochDay: TODAY + 2, expiryType: "VERBRAUCHSDATUM", quantity: 500, unit: "GRAMM" }, TODAY);
    assert.equal(info.status, "CRITICAL");
    assert.equal(info.daysRemaining, 2);
  });

  it("03. freshness_soonWithin14Days", () => {
    const info = evaluateItem({ name: "Eier", expiryEpochDay: TODAY + 10, quantity: 6, unit: "STUECK" }, TODAY);
    assert.equal(info.status, "SOON");
  });

  it("04. freshness_freshBeyond14Days", () => {
    const info = evaluateItem({ name: "Nudeln", expiryEpochDay: TODAY + 200, quantity: 500, unit: "GRAMM" }, TODAY);
    assert.equal(info.status, "FRESH");
  });

  it("05. freshness_noExpiryForKeinMhd", () => {
    const info = evaluateItem({ name: "Salz", expiryEpochDay: TODAY - 10, expiryType: "KEIN_MHD", quantity: 1, unit: "PACKUNG" }, TODAY);
    assert.equal(info.status, "NO_EXPIRY");
    assert.equal(info.daysRemaining, null);
  });

  it("06. freshness_openedShortensEffectiveExpiry", () => {
    const info = evaluateItem({ name: "H-Milch", expiryEpochDay: TODAY + 90, isOpened: true, openedEpochDay: TODAY, openedShelfLifeDays: 3, quantity: 1, unit: "LITER" }, TODAY);
    assert.equal(info.isShortenedByOpened, true);
    assert.equal(info.status, "CRITICAL");
    assert.equal(info.daysRemaining, 3);
  });

  it("07. freshness_minStockAlertTriggered", () => {
    const info = evaluateItem({ name: "Haferflocken", quantity: 1, minStockQuantity: 2, unit: "PACKUNG" }, TODAY);
    assert.equal(info.isLowStock, true);
  });

  it("08. cockpitMetrics_emptyPantryHasScore100", () => {
    const m = computeCockpitMetrics([], [], TODAY);
    assert.equal(m.freshnessScore, 100);
    assert.equal(m.activeCount, 0);
  });

  it("09. cockpitMetrics_penalizesExpiredAndTracksRescue", () => {
    const items = [
      { name: "Milch", expiryEpochDay: TODAY - 1, quantity: 1, unit: "LITER", purchasePriceEuro: 1.2 },
      { name: "Reis", expiryEpochDay: TODAY + 100, quantity: 1, unit: "KILOGRAMM", purchasePriceEuro: 2.5 },
    ];
    const events = [
      { outcome: "CONSUMED_SAVED", estimatedValueEuro: 3.5, estimatedGrams: 500 },
      { outcome: "WASTED", estimatedValueEuro: 1.0, estimatedGrams: 200 },
    ];
    const m = computeCockpitMetrics(items, events, TODAY);
    assert.ok(m.freshnessScore < 100);
    assert.equal(m.expiredCount, 1);
    assert.ok(Math.abs(m.savedEuro - 3.5) < 0.01);
    assert.equal(m.rescueRatePercent, 50);
  });

  it("10. wasteReductionSimulator_scalesWithPersonsAndPercent", () => {
    const r1 = simulateWasteReduction(1, 50);
    const r2 = simulateWasteReduction(2, 50);
    assert.ok(Math.abs(r2.savedEuroPerYear - r1.savedEuroPerYear * 2) < 0.01);
    assert.ok(r2.savedCo2KgPerYear > r1.savedCo2KgPerYear);
  });

  it("11. ocrParser_extractsGermanMhdPriceWeightAndTemplate", () => {
    const p = parsePantryOcrText("Bio Vollmilch 1 L\nMHD: 15.01.2027\nPreis 1,49 €\n4012345678901", TODAY);
    assert.equal(p.detectedExpiryType, "MHD");
    assert.equal(p.detectedExpiryEpochDay, epochDayFromIso("2027-01-15"));
    assert.ok(Math.abs(p.detectedPriceEuro - 1.49) < 0.01);
    assert.equal(p.detectedWeightGrams, 1000);
    assert.equal(p.detectedBarcode, "4012345678901");
    assert.ok(p.suggestedTemplate);
  });

  it("12. ocrParser_detectsVerbrauchsdatum", () => {
    const p = parsePantryOcrText("Rinderhackfleisch 500 g\nZu verbrauchen bis 26.12.2026", TODAY);
    assert.equal(p.detectedExpiryType, "VERBRAUCHSDATUM");
    assert.equal(p.detectedExpiryEpochDay, epochDayFromIso("2026-12-26"));
  });

  it("13. ocrParser_supportsMonthYearFormat", () => {
    const p = parsePantryOcrText("Spaghetti 500 g MHD 08/2027", TODAY);
    assert.equal(p.detectedExpiryEpochDay, epochDayFromIso("2027-08-31"));
  });

  it("14. ocrParser_handlesBlankInputSafely", () => {
    const p = parsePantryOcrText("   ", TODAY);
    assert.equal(p.detectedExpiryEpochDay, null);
    assert.equal(p.suggestedName, null);
  });

  it("15. recipeCatalog_prioritizesRecipesRescuingCriticalItems", () => {
    const items = [
      { name: "Rinderhackfleisch", expiryEpochDay: TODAY + 1, quantity: 500, unit: "GRAMM" },
      { name: "Tomaten", expiryEpochDay: TODAY + 2, quantity: 400, unit: "GRAMM" },
      { name: "Nudeln", expiryEpochDay: TODAY + 100, quantity: 500, unit: "GRAMM" },
    ];
    const matches = matchRecipes(items, [], TODAY);
    assert.ok(matches[0].rescuedCriticalCount >= 2);
  });

  it("16. recipeCatalog_includesCustomRecipes", () => {
    const custom = [{ id: "c1", title: "Omas Suppe", minutes: 30, ingredients: ["linsen"], note: "" }];
    const matches = matchRecipes([{ name: "Linsen", expiryEpochDay: TODAY + 1, quantity: 400, unit: "GRAMM" }], custom, TODAY);
    assert.ok(matches.some((m) => m.recipe.id === "c1"));
  });

  it("17. bbkCalculator_evaluatesWaterAndGrainsAccurately", () => {
    const items = [
      { name: "Wasser", quantity: 20, unit: "LITER", bbkGroup: "WATER" },
      { name: "Nudeln", quantity: 3.5, unit: "KILOGRAMM", bbkGroup: "GRAINS" },
    ];
    const rep = evaluateBbkReadiness(items, 1, 10);
    assert.equal(rep.groups.find((g) => g.group === "WATER").percent, 100);
    assert.equal(rep.groups.find((g) => g.group === "GRAINS").percent, 100);
  });

  it("18. bbkCalculator_scalesByPersons", () => {
    const items = [{ name: "Wasser", quantity: 20, unit: "LITER", bbkGroup: "WATER" }];
    const rep = evaluateBbkReadiness(items, 2, 10);
    assert.equal(rep.groups.find((g) => g.group === "WATER").percent, 50);
  });

  it("19. backupManager_plainRoundTripPreservesAllData", () => {
    const snap = { households: [{ id: "h1", name: "Zuhause" }], pantryItems: [{ id: "i1", name: "Milch" }], shoppingItems: [], rescueEvents: [], customRecipes: [] };
    const decoded = decodePlainBackup(encodePlainBackup(snap));
    assert.equal(decoded.pantryItems[0].name, "Milch");
    assert.equal(decoded.households[0].name, "Zuhause");
  });

  it("20. backupManager_encryptedRoundTripAndWrongPasswordFails", async () => {
    const snap = { households: [], pantryItems: [{ id: "i1", name: "Haferflocken" }], shoppingItems: [], rescueEvents: [], customRecipes: [] };
    const enc = await encodeEncryptedBackup(snap, "VorratGeheim2026!");
    assert.equal(isEncryptedBackup(enc), true);
    assert.equal(enc.includes("Haferflocken"), false);
    const dec = await decodeEncryptedBackup(enc, "VorratGeheim2026!");
    assert.equal(dec.pantryItems[0].name, "Haferflocken");
    await assert.rejects(() => decodeEncryptedBackup(enc, "FalschesPasswort"));
  });
});
