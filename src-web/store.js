import { epochDayFromDate } from "./domain.js";
const KEY = "vorratpilot.state.v1";

export function defaultSettings() {
  return { onboardingDone: false, accentTheme: "emerald", pinHash: null, biometricsEnabled: false, privacyScreen: false, remindersEnabled: true, personsCount: 2, targetBbkDays: 10 };
}

export function createDemoData() {
  const t = epochDayFromDate();
  return {
    households: [{ id: "h1", name: "Mein Haushalt", personsCount: 2 }],
    pantryItems: [
      { id: "p1", name: "Bio Vollmilch", brand: "Molkerei Nord", category: "DAIRY", storageZone: "FRIDGE", quantity: 1, unit: "LITER", expiryEpochDay: t + 2, expiryType: "MHD", isOpened: true, openedEpochDay: t - 1, openedShelfLifeDays: 3, purchasePriceEuro: 1.49, bbkGroup: "DAIRY", minStockQuantity: 1, notes: "Angebrochen" },
      { id: "p2", name: "Rinderhackfleisch", brand: "Metzgerei", category: "MEAT_FISH", storageZone: "FRIDGE", quantity: 500, unit: "GRAMM", expiryEpochDay: t + 1, expiryType: "VERBRAUCHSDATUM", isOpened: false, purchasePriceEuro: 4.99, bbkGroup: "NONE", minStockQuantity: 0, notes: "Heute verarbeiten" },
      { id: "p3", name: "Spaghetti Nr. 5", brand: "Barilla", category: "GRAINS", storageZone: "PANTRY", quantity: 3, unit: "PACKUNG", weightGramsPerUnit: 500, expiryEpochDay: t + 320, expiryType: "MHD", isOpened: false, purchasePriceEuro: 1.59, bbkGroup: "GRAINS", minStockQuantity: 2, notes: "" },
      { id: "p4", name: "Gehackte Tomaten", brand: "Mutti", category: "CANNED", storageZone: "PANTRY", quantity: 4, unit: "DOSE", weightGramsPerUnit: 400, expiryEpochDay: t + 450, expiryType: "MHD", isOpened: false, purchasePriceEuro: 1.19, bbkGroup: "VEGETABLES", minStockQuantity: 2, notes: "" },
      { id: "p5", name: "Mineralwasser still", brand: "Quelle", category: "BEVERAGES", storageZone: "EMERGENCY", quantity: 24, unit: "LITER", expiryEpochDay: t + 500, expiryType: "MHD", isOpened: false, purchasePriceEuro: 0.59, bbkGroup: "WATER", minStockQuantity: 12, notes: "Kiste im Keller" },
      { id: "p6", name: "Freilandeier (10er)", brand: "Hofglück", category: "DAIRY", storageZone: "FRIDGE", quantity: 6, unit: "STUECK", expiryEpochDay: t + 8, expiryType: "MHD", isOpened: false, purchasePriceEuro: 0.35, bbkGroup: "PROTEIN", minStockQuantity: 4, notes: "" },
    ],
    shoppingItems: [
      { id: "s1", name: "Haferflocken (kernig)", category: "GRAINS", quantity: 2, unit: "PACKUNG", checked: false },
      { id: "s2", name: "Äpfel Elstar", category: "PRODUCE", quantity: 1, unit: "KILOGRAMM", checked: false },
    ],
    rescueEvents: [
      { id: "e1", itemName: "Naturjoghurt", outcome: "CONSUMED_SAVED", estimatedValueEuro: 1.39, estimatedGrams: 500, epochDay: t - 3 },
      { id: "e2", itemName: "Brotlaib", outcome: "CONSUMED_SAVED", estimatedValueEuro: 3.20, estimatedGrams: 750, epochDay: t - 1 },
    ],
    customRecipes: [],
    settings: { ...defaultSettings(), onboardingDone: true },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { households: [{ id: "h1", name: "Mein Haushalt", personsCount: 2 }], pantryItems: [], shoppingItems: [], rescueEvents: [], customRecipes: [], settings: defaultSettings() };
    const p = JSON.parse(raw);
    return {
      households: p.households || [{ id: "h1", name: "Mein Haushalt", personsCount: 2 }],
      pantryItems: p.pantryItems || [],
      shoppingItems: p.shoppingItems || [],
      rescueEvents: p.rescueEvents || [],
      customRecipes: p.customRecipes || [],
      settings: { ...defaultSettings(), ...(p.settings || {}) },
    };
  } catch {
    return { households: [{ id: "h1", name: "Mein Haushalt", personsCount: 2 }], pantryItems: [], shoppingItems: [], rescueEvents: [], customRecipes: [], settings: defaultSettings() };
  }
}

export function saveState(st) { localStorage.setItem(KEY, JSON.stringify(st)); }
export function resetState() { localStorage.removeItem(KEY); }
