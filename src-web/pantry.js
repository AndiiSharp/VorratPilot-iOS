// VorratPilot: Rechenregeln, Datenmodell, Etikett- und Bon-Erkennung, Sicherung (ohne Oberfläche).
import { CATEGORIES, EXPIRY, FOODS, GROUPS, OUTCOMES, RECIPES, TEMPLATES, UNITS, ZONES } from "./data.js";

// ---------- Datum ----------
const DAY = 86400000;
export const today = (n = new Date()) => Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY);
const utc = (d) => new Date(d * DAY);
export const iso = (d) => utc(d).toISOString().slice(0, 10);
export function fromIso(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; const d = Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY; return iso(d) === s ? d : null; }
const f = (d, o) => utc(d).toLocaleDateString("de-DE", { ...o, timeZone: "UTC" });
export const date = (d) => f(d, { day: "2-digit", month: "2-digit", year: "numeric" });
export const dayShort = (d) => utc(d).getUTCDate() + "." + (utc(d).getUTCMonth() + 1) + ".";
export const dayLong = (d) => f(d, { weekday: "long", day: "numeric", month: "long" });
export const monthOf = (d) => utc(d).getUTCFullYear() * 12 + utc(d).getUTCMonth();
export const monthShort = (n) => f(Date.UTC(Math.floor(n / 12), n % 12, 15) / DAY, { month: "short" }).replace(".", "").slice(0, 3);
export const clock = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

// ---------- Zahlen und Texte ----------
export const r3 = (x) => Math.round(x * 1000) / 1000;
export const eur = (x) => (Math.round(x * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
export const plain = (x, n = 2) => (Math.round(x * 10 ** n) / 10 ** n).toLocaleString("de-DE", { maximumFractionDigits: n, useGrouping: false });
export const amount = (q, unit) => plain(q) + " " + UNITS[unit][q === 1 ? 0 : 1];
export const kg = (g) => (g >= 995 ? plain(g / 1000, 1) + " kg" : Math.round(g) + " g");
/** Kleinschrift mit ae, oe, ue, ss, damit Wortgrenzen auch bei Umlauten stimmen. */
export const norm = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");

// ---------- Datenmodell (gleiche Felder wie die Android-App) ----------
export const LISTS = ["households", "pantryItems", "shoppingItems", "rescueEvents", "customRecipes"];
export const DEFAULTS = {
  households: { name: "Zuhause", personsCount: 2, bbkTargetDays: 10, notes: "" },
  pantryItems: { householdId: 1, name: "", brand: "", category: "OTHER", storageZone: "PANTRY", quantity: 1, fullQuantity: 0, unit: "STUECK", minStock: 0, expiryEpochDay: null, expiryType: "MHD", isOpened: false, openedEpochDay: null, openedShelfLifeDays: 3, purchasePriceEuro: 0, weightGramsPerUnit: 0, bbkGroup: "NONE", barcode: "", photoPath: null, notes: "", isPinned: false, createdEpochDay: 0, deletedAtEpochDay: null },
  shoppingItems: { householdId: 1, name: "", category: "OTHER", storageZone: "PANTRY", quantity: 1, unit: "STUECK", estimatedPriceEuro: 0, isChecked: false, sourceHint: "", notes: "", createdEpochDay: 0 },
  rescueEvents: { householdId: 1, itemName: "", category: "OTHER", quantity: 1, unit: "STUECK", estimatedValueEuro: 0, estimatedGrams: 0, outcome: "CONSUMED_SAVED", eventEpochDay: 0 },
  customRecipes: { title: "", ingredientsCsv: "", prepMinutes: 20, servings: 2, steps: "", tags: "Eigenes Rezept" },
};
export function make(state, list, values) { const id = state[list].reduce((a, x) => Math.max(a, x.id), 0) + 1, x = { ...DEFAULTS[list], id, ...values }; state[list].push(x); return x; }
export const home = (state) => state.households.find((h) => h.id === state.settings.householdId) || state.households[0];
const here = (state, list) => { const h = home(state); return h ? state[list].filter((x) => x.householdId === h.id) : []; };
export const items = (state) => here(state, "pantryItems").filter((i) => i.deletedAtEpochDay == null);
export const shopping = (state) => here(state, "shoppingItems");
export const events = (state) => here(state, "rescueEvents");

// ---------- Haltbarkeit ----------
export function fresh(i, now) {
  const a = i.expiryType === "KEIN_MHD" ? null : i.expiryEpochDay, o = i.isOpened && i.openedEpochDay != null && i.openedShelfLifeDays > 0 ? i.openedEpochDay + i.openedShelfLifeDays : null;
  const day = a == null ? o : o == null ? a : Math.min(a, o), left = day == null ? null : day - now;
  return { day, left, byOpening: o != null && day === o && o !== a, status: left == null ? "none" : left < 0 ? "past" : left <= 3 ? "due" : left <= 14 ? "soon" : "fresh" };
}
/** Nach einem Verbrauchsdatum nicht mehr essen. Nach dem Mindesthaltbarkeitsdatum erst prüfen. */
export const unsafe = (i, now) => i.expiryType === "VERBRAUCHSDATUM" && i.expiryEpochDay != null && i.expiryEpochDay < now;
export function leftText(x) { const n = x.left; if (n == null) return "ohne Datum"; if (n < 0) return n === -1 ? "seit gestern drüber" : "seit " + -n + " Tagen drüber"; return n === 0 ? "nur noch heute" : n === 1 ? "bis morgen" : n <= 60 ? "noch " + n + " Tage" : n < 700 ? "noch " + Math.floor(n / 30.4) + " Monate" : "noch " + Math.floor(n / 365) + " Jahre"; }
export const urgent = (state, now, within = 7) => items(state).map((i) => ({ i, f: fresh(i, now) })).filter((x) => x.f.left != null && x.f.left <= within).sort((a, b) => a.f.left - b.f.left || a.i.name.localeCompare(b.i.name));
export const byDate = (now) => (a, b) => (fresh(a, now).left ?? 1e9) - (fresh(b, now).left ?? 1e9) || a.name.localeCompare(b.name);
export const worth = (i) => Math.max(0, i.purchasePriceEuro * i.quantity);
export const grams = (i, q = i.quantity) => Math.max(0, (i.weightGramsPerUnit || UNITS[i.unit][2]) * q);

// ---------- Vorlagen ----------
const words = (s) => norm(s).replace(/[^a-z0-9-]+/g, " ").split(" ").filter((w) => w.length > 2);
const TOKENS = TEMPLATES.map((t) => [t, [...words(t.name).filter((w) => !["scheiben", "gehackte", "passierte", "rote", "tiefkuehl"].includes(w)), ...t.words.split(" ").filter(Boolean)]]);
/** Beste Vorlage zu einem freien Text: ganze Wörter zählen doppelt, Wortanfang und Wortende einfach. */
export function template(text) {
  const w = words(text), n = norm(text).trim(); let best = null, top = 0;
  const exact = TEMPLATES.find((t) => norm(t.name) === n); if (exact) return exact;
  for (const [t, tokens] of TOKENS) for (const k of tokens) for (const x of w) { const s = x === k ? k.length * 2 : k.length >= 4 && (x.startsWith(k) || x.endsWith(k)) ? k.length : 0; if (s > top) { top = s; best = t; } }
  if (best?.name === "Tomaten") { if (/gehackt|dose|stueckig|geschaelt/.test(n)) return TEMPLATES.find((t) => t.name === "Gehackte Tomaten"); if (/passier/.test(n)) return TEMPLATES.find((t) => t.name === "Passierte Tomaten"); }
  return best;
}
export function fromTemplate(t, now) { return { name: t.name, category: t.category, storageZone: t.zone, quantity: t.quantity, unit: t.unit, expiryType: t.type, expiryEpochDay: t.days ? now + t.days : null, openedShelfLifeDays: t.open, purchasePriceEuro: t.price, weightGramsPerUnit: t.grams, bbkGroup: t.group }; }

// ---------- Einräumen, verbrauchen ----------
export function stow(state, v, now) {
  const h = home(state), q = r3(v.quantity || 1), same = items(state).find((i) => norm(i.name) === norm(v.name) && i.unit === v.unit && i.storageZone === v.storageZone && i.expiryEpochDay === (v.expiryEpochDay ?? null) && !i.isOpened && !v.isOpened && !v.photoPath);
  if (same) { const p = v.purchasePriceEuro || same.purchasePriceEuro; same.purchasePriceEuro = r3((worth(same) + p * q) / (same.quantity + q)); same.quantity = r3(same.quantity + q); same.fullQuantity = Math.max(same.fullQuantity, same.quantity); return same; }
  return make(state, "pantryItems", { householdId: h.id, createdEpochDay: now, ...v, quantity: q, fullQuantity: q });
}
export const onList = (state, name) => shopping(state).find((s) => !s.isChecked && norm(s.name) === norm(name));
export function putOnList(state, name, more = {}) {
  const old = onList(state, name); if (old) return old; const t = template(name);
  return make(state, "shoppingItems", { householdId: home(state).id, name, createdEpochDay: today(), ...(t ? { category: t.category, storageZone: t.zone, unit: t.unit, quantity: t.quantity, estimatedPriceEuro: t.price } : {}), ...more });
}
export const stockOf = (state, name) => items(state).filter((i) => norm(i.name) === norm(name)).reduce((a, i) => a + i.quantity, 0);
/** Bucht eine Menge aus. Ist die Mindestmenge unterschritten, kommt der Artikel auf die Einkaufsliste. */
export function consume(state, i, q, outcome, now, auto = true) {
  q = r3(Math.min(i.quantity, Math.max(0, q))); if (!q) return null;
  make(state, "rescueEvents", { householdId: i.householdId, itemName: i.name, category: i.category, quantity: q, unit: i.unit, estimatedValueEuro: Math.round(i.purchasePriceEuro * q * 100) / 100, estimatedGrams: Math.round(grams(i, q)), outcome, eventEpochDay: now });
  i.fullQuantity = Math.max(i.fullQuantity, i.quantity); i.quantity = r3(i.quantity - q); if (i.quantity <= 0) state.pantryItems = state.pantryItems.filter((x) => x !== i);
  const have = stockOf(state, i.name); if (auto && i.minStock > 0 && have < i.minStock && !onList(state, i.name)) return putOnList(state, i.name, { category: i.category, storageZone: i.storageZone, unit: i.unit, quantity: r3(i.minStock - have), estimatedPriceEuro: i.purchasePriceEuro, sourceHint: "geht aus" });
  return null;
}
/** Artikel unter der Mindestmenge, die noch nicht auf der Liste stehen. */
export function low(state) { const seen = new Set(); return items(state).filter((i) => { const k = norm(i.name); if (!(i.minStock > 0) || seen.has(k) || stockOf(state, i.name) >= i.minStock || onList(state, i.name)) return false; seen.add(k); return true; }); }
/** Was öfter verbraucht wurde und gerade fehlt. */
export function habits(state, now) { const n = new Map(); for (const e of events(state)) if (e.outcome !== "WASTED" && e.eventEpochDay > now - 90) { const x = n.get(norm(e.itemName)) || [0, e]; x[0]++; n.set(norm(e.itemName), x); } return [...n.values()].filter(([c, e]) => c >= 2 && !stockOf(state, e.itemName) && !onList(state, e.itemName)).sort((a, b) => b[0] - a[0]).slice(0, 6).map(([, e]) => e); }
export function freeze(i, now) { if (unsafe(i, now)) return false; Object.assign(i, { storageZone: "FREEZER", expiryEpochDay: now + (CATEGORIES[i.category][3] || 90), expiryType: i.expiryType === "KEIN_MHD" ? "MHD" : i.expiryType, isOpened: false, openedEpochDay: null }); return true; }

// ---------- Rezepte ----------
const RE = Object.fromEntries(Object.entries(FOODS).map(([k, [a, b]]) => [k, [new RegExp(a), b ? new RegExp(b) : null]]));
export function matches(food, name) { const n = norm(name), r = RE[food]; if (r) return r[0].test(n) && !r[1]?.test(n); const w = norm(food).trim(); return w.length > 2 && words(n).some((x) => x === w || x.startsWith(w) || w.startsWith(x) && x.length > 4); }
export function recipes(state, now) {
  const have = items(state).filter((i) => !unsafe(i, now) && i.category !== "HOUSEHOLD").sort(byDate(now)), own = state.customRecipes.map((r) => ({ id: "own" + r.id, ownId: r.id, title: r.title, minutes: r.prepMinutes, servings: r.servings, foods: r.ingredientsCsv.split(",").map((x) => x.trim()).filter(Boolean), steps: r.steps.split("\n").map((x) => x.trim()).filter(Boolean) }));
  return [...own, ...RECIPES].map((r) => {
    const used = [], missing = []; for (const food of r.foods) { const i = have.find((x) => matches(food, x.name)); if (i) used.push([food, i]); else missing.push(food); }
    const saves = [...new Set(used.map(([, i]) => i))].filter((i) => { const x = fresh(i, now).left; return x != null && x <= 7; }), pct = r.foods.length ? Math.round((100 * used.length) / r.foods.length) : 0; return { ...r, used, missing, saves, pct, score: pct + (pct >= 40 ? saves.length * 25 : 0) };
  }).sort((a, b) => b.score - a.score || a.missing.length - b.missing.length || a.minutes - b.minutes);
}

// ---------- Notvorrat (Richtwerte des Bundesamts für Bevölkerungsschutz) ----------
/** Zählt nur, was ohne Strom haltbar ist: Kühlschrank und Gefrierfach bleiben außen vor. */
export function emergency(state, now) {
  const h = home(state), k = (Math.max(1, h.personsCount) * h.bbkTargetDays) / 10, list = items(state).filter((i) => i.bbkGroup !== "NONE" && !ZONES[i.storageZone][2] && !(fresh(i, now).left < 0));
  const groups = Object.entries(GROUPS).map(([id, g]) => { const need = g[2] * k, got = list.filter((i) => i.bbkGroup === id).reduce((a, i) => a + grams(i), 0) / 1000; return { id, need, got, pct: Math.min(100, Math.round((100 * got) / need)), miss: Math.max(0, need - got) }; });
  return { groups, pct: Math.round(groups.reduce((a, g) => a + g.pct, 0) / groups.length), days: Math.floor(Math.min(...groups.map((g) => (g.got / g.need) * h.bbkTargetDays))) };
}

// ---------- Bilanz ----------
export function balance(state, now) {
  const l = events(state), sum = (x) => x.reduce((a, e) => a + e.estimatedValueEuro, 0), good = l.filter((e) => e.outcome !== "WASTED"), bad = l.filter((e) => e.outcome === "WASTED"), m = monthOf(now);
  const months = Array.from({ length: 6 }, (_, i) => { const n = m - 5 + i, x = l.filter((e) => monthOf(e.eventEpochDay) === n); return { n, good: sum(x.filter((e) => e.outcome !== "WASTED")), bad: sum(x.filter((e) => e.outcome === "WASTED")) }; });
  const by = new Map(); for (const e of bad) { const x = by.get(norm(e.itemName)) || { name: e.itemName, n: 0, eur: 0 }; x.n++; x.eur += e.estimatedValueEuro; by.set(norm(e.itemName), x); }
  const start = l.length ? Math.min(...l.map((e) => e.eventEpochDay)) : now, last = bad.length ? Math.max(...bad.map((e) => e.eventEpochDay)) : null;
  return { count: l.length, good: sum(good), bad: sum(bad), goodGrams: good.reduce((a, e) => a + e.estimatedGrams, 0), badGrams: bad.reduce((a, e) => a + e.estimatedGrams, 0), rate: l.length ? Math.round((100 * good.length) / l.length) : null, months, top: [...by.values()].sort((a, b) => b.n - a.n || b.eur - a.eur).slice(0, 5), streak: l.length ? now - (last ?? start) : 0 };
}

// ---------- Eingabe wie "2 Milch" oder "500 g Mehl" ----------
export function parseEntry(text) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|liter|x|stk|stück|packung(?:en)?|dosen?|gl[aä]se?r?|flaschen?|bund)?\.?\s+(.+)$/i.exec(text), name = (m ? m[3] : text).trim().slice(0, 60); if (!name) return null;
  const t = template(name), u = norm(m?.[2]), unit = { kg: "KILOGRAMM", g: "GRAMM", ml: "MILLILITER", l: "LITER", liter: "LITER", stk: "STUECK", stueck: "STUECK", bund: "BUND" }[u] || (u.startsWith("pack") ? "PACKUNG" : u.startsWith("dose") ? "DOSE" : u.startsWith("gl") ? "GLAS" : u.startsWith("fla") ? "FLASCHE" : t?.unit || "STUECK");
  return { name: name[0].toUpperCase() + name.slice(1), quantity: m ? Math.max(0.01, Number(m[1].replace(",", "."))) : t?.quantity || 1, unit, category: t?.category || "OTHER", storageZone: t?.zone || "PANTRY", estimatedPriceEuro: t && t.unit === unit ? t.price : 0 };
}

// ---------- Etikett ----------
const DATE = /(?<!\d)(\d{1,2})\s?[./-]\s?(\d{1,2})\s?[./-]\s?(\d{4}|\d{2})(?!\d)/g, MONTH = /(?<![\d./-])(\d{1,2})\s?[./-]\s?(20\d{2}|\d{2})(?![\d./-]|\s?(?:kg|g|ml|l|€|%))/g;
export function readLabel(text, now) {
  const n = norm(text), ok = (d) => d != null && d >= now - 60 && d <= now + 3660, year = (y) => (y.length === 2 ? "20" : "") + y, p = (x) => x.padStart(2, "0");
  let days = [...text.matchAll(DATE)].map((m) => fromIso(year(m[3]) + "-" + p(m[2]) + "-" + p(m[1]))).filter(ok);
  if (!days.length) days = [...text.matchAll(MONTH)].filter((m) => +m[1] >= 1 && +m[1] <= 12).map((m) => { const y = +year(m[2]); return y >= 2024 && y <= 2045 ? Date.UTC(y, +m[1], 0) / DAY : null; }).filter(ok);
  const w = /(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/i.exec(text), size = w ? Number(w[1].replace(",", ".")) * (/^(kg|l)$/i.test(w[2]) ? 1000 : 1) : 0, code = /(?<!\d)(\d{13}|\d{8})(?!\d)/.exec(text.replace(/(\d) (?=\d)/g, "$1"))?.[1] || "";
  const skip = /mhd|haltbar|verbrauchen|zutaten|naehrwert|kuehl|lagern|www|http|eur|€|charge|los-?nr|ean/, name = text.split("\n").map((x) => x.trim()).find((x) => x.length > 2 && x.length < 43 && /[a-zäöü]{3}/i.test(x) && !/\d{1,2}[./]\d{1,2}[./]/.test(x) && !skip.test(norm(x))) || "";
  return { day: days.length ? Math.max(...days) : null, type: /verbrauchen bis/.test(n) ? "VERBRAUCHSDATUM" : "MHD", grams: size >= 5 && size <= 25000 ? size : 0, barcode: code, name, template: template(name) || template(text) };
}

// ---------- Kassenbon ----------
/** Texterkennung liefert Spalten oft einzeln: Ein Preis ohne Text gehört zur Zeile davor. */
export function joinRows(t) { const out = []; for (const l of t.split("\n")) if (out.length && /^\s*(EUR|€)?\s*-?\d+[.,]\d{2}\s*(€|EUR|[AB])?\s*$/i.test(l) && !/\d[.,]\d{2}\s*[AB]?\s*$/.test(out[out.length - 1])) out[out.length - 1] += " " + l.trim(); else out.push(l); return out; }
export function readBon(text) {
  const out = []; for (const line of joinRows(text)) {
    if (/summe|gesamt|zu zahlen|geg\.|gegeben|rueckgeld|mwst|steuer|netto|brutto|datum|uhrzeit|karte|girocard|bar\b|pfand|rabatt|coupon|bon-?nr|tel\.|filiale/.test(norm(line)) && !/karten?offel|barilla/.test(norm(line))) { if (/^\s*(summe|gesamt|zu zahlen)/.test(norm(line))) break; continue; }
    const many = /^\s*(\d{1,2})\s*(?:stk|st|x|\*)\.?\s*(?:x\s*)?(?:à\s*)?(\d+[.,]\d{2})/i.exec(line); if (many && out.length) { const x = out[out.length - 1]; x.quantity = r3(x.quantity * Number(many[1])); continue; }
    const m = /^(.*?[a-zäöüß].*?)\s+(-?\d{1,3}[.,]\d{2})\s*(?:€|EUR)?\s*[A-D1-2]?\s*\*?$/i.exec(line.trim()); if (!m) continue; const price = Number(m[2].replace(",", ".")); if (!(price > 0) || price > 200) continue;
    const raw = m[1].replace(/\s+/g, " ").trim(), t = template(raw), pretty = raw.toLowerCase().replace(/(^|[\s-])([a-zäöü])/g, (_, a, b) => a + b.toUpperCase()); out.push({ raw, template: t, name: t?.name || pretty.slice(0, 50), quantity: t?.quantity || 1, total: price, use: Boolean(t) });
  }
  return out;
}

// ---------- Ausgabe ----------
const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d/.test(s)) s = "'" + s; return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const de = (x) => x.toFixed(2).replace(".", ",");
export const csv = (state, now) => [["Name", "Marke", "Art", "Ort", "Menge", "Einheit", "Haltbar bis", "Datumsart", "Offen", "Wert in Euro", "Notiz"], ...items(state).sort(byDate(now)).map((i) => { const x = fresh(i, now); return [i.name, i.brand, CATEGORIES[i.category][0], ZONES[i.storageZone][0], plain(i.quantity), UNITS[i.unit][0], x.day == null ? "" : date(x.day), x.byOpening ? "Nach dem Öffnen" : EXPIRY[i.expiryType], i.isOpened ? "ja" : "nein", de(worth(i)), i.notes]; })].map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";
export function listText(state) { const l = shopping(state).filter((s) => !s.isChecked); return "Einkaufsliste\n" + Object.keys(CATEGORIES).flatMap((c) => { const x = l.filter((s) => s.category === c); return x.length ? ["", CATEGORIES[c][0], ...x.map((s) => "- " + s.name + ", " + amount(s.quantity, s.unit) + (s.notes ? " (" + s.notes + ")" : ""))] : []; }).join("\n") + "\n"; }

// ---------- Sicherung (gleiches Format wie die Android-App) ----------
export function payload(state) { const p = { version: 1, app: "VorratPilot" }; for (const k of LISTS) p[k] = state[k]; return p; }
const ENUMS = { pantryItems: { category: CATEGORIES, storageZone: ZONES, unit: UNITS, expiryType: EXPIRY, bbkGroup: { ...GROUPS, NONE: 1 } }, shoppingItems: { category: CATEGORIES, storageZone: ZONES, unit: UNITS }, rescueEvents: { category: CATEGORIES, unit: UNITS, outcome: OUTCOMES } };
const WHOLE = /EpochDay$|^(id|householdId|personsCount|bbkTargetDays|openedShelfLifeDays|prepMinutes|servings)$/;
export function readPayload(p) {
  if (!p || (p.app && p.app !== "VorratPilot") || !Array.isArray(p.pantryItems) || !Array.isArray(p.households)) throw new Error("In dieser Datei sind keine VorratPilot-Daten.");
  const out = {}; for (const k of LISTS) out[k] = (Array.isArray(p[k]) ? p[k] : []).filter((x) => x && Number.isInteger(x.id)).map((x) => { const y = { ...DEFAULTS[k], id: x.id }; for (const [a, v] of Object.entries(x)) if (a in DEFAULTS[k] && (v === null ? y[a] === null : typeof v === (y[a] === null ? (a === "photoPath" ? "string" : "number") : typeof y[a])) && (typeof v !== "number" || Number.isFinite(v))) y[a] = typeof v === "number" ? (WHOLE.test(a) ? Math.round(v) : Math.max(0, r3(v))) : v; for (const [a, m] of Object.entries(ENUMS[k] || {})) if (!m[y[a]]) y[a] = DEFAULTS[k][a]; return y; });
  if (!out.households.length) make(out, "households", {}); for (const h of out.households) { h.personsCount = Math.min(20, Math.max(1, h.personsCount)); h.bbkTargetDays = Math.min(30, Math.max(1, h.bbkTargetDays)); }
  const ok = new Set(out.households.map((h) => h.id)); for (const k of ["pantryItems", "shoppingItems", "rescueEvents"]) for (const x of out[k]) if (!ok.has(x.householdId)) x.householdId = out.households[0].id; out.pantryItems = out.pantryItems.filter((i) => i.name && i.quantity > 0); for (const i of out.pantryItems) i.fullQuantity = Math.max(i.fullQuantity, i.quantity); return out;
}
const C = globalThis.crypto, un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const toBase64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
async function key(pw, salt, iterations) { const k = await C.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]); return C.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
export async function encrypt(p, pw) { const salt = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12)), data = new Uint8Array(await C.subtle.encrypt({ name: "AES-GCM", iv }, await key(pw, salt, 120000), new TextEncoder().encode(JSON.stringify(p)))); return JSON.stringify({ format: "VORRATPILOT_ENC_V1", iterations: 120000, saltBase64: toBase64(salt), ivBase64: toBase64(iv), cipherBase64: toBase64(data) }); }
export async function decrypt(text, pw) { let e; try { e = JSON.parse(text); } catch {} if (e?.format !== "VORRATPILOT_ENC_V1") throw new Error("Das ist keine VorratPilot-Sicherung."); const n = Math.min(1000000, Math.max(1000, e.iterations || 120000)); return JSON.parse(new TextDecoder().decode(await C.subtle.decrypt({ name: "AES-GCM", iv: un64(e.ivBase64) }, await key(pw, un64(e.saltBase64), n), un64(e.cipherBase64)))); }
export function hashPin(pin) { let h = 2166136261; const s = "VP-PIN:" + String(pin || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }
export const verifyPin = (pin, hash) => Boolean(pin && hash && hashPin(pin) === hash);
