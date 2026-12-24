/**
 * VorratPilot iOS - Offline Domain Engine
 * 1:1 port of FreshnessCalculator, BbkEmergencyCalculator, GermanPantryOcrParser,
 * RecipeCatalog, CsvPantryExporter, BackupManager (VORRATPILOT_ENC_V1).
 * Copyright (c) 2026 Andrej Uvalic. Alle Rechte vorbehalten.
 */

export const STORAGE_ZONES = {
  FRIDGE: { id: "FRIDGE", label: "Kühlschrank", shortLabel: "Kühlschrank", tempHint: "4–7 °C" },
  FREEZER: { id: "FREEZER", label: "Gefrierfach", shortLabel: "Tiefkühl", tempHint: "-18 °C" },
  PANTRY: { id: "PANTRY", label: "Vorratskammer", shortLabel: "Vorrat", tempHint: "Trocken & kühl" },
  FRUIT_BASKET: { id: "FRUIT_BASKET", label: "Obst & Gemüse", shortLabel: "Frisch", tempHint: "Raum/Gemüsefach" },
  CELLAR: { id: "CELLAR", label: "Keller / Abstellraum", shortLabel: "Keller", tempHint: "10–15 °C" },
  HOUSEHOLD: { id: "HOUSEHOLD", label: "Haushalt & Drogerie", shortLabel: "Haushalt", tempHint: "Trocken" },
  EMERGENCY: { id: "EMERGENCY", label: "BBK-Notvorrat", shortLabel: "Notvorrat", tempHint: "Langzeitlager" },
};

export const FOOD_CATEGORIES = {
  PRODUCE: { id: "PRODUCE", label: "Obst & Gemüse", aisleOrder: 1 },
  BAKERY: { id: "BAKERY", label: "Brot & Gebäck", aisleOrder: 2 },
  DAIRY: { id: "DAIRY", label: "Milch, Käse & Eier", aisleOrder: 3 },
  MEAT_FISH: { id: "MEAT_FISH", label: "Fleisch, Wurst & Fisch", aisleOrder: 4 },
  GRAINS: { id: "GRAINS", label: "Nudeln, Reis & Getreide", aisleOrder: 5 },
  CANNED: { id: "CANNED", label: "Konserven & Gläser", aisleOrder: 6 },
  SPICES_OILS: { id: "SPICES_OILS", label: "Öle, Soßen & Gewürze", aisleOrder: 7 },
  FROZEN: { id: "FROZEN", label: "Tiefkühlkost", aisleOrder: 8 },
  BEVERAGES: { id: "BEVERAGES", label: "Getränke & Wasser", aisleOrder: 9 },
  SNACKS: { id: "SNACKS", label: "Snacks, Nüsse & Süßes", aisleOrder: 10 },
  HOUSEHOLD: { id: "HOUSEHOLD", label: "Haushalt & Drogerie", aisleOrder: 11 },
  OTHER: { id: "OTHER", label: "Sonstiges", aisleOrder: 12 },
};

export const EXPIRY_TYPES = {
  MHD: { id: "MHD", label: "MHD" },
  VERBRAUCHSDATUM: { id: "VERBRAUCHSDATUM", label: "Verbrauchsdatum" },
  KEIN_MHD: { id: "KEIN_MHD", label: "Ohne MHD" },
};

export const ITEM_UNITS = {
  STUECK: { id: "STUECK", label: "Stück", shortLabel: "Stk.", defaultGramsPerUnit: 120 },
  PACKUNG: { id: "PACKUNG", label: "Packung", shortLabel: "Pck.", defaultGramsPerUnit: 400 },
  GRAMM: { id: "GRAMM", label: "Gramm", shortLabel: "g", defaultGramsPerUnit: 1 },
  KILOGRAMM: { id: "KILOGRAMM", label: "Kilogramm", shortLabel: "kg", defaultGramsPerUnit: 1000 },
  MILLILITER: { id: "MILLILITER", label: "Milliliter", shortLabel: "ml", defaultGramsPerUnit: 1 },
  LITER: { id: "LITER", label: "Liter", shortLabel: "L", defaultGramsPerUnit: 1000 },
  DOSE: { id: "DOSE", label: "Dose", shortLabel: "Dose", defaultGramsPerUnit: 400 },
  GLAS: { id: "GLAS", label: "Glas", shortLabel: "Glas", defaultGramsPerUnit: 350 },
  FLASCHE: { id: "FLASCHE", label: "Flasche", shortLabel: "Fl.", defaultGramsPerUnit: 1000 },
  BUND: { id: "BUND", label: "Bund", shortLabel: "Bund", defaultGramsPerUnit: 150 },
};

export const FRESHNESS_STATUS = {
  EXPIRED: { id: "EXPIRED", label: "Abgelaufen", priority: 0 },
  CRITICAL: { id: "CRITICAL", label: "Kritisch (≤ 3 T.)", priority: 1 },
  SOON: { id: "SOON", label: "Bald fällig (≤ 14 T.)", priority: 2 },
  FRESH: { id: "FRESH", label: "Frisch", priority: 3 },
  NO_EXPIRY: { id: "NO_EXPIRY", label: "Ohne MHD", priority: 4 },
};

export const BBK_GROUPS = {
  NONE: { id: "NONE", label: "Kein Notvorrat", unitLabel: "", targetPerPerson10Days: 0 },
  WATER: { id: "WATER", label: "Getränke & Wasser", unitLabel: "L", targetPerPerson10Days: 20.0 },
  GRAINS: { id: "GRAINS", label: "Getreide, Brot, Nudeln, Reis", unitLabel: "kg", targetPerPerson10Days: 3.5 },
  VEGETABLES: { id: "VEGETABLES", label: "Gemüse & Hülsenfrüchte", unitLabel: "kg", targetPerPerson10Days: 4.0 },
  FRUIT_NUTS: { id: "FRUIT_NUTS", label: "Obst & Nüsse", unitLabel: "kg", targetPerPerson10Days: 2.5 },
  DAIRY: { id: "DAIRY", label: "Milch & Milchprodukte", unitLabel: "kg", targetPerPerson10Days: 2.6 },
  PROTEIN: { id: "PROTEIN", label: "Fisch, Fleisch & Eier", unitLabel: "kg", targetPerPerson10Days: 1.5 },
  FATS: { id: "FATS", label: "Fette & Öle", unitLabel: "kg", targetPerPerson10Days: 0.357 },
};

export const PANTRY_TEMPLATES = [
  { name: "Vollmilch / H-Milch", keywords: ["milch", "h-milch", "vollmilch"], category: "DAIRY", zone: "FRIDGE", unit: "LITER", bbkGroup: "DAIRY", openedDays: 4, defaultPrice: 1.19 },
  { name: "Eier (Freiland)", keywords: ["eier", "ei"], category: "DAIRY", zone: "FRIDGE", unit: "STUECK", bbkGroup: "PROTEIN", openedDays: 0, defaultPrice: 2.99 },
  { name: "Spaghetti / Nudeln", keywords: ["nudeln", "spaghetti", "penne", "pasta"], category: "GRAINS", zone: "PANTRY", unit: "GRAMM", bbkGroup: "GRAINS", openedDays: 0, defaultPrice: 1.29 },
  { name: "Basmati-Reis", keywords: ["reis", "basmati", "jasminreis"], category: "GRAINS", zone: "PANTRY", unit: "KILOGRAMM", bbkGroup: "GRAINS", openedDays: 0, defaultPrice: 2.49 },
  { name: "Haferflocken", keywords: ["haferflocken", "hafer"], category: "GRAINS", zone: "PANTRY", unit: "GRAMM", bbkGroup: "GRAINS", openedDays: 0, defaultPrice: 0.89 },
  { name: "Gehackte Tomaten (Dose)", keywords: ["tomaten", "passata"], category: "CANNED", zone: "PANTRY", unit: "DOSE", bbkGroup: "VEGETABLES", openedDays: 3, defaultPrice: 0.99 },
  { name: "Mineralwasser still", keywords: ["wasser", "mineralwasser"], category: "BEVERAGES", zone: "EMERGENCY", unit: "LITER", bbkGroup: "WATER", openedDays: 0, defaultPrice: 0.69 },
  { name: "Rinderhackfleisch", keywords: ["hackfleisch", "hack"], category: "MEAT_FISH", zone: "FRIDGE", unit: "GRAMM", bbkGroup: "NONE", openedDays: 1, defaultPrice: 4.99 },
  { name: "Olivenöl / Rapsöl", keywords: ["olivenöl", "rapsöl", "öl"], category: "SPICES_OILS", zone: "PANTRY", unit: "MILLILITER", bbkGroup: "FATS", openedDays: 0, defaultPrice: 5.49 },
  { name: "Linsen / Bohnen (Dose)", keywords: ["linsen", "bohnen", "kichererbsen"], category: "CANNED", zone: "PANTRY", unit: "DOSE", bbkGroup: "VEGETABLES", openedDays: 3, defaultPrice: 1.19 },
  { name: "Naturjoghurt", keywords: ["joghurt", "quark"], category: "DAIRY", zone: "FRIDGE", unit: "GRAMM", bbkGroup: "DAIRY", openedDays: 4, defaultPrice: 1.39 },
  { name: "Äpfel / Obst", keywords: ["äpfel", "apfel", "bananen"], category: "PRODUCE", zone: "FRUIT_BASKET", unit: "KILOGRAMM", bbkGroup: "FRUIT_NUTS", openedDays: 0, defaultPrice: 2.49 },
];

export const BUILTIN_RECIPES = [
  { id: "r1", title: "Schnelle Pasta Pomodoro", minutes: 15, ingredients: ["nudeln", "tomaten", "olivenöl"], note: "Perfekt zum Retten von Tomaten & offenen Nudeln." },
  { id: "r2", title: "Cremige Pfannkuchen / Eierkuchen", minutes: 20, ingredients: ["milch", "eier", "mehl"], note: "Rettet angebrochene Milch & bald ablaufende Eier." },
  { id: "r3", title: "Herzhafte Bolognese-Pfanne", minutes: 25, ingredients: ["hackfleisch", "tomaten", "nudeln"], note: "Ideal bei Verbrauchsdatum von Hackfleisch." },
  { id: "r4", title: "Linsen-Gemüse-Curry mit Reis", minutes: 25, ingredients: ["linsen", "reis", "tomaten"], note: "Sättigend aus der Vorratskammer." },
  { id: "r5", title: "Overnight Oats / Joghurt-Bowl", minutes: 5, ingredients: ["haferflocken", "milch", "joghurt", "äpfel"], note: "Schnelles Frühstück gegen Verschwendung." },
];

export const ACCENT_THEMES = [
  { id: "emerald", name: "Frische-Smaragd", primary: "#22C55E", secondary: "#16A34A" },
  { id: "mint", name: "Kräuter-Minze", primary: "#34D399", secondary: "#059669" },
  { id: "amber", name: "Ernte-Gold", primary: "#F59E0B", secondary: "#D97706" },
  { id: "sky", name: "Kühl-Blau", primary: "#38BDF8", secondary: "#0284C7" },
];

export const CO2_KG_PER_KG_FOOD_ESTIMATE = 2.5;

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function epochDayFromDate(d = new Date()) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

export function epochDayFromIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
  if (!m) return null;
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
}

export function isoFromEpochDay(day) {
  if (day == null) return "";
  const d = new Date(day * 86400000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function formatDateDe(day) {
  if (day == null) return "–";
  const d = new Date(day * 86400000);
  return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`;
}

export function formatDe(val, dec = 2) {
  return Number(val || 0).toFixed(dec).replace(".", ",");
}

export function formatEur(val) {
  return `${formatDe(val, 2)} €`;
}

// =========================================================================
// FreshnessCalculator (1:1 port of FreshnessCalculator.kt)
// =========================================================================

export function estimateGrams(item) {
  if (item.weightGramsPerUnit > 0) return (item.quantity || 0) * item.weightGramsPerUnit;
  const u = ITEM_UNITS[item.unit] || ITEM_UNITS.STUECK;
  return (item.quantity || 0) * u.defaultGramsPerUnit;
}

export function evaluateItem(item, todayEpochDay = epochDayFromDate()) {
  const mhdDay = item.expiryType === "KEIN_MHD" ? null : (item.expiryEpochDay ?? null);
  const openedLimitDay = (item.isOpened && item.openedEpochDay != null && (item.openedShelfLifeDays || 0) > 0)
    ? item.openedEpochDay + item.openedShelfLifeDays
    : null;

  let effectiveDay = mhdDay;
  let isShortenedByOpened = false;
  if (openedLimitDay != null && (mhdDay == null || openedLimitDay < mhdDay)) {
    effectiveDay = openedLimitDay;
    isShortenedByOpened = true;
  }

  let daysRemaining = null;
  let status = "NO_EXPIRY";
  if (effectiveDay != null) {
    daysRemaining = effectiveDay - todayEpochDay;
    if (daysRemaining < 0) status = "EXPIRED";
    else if (daysRemaining <= 3) status = "CRITICAL";
    else if (daysRemaining <= 14) status = "SOON";
    else status = "FRESH";
  }

  const isLowStock = (item.minStockQuantity || 0) > 0 && (item.quantity || 0) <= item.minStockQuantity;
  const totalValueEuro = (item.purchasePriceEuro || 0) * Math.max(1, item.unit === "GRAMM" || item.unit === "MILLILITER" ? 1 : (item.quantity || 0));

  return {
    effectiveExpiryEpochDay: effectiveDay,
    daysRemaining,
    status,
    isShortenedByOpened,
    isLowStock,
    totalValueEuro,
    estimatedGrams: estimateGrams(item),
  };
}

export function computeCockpitMetrics(items, rescueEvents = [], todayEpochDay = epochDayFromDate()) {
  const active = (items || []).filter((i) => !i.deletedAtEpochDay && (i.quantity || 0) > 0);
  let expiredCount = 0, criticalCount = 0, soonCount = 0, freshCount = 0, lowStockCount = 0, totalValueEuro = 0;

  for (const item of active) {
    const info = evaluateItem(item, todayEpochDay);
    totalValueEuro += info.totalValueEuro;
    if (info.isLowStock) lowStockCount++;
    if (info.status === "EXPIRED") expiredCount++;
    else if (info.status === "CRITICAL") criticalCount++;
    else if (info.status === "SOON") soonCount++;
    else freshCount++;
  }

  let freshnessScore = 100;
  if (active.length > 0) {
    const penalty = expiredCount * 18 + criticalCount * 7 + soonCount * 2;
    freshnessScore = Math.max(0, Math.min(100, Math.round(100 - (penalty / active.length) * 3)));
  }

  const savedEvents = (rescueEvents || []).filter((e) => e.outcome === "CONSUMED_SAVED" || e.outcome === "DONATED");
  const wastedEvents = (rescueEvents || []).filter((e) => e.outcome === "WASTED");
  const savedEuro = savedEvents.reduce((a, e) => a + (e.estimatedValueEuro || 0), 0);
  const wastedEuro = wastedEvents.reduce((a, e) => a + (e.estimatedValueEuro || 0), 0);
  const savedKg = savedEvents.reduce((a, e) => a + ((e.estimatedGrams || 0) / 1000), 0);
  const savedCo2Kg = savedKg * CO2_KG_PER_KG_FOOD_ESTIMATE;
  const totalOutcomeCount = savedEvents.length + wastedEvents.length;
  const rescueRatePercent = totalOutcomeCount > 0 ? Math.round((savedEvents.length / totalOutcomeCount) * 100) : 100;

  return {
    activeCount: active.length,
    expiredCount,
    criticalCount,
    soonCount,
    freshCount,
    lowStockCount,
    totalValueEuro,
    freshnessScore,
    savedEuro,
    wastedEuro,
    savedKg,
    savedCo2Kg,
    rescueRatePercent,
  };
}

export function simulateWasteReduction(personsCount, reductionPercent) {
  const persons = Math.max(1, Number(personsCount) || 1);
  const pct = Math.max(0, Math.min(100, Number(reductionPercent) || 0));
  // German UBA average: ~78 kg & ~235 € food waste per person/year
  const savedKgPerYear = persons * 78.0 * (pct / 100.0);
  const savedEuroPerYear = persons * 235.0 * (pct / 100.0);
  const savedCo2KgPerYear = savedKgPerYear * CO2_KG_PER_KG_FOOD_ESTIMATE;
  return { persons, reductionPercent: pct, savedKgPerYear, savedEuroPerYear, savedCo2KgPerYear };
}

// =========================================================================
// BbkEmergencyCalculator (1:1 port of BbkEmergencyCalculator.kt)
// =========================================================================

const RELEVANT_BBK = ["WATER", "GRAINS", "VEGETABLES", "FRUIT_NUTS", "DAIRY", "PROTEIN", "FATS"];

export function evaluateBbkReadiness(items, personsCount = 1, targetDays = 10) {
  const persons = Math.max(1, Math.round(personsCount));
  const days = Math.max(1, Math.min(30, Math.round(targetDays)));
  const scale = persons * (days / 10.0);
  const active = (items || []).filter((i) => !i.deletedAtEpochDay && (i.quantity || 0) > 0 && i.bbkGroup && i.bbkGroup !== "NONE");

  const groups = RELEVANT_BBK.map((gid) => {
    const g = BBK_GROUPS[gid];
    const target = g.targetPerPerson10Days * scale;
    const currentGramsOrMl = active.filter((i) => i.bbkGroup === gid).reduce((a, i) => a + estimateGrams(i), 0);
    const currentAmount = currentGramsOrMl / 1000.0;
    const percent = target <= 0 ? 100 : Math.max(0, Math.min(100, Math.round((currentAmount / target) * 100)));
    const missingAmount = Math.max(0, target - currentAmount);
    return { group: gid, label: g.label, unitLabel: g.unitLabel, currentAmount, targetAmount: target, percent, missingAmount };
  });

  const overallPercent = groups.length ? Math.round(groups.reduce((a, g) => a + g.percent, 0) / groups.length) : 0;
  return { personsCount: persons, targetDays: days, overallPercent, groups };
}

// =========================================================================
// GermanPantryOcrParser (1:1 port of GermanPantryOcrParser.kt)
// =========================================================================

export function parsePantryOcrText(rawText, todayEpochDay = epochDayFromDate()) {
  const cleaned = String(rawText || "").trim();
  if (!cleaned) {
    return {
      rawText: String(rawText || ""),
      detectedExpiryEpochDay: null,
      detectedExpiryType: null,
      detectedPriceEuro: null,
      detectedWeightGrams: null,
      detectedUnit: null,
      detectedQuantity: null,
      detectedBarcode: null,
      suggestedTemplate: null,
      suggestedName: null,
    };
  }

  const lower = cleaned.toLowerCase();
  let detectedExpiryType = null;
  if (lower.includes("zu verbrauchen bis") || lower.includes("verbrauchen bis")) detectedExpiryType = "VERBRAUCHSDATUM";
  else if (lower.includes("mhd") || lower.includes("mindestens haltbar") || lower.includes("best before") || lower.includes("exp")) detectedExpiryType = "MHD";

  let detectedExpiryEpochDay = null;
  const fullM = /(?<!\d)(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})(?!\d)/.exec(cleaned);
  if (fullM) {
    const d = Number(fullM[1]), m = Number(fullM[2]);
    let y = Number(fullM[3]);
    if (y < 100) y += 2000;
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      detectedExpiryEpochDay = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    }
  } else {
    const myM = /(?:mhd|haltbar(?:\s+bis)?|exp|bb|best\s+before)?[:\s]*(\d{1,2})[./-](\d{2,4})(?!\d)/i.exec(cleaned);
    if (myM) {
      const m = Number(myM[1]);
      let y = Number(myM[2]);
      if (y < 100) y += 2000;
      if (m >= 1 && m <= 12 && y >= 2020 && y <= 2050) {
        // End of month
        const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
        detectedExpiryEpochDay = Math.floor(Date.UTC(y, m - 1, lastDay) / 86400000);
      }
    }
  }

  if (!detectedExpiryType && detectedExpiryEpochDay != null) detectedExpiryType = "MHD";

  let detectedPriceEuro = null;
  const prM = /(?:€|eur)\s*(\d{1,3})[,.](\d{2})|(\d{1,3})[,.](\d{2})\s*(?:€|eur)/i.exec(cleaned);
  if (prM) {
    const whole = prM[1] ?? prM[3], frac = prM[2] ?? prM[4];
    detectedPriceEuro = Number(`${whole}.${frac}`);
  }

  let detectedWeightGrams = null, detectedUnit = null, detectedQuantity = null;
  const wM = /(\d+(?:[,.]\d+)?)\s*(kg|g|ml|l)\b/i.exec(cleaned);
  if (wM) {
    const val = Number(wM[1].replace(",", "."));
    const u = wM[2].toLowerCase();
    if (u === "kg") { detectedWeightGrams = val * 1000; detectedUnit = "KILOGRAMM"; detectedQuantity = val; }
    else if (u === "g") { detectedWeightGrams = val; detectedUnit = "GRAMM"; detectedQuantity = val; }
    else if (u === "l") { detectedWeightGrams = val * 1000; detectedUnit = "LITER"; detectedQuantity = val; }
    else if (u === "ml") { detectedWeightGrams = val; detectedUnit = "MILLILITER"; detectedQuantity = val; }
  }

  const eanM = /(?<!\d)(\d{8}|\d{13})(?!\d)/.exec(cleaned);
  const detectedBarcode = eanM ? eanM[1] : null;

  const suggestedTemplate = PANTRY_TEMPLATES.find((t) => t.keywords.some((kw) => lower.includes(kw))) || null;
  const suggestedName = suggestedTemplate ? suggestedTemplate.name : (cleaned.split(/\r?\n/)[0].slice(0, 48) || null);

  return {
    rawText: cleaned,
    detectedExpiryEpochDay,
    detectedExpiryType,
    detectedPriceEuro,
    detectedWeightGrams,
    detectedUnit,
    detectedQuantity,
    detectedBarcode,
    suggestedTemplate,
    suggestedName,
  };
}

// =========================================================================
// RecipeCatalog (1:1 port of RecipeCatalog.kt)
// =========================================================================

export function matchRecipes(items, customRecipes = [], todayEpochDay = epochDayFromDate()) {
  const active = (items || []).filter((i) => !i.deletedAtEpochDay && (i.quantity || 0) > 0);
  const evaluated = active.map((i) => ({ item: i, info: evaluateItem(i, todayEpochDay), nameLower: (i.name || "").toLowerCase() }));
  const allRecipes = [...BUILTIN_RECIPES, ...(customRecipes || [])];

  return allRecipes.map((r) => {
    let matchedCount = 0;
    let rescuedCriticalCount = 0;
    const ingredients = r.ingredients || [];
    for (const ing of ingredients) {
      const needle = String(ing).toLowerCase();
      const hit = evaluated.find((e) => e.nameLower.includes(needle));
      if (hit) {
        matchedCount++;
        if (hit.info.status === "EXPIRED" || hit.info.status === "CRITICAL" || hit.info.status === "SOON") {
          rescuedCriticalCount++;
        }
      }
    }
    const coveragePercent = ingredients.length ? Math.round((matchedCount / ingredients.length) * 100) : 0;
    const score = rescuedCriticalCount * 40 + coveragePercent;
    return { recipe: r, matchedCount, totalIngredients: ingredients.length, rescuedCriticalCount, coveragePercent, score };
  }).sort((a, b) => b.score - a.score);
}

// =========================================================================
// CSV Exporter & AES-256-GCM BackupManager (VORRATPILOT_ENC_V1)
// =========================================================================

function csvEsc(v) {
  const s = String(v ?? "");
  return (s.includes(";") || s.includes('"') || s.includes("\n")) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildPantryCsv(items, todayEpochDay = epochDayFromDate()) {
  const header = "Name;Marke;Kategorie;Lagerort;Menge;Einheit;Status;Effektives_MHD;MHD_Typ;Angebrochen;Einzelpreis_EUR;Gesamtwert_EUR;BBK_Gruppe;Notizen";
  const rows = (items || []).filter((i) => !i.deletedAtEpochDay).map((item) => {
    const ev = evaluateItem(item, todayEpochDay);
    return [
      csvEsc(item.name),
      csvEsc(item.brand || ""),
      csvEsc(FOOD_CATEGORIES[item.category]?.label || item.category || ""),
      csvEsc(STORAGE_ZONES[item.storageZone]?.label || item.storageZone || ""),
      formatDe(item.quantity, 2),
      csvEsc(ITEM_UNITS[item.unit]?.shortLabel || item.unit || ""),
      csvEsc(FRESHNESS_STATUS[ev.status]?.label || ev.status),
      csvEsc(formatDateDe(ev.effectiveExpiryEpochDay)),
      csvEsc(EXPIRY_TYPES[item.expiryType]?.label || item.expiryType || "MHD"),
      item.isOpened ? "Ja" : "Nein",
      formatDe(item.purchasePriceEuro || 0, 2),
      formatDe(ev.totalValueEuro, 2),
      csvEsc(BBK_GROUPS[item.bbkGroup]?.label || "Kein Notvorrat"),
      csvEsc(item.notes || ""),
    ].join(";");
  });
  return "\uFEFF" + [header, ...rows].join("\n") + "\n";
}

const VP_ENC_FORMAT = "VORRATPILOT_ENC_V1";
const VP_ITER = 120000;

function bytesToB64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function deriveKey(password, salt, iterations = VP_ITER) {
  const base = await globalThis.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return globalThis.crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export function encodePlainBackup(snapshot) {
  return JSON.stringify({
    version: 1,
    app: "VorratPilot",
    households: snapshot.households || [],
    pantryItems: snapshot.pantryItems || [],
    shoppingItems: snapshot.shoppingItems || [],
    rescueEvents: snapshot.rescueEvents || [],
    customRecipes: snapshot.customRecipes || [],
  }, null, 2);
}

export function decodePlainBackup(jsonStr) {
  const p = JSON.parse(jsonStr);
  if (!p || !Array.isArray(p.pantryItems)) throw new Error("Ungültiges VorratPilot-Backup.");
  return p;
}

export async function encodeEncryptedBackup(snapshot, password) {
  if (!password || password.length < 6) throw new Error("Passwort muss mindestens 6 Zeichen lang sein.");
  const plain = new TextEncoder().encode(encodePlainBackup(snapshot));
  const salt = new Uint8Array(16), iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(salt);
  globalThis.crypto.getRandomValues(iv);
  const key = await deriveKey(password, salt, VP_ITER);
  const ct = new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return JSON.stringify({ format: VP_ENC_FORMAT, iterations: VP_ITER, saltBase64: bytesToB64(salt), ivBase64: bytesToB64(iv), cipherBase64: bytesToB64(ct) }, null, 2);
}

export async function decodeEncryptedBackup(envelopeJson, password) {
  const env = JSON.parse(envelopeJson);
  if (env?.format !== VP_ENC_FORMAT) throw new Error("Unbekanntes VorratPilot-Tresorformat.");
  const key = await deriveKey(password, b64ToBytes(env.saltBase64), env.iterations || VP_ITER);
  const plain = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(env.ivBase64) }, key, b64ToBytes(env.cipherBase64));
  return decodePlainBackup(new TextDecoder().decode(plain));
}

export function isEncryptedBackup(text) {
  return String(text || "").includes(VP_ENC_FORMAT);
}

export function hashPin(pin) {
  let h = 2166136261;
  const s = "VP-PIN-v1:" + String(pin || "");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, "0");
}
