import { LISTS, fromTemplate, make, putOnList, today } from "./pantry.js";
import { TEMPLATES } from "./data.js";

const KEY = "vorratpilot.state.v2";
export const defaultSettings = () => ({ onboardingDone: false, theme: "holunder", darkMode: false, highContrast: false, reducedMotion: false, pinHash: null, biometricsEnabled: false, householdId: 1, autoList: true, remind: false, remindMinute: 1020, remindDays: 2 });
export function emptyState() { const s = { settings: defaultSettings() }; for (const k of LISTS) s[k] = []; return s; }
export function loadState() { try { const p = JSON.parse(localStorage.getItem(KEY)); if (p) return { ...emptyState(), ...p, settings: { ...defaultSettings(), ...p.settings } }; } catch {} return emptyState(); }
export const saveState = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const savedRaw = () => localStorage.getItem(KEY);
export const clearState = () => localStorage.removeItem(KEY);

/** Beispiel: ein gefülltes Regal, eine Einkaufsliste und die Bilanz der letzten Monate. */
export function exampleState(settings) {
  const s = emptyState(), T = today(), h = make(s, "households", { name: "Zuhause", personsCount: 2 }).id; s.settings = { ...settings, onboardingDone: true, householdId: h };
  const put = (name, days, quantity, more = {}) => { const t = TEMPLATES.find((x) => x.name === name), v = fromTemplate(t, T); return make(s, "pantryItems", { ...v, householdId: h, createdEpochDay: T - 6, quantity: quantity ?? v.quantity, fullQuantity: more.full ?? quantity ?? v.quantity, ...(days == null ? {} : { expiryEpochDay: T + days }), ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== "full")) }); };
  put("Hähnchenbrust", 1); put("Milch", 5, 0.5, { full: 1, isOpened: true, openedEpochDay: T - 1, minStock: 1 }); put("Champignons", 2); put("Sahne", 3); put("Joghurt", 6, 2); put("Käse in Scheiben", 12); put("Eier", 9, 6, { full: 10, minStock: 4 }); put("Butter", 24); put("Paprika", 4); put("Möhren", 11, 0.75, { full: 1 });
  put("Bananen", 2, 1); put("Äpfel", 13, 1.5, { full: 2 }); put("Tomaten", 3); put("Brot", 2, 1, { full: 1 });
  put("Nudeln", 410, 3, { full: 4, minStock: 2 }); put("Reis", 390, 1, { full: 2 }); put("Haferflocken", 160, 1); put("Mehl", 210, 1); put("Gehackte Tomaten", 520, 4); put("Kichererbsen", 640, 2); put("Kokosmilch", 300, 1); put("Olivenöl", 250, 1); put("Apfelmus", 380, 2);
  put("Zwiebeln", 26, 0.5, { full: 1 }); put("Kartoffeln", 19, 1.5, { full: 2 }); put("Tiefkühl-Erbsen", 240, 2); put("Tiefkühl-Beeren", 180, 1); put("Tiefkühlpizza", 120, 1);
  put("Mineralwasser", 330, 27); put("Knäckebrot", 200, 3); put("Thunfisch", 700, 5); put("Kidneybohnen", 760, 6); put("Nüsse", 95, 3); put("Rapsöl", 240, 1);
  putOnList(s, "Haferflocken", { quantity: 2 }); putOnList(s, "Gurke"); putOnList(s, "Mozzarella", { quantity: 2, notes: "für Freitag" }); putOnList(s, "Kaffee"); putOnList(s, "Zitronen", { isChecked: true });
  const log = (back, name, outcome = "CONSUMED_SAVED", part = 1) => { const t = TEMPLATES.find((x) => x.name === name), q = t.quantity * part; make(s, "rescueEvents", { householdId: h, itemName: name, category: t.category, quantity: q, unit: t.unit, estimatedValueEuro: Math.round(t.price * q * 100) / 100, estimatedGrams: Math.round(t.grams * q), outcome, eventEpochDay: T - back }); };
  const eaten = ["Joghurt", "Brot", "Milch", "Hackfleisch", "Paprika", "Gurke", "Quark", "Käse in Scheiben", "Lachsfilet", "Bananen", "Salat", "Eier", "Nudeln", "Brokkoli", "Mozzarella"]; for (let d = 1, n = 0; d < 170; d += 2 + (n % 3), n++) log(d, eaten[(n * 4) % eaten.length]);
  for (const [d, n] of [[12, "Salat"], [38, "Bananen"], [47, "Sahne"], [66, "Salat"], [74, "Brot"], [98, "Joghurt"], [104, "Salat"], [127, "Hackfleisch"], [133, "Brot"], [151, "Kochschinken"], [158, "Tomaten"]]) log(d, n, "WASTED"); log(20, "Kidneybohnen", "DONATED"); return s;
}
