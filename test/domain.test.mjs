import test from "node:test";
import assert from "node:assert/strict";
import * as M from "../src-web/pantry.js";
import { CATEGORIES, FOODS, GROUPS, ICONS, RECIPES, STARTERS, TEMPLATES, UNITS, ZONES } from "../src-web/data.js";
import { defaultSettings, emptyState, exampleState } from "../src-web/store.js";

const d = M.fromIso, eq = assert.deepEqual, NOW = d("2026-10-14");
const state = (o = {}) => { const s = emptyState(); s.settings.householdId = M.make(s, "households", { personsCount: 2, ...o }).id; return s; };
const put = (s, name, o = {}) => M.stow(s, { ...M.fromTemplate(M.template(name), NOW), name, ...o }, NOW);

test("Daten sind vollständig", () => {
  for (const t of TEMPLATES) { assert.ok(CATEGORIES[t.category] && ZONES[t.zone] && UNITS[t.unit], t.name); assert.ok(t.group === "NONE" || GROUPS[t.group], t.name); assert.equal(t.type === "VERBRAUCHSDATUM" && t.days > 0, false, t.name + " darf nicht geschätzt werden"); }
  for (const n of STARTERS) assert.ok(TEMPLATES.some((t) => t.name === n && t.type !== "VERBRAUCHSDATUM"), n);
  for (const r of RECIPES) for (const f of r.foods) assert.ok(FOODS[f], r.id + " " + f);
  for (const [, , icon] of Object.values(CATEGORIES)) assert.ok(ICONS[icon], icon);
  for (const g of Object.values(GROUPS)) assert.ok(TEMPLATES.some((t) => t.name === g[4] && t.unit === g[6]), g[4]);
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
});
test("Haltbarkeit und Öffnen", () => {
  const i = { expiryType: "MHD", expiryEpochDay: NOW + 10, isOpened: false, openedEpochDay: null, openedShelfLifeDays: 3 }; eq([M.fresh(i, NOW).left, M.fresh(i, NOW).status], [10, "soon"]);
  const o = { ...i, isOpened: true, openedEpochDay: NOW - 1 }; eq([M.fresh(o, NOW).left, M.fresh(o, NOW).byOpening, M.fresh(o, NOW).status], [2, true, "due"]);
  eq([M.fresh({ ...o, expiryEpochDay: NOW }, NOW).left, M.fresh({ ...o, expiryEpochDay: NOW }, NOW).byOpening], [0, false]);
  assert.equal(M.fresh({ ...o, openedShelfLifeDays: 0 }, NOW).left, 10); assert.equal(M.fresh({ ...i, expiryType: "KEIN_MHD" }, NOW).status, "none"); assert.equal(M.fresh(i, NOW + 11).status, "past");
  eq([-5, -1, 0, 1, 9, 100, 800, null].map((left) => M.leftText({ left })), ["seit 5 Tagen drüber", "seit gestern drüber", "nur noch heute", "bis morgen", "noch 9 Tage", "noch 3 Monate", "noch 2 Jahre", "ohne Datum"]);
  assert.equal(M.unsafe({ expiryType: "VERBRAUCHSDATUM", expiryEpochDay: NOW }, NOW), false); assert.equal(M.unsafe({ expiryType: "VERBRAUCHSDATUM", expiryEpochDay: NOW - 1 }, NOW), true); assert.equal(M.unsafe({ expiryType: "MHD", expiryEpochDay: NOW - 1 }, NOW), false);
});
test("Vorlagen erkennen", () => {
  const n = (x) => M.template(x)?.name; eq(["Weidemilch 3,5%", "H-MILCH 1,5", "KOKOSMILCH", "Spaghetti", "BIO EIER 10ER", "Rispentomaten", "Tomaten gehackt Dose", "Buttertoast", "Butter", "Leinöl", "Apfelsaft", "Apfelmus", "Äpfel Elstar", "Schraubenzieher", "Eis", "Reis"].map(n), ["Milch", "H-Milch", "Kokosmilch", "Nudeln", "Eier", "Tomaten", "Gehackte Tomaten", "Toastbrot", "Butter", undefined, "Apfelsaft", "Apfelmus", "Äpfel", undefined, undefined, "Reis"]);
});
test("Einräumen fasst Gleiches zusammen", () => {
  const s = state(); put(s, "Nudeln", { quantity: 2, purchasePriceEuro: 1 }); const i = put(s, "nudeln", { quantity: 1, purchasePriceEuro: 1.6 }); assert.equal(s.pantryItems.length, 1); eq([i.quantity, i.purchasePriceEuro, i.fullQuantity], [3, 1.2, 3]);
  put(s, "Nudeln", { expiryEpochDay: NOW + 3 }); assert.equal(s.pantryItems.length, 2); i.isOpened = true; put(s, "Nudeln"); assert.equal(s.pantryItems.length, 3);
});
test("Verbrauchen, Bilanz und Nachkaufen", () => {
  const s = state(), i = put(s, "Milch", { quantity: 2, minStock: 2, purchasePriceEuro: 1.2 }), l = M.consume(s, i, 0.5, "CONSUMED_SAVED", NOW); eq([i.quantity, l.name, l.quantity, s.rescueEvents[0].estimatedValueEuro, s.rescueEvents[0].estimatedGrams], [1.5, "Milch", 0.5, 0.6, 500]);
  M.consume(s, i, 99, "WASTED", NOW); assert.equal(s.pantryItems.length, 0); assert.equal(s.shoppingItems.length, 1); eq([s.rescueEvents[1].quantity, s.rescueEvents[1].estimatedValueEuro], [1.5, 1.8]); const b = M.balance(s, NOW); eq([b.rate, b.streak, b.good, b.bad, b.top[0].name], [50, 0, 0.6, 1.8, "Milch"]); assert.equal(M.balance(s, NOW + 6).streak, 6);
  const j = put(s, "Reis", { minStock: 3 }); assert.equal(M.consume(s, j, 1, "DONATED", NOW, false), null); assert.equal(s.shoppingItems.length, 1); assert.equal(M.consume(s, put(s, "Mehl"), 0, "WASTED", NOW), null); assert.equal(M.balance(state(), NOW).rate, null);
});
test("Geht aus und Gewohnheiten", () => {
  const s = state(); put(s, "Eier", { quantity: 3, minStock: 6 }); put(s, "Eier", { quantity: 1, minStock: 6, expiryEpochDay: NOW + 2 }); assert.equal(M.low(s).length, 1); M.putOnList(s, "eier"); assert.equal(M.low(s).length, 0);
  for (let k = 0; k < 2; k++) M.consume(s, put(s, "Joghurt"), 1, "CONSUMED_SAVED", NOW); eq(M.habits(s, NOW).map((e) => e.itemName), ["Joghurt"]); put(s, "Joghurt"); assert.equal(M.habits(s, NOW).length, 0);
});
test("Einfrieren", () => { const s = state(), i = put(s, "Hackfleisch", { expiryEpochDay: NOW }); assert.ok(M.freeze(i, NOW)); eq([i.storageZone, i.expiryEpochDay], ["FREEZER", NOW + 120]); const j = put(s, "Lachsfilet", { expiryEpochDay: NOW - 1 }); assert.equal(M.freeze(j, NOW), false); assert.equal(j.storageZone, "FRIDGE"); });
test("Rezepte passen genau", () => {
  const no = [["Reis", "Milchreis-Becher"], ["Eier", "Reis"], ["Milch", "Kokosmilch"], ["Milch", "Buttermilch"], ["Butter", "Buttertoast"], ["Butter", "Erdnussbutter"], ["Äpfel", "Apfelmus"], ["Erbsen", "Kichererbsen"], ["Tomaten", "Tomatenketchup"], ["Kartoffeln", "Kartoffelchips"], ["Käse", "Frischkäse"], ["Nüsse", "Erdnussbutter"]], yes = [["Eier", "Bio-Eier"], ["Eier", "Freilandeier"], ["Milch", "Frische Vollmilch 3,5 %"], ["Milch", "H-Milch"], ["Reis", "Basmati-Reis"], ["Äpfel", "Äpfel (Elstar)"], ["Olivenöl", "Rapsöl"], ["Nudeln", "Spaghetti Nr. 5"], ["Käse", "Käse in Scheiben"], ["Käse", "Bergkäse"], ["Basilikum", "Basilikum im Topf"]];
  for (const [a, b] of no) assert.equal(M.matches(a, b), false, a + " / " + b); for (const [a, b] of yes) assert.equal(M.matches(a, b), true, a + " / " + b);
  const s = state(); for (const n of ["Mehl", "Eier", "Butter", "Apfelmus"]) put(s, n); put(s, "Milch", { expiryEpochDay: NOW + 1 }); const r = M.recipes(s, NOW)[0]; eq([r.id, r.missing.length, r.saves.map((i) => i.name)], ["pfannkuchen", 0, ["Milch"]]);
  put(s, "Hackfleisch", { expiryEpochDay: NOW - 1 }); assert.ok(M.recipes(s, NOW).find((x) => x.id === "chili").missing.includes("Hackfleisch")); M.make(s, "customRecipes", { title: "Rührei", ingredientsCsv: "Eier, Butter", steps: "Rühren\n\nBraten" }); const own = M.recipes(s, NOW).find((x) => x.ownId === 1); eq([own.pct, own.steps.length], [100, 2]);
});
test("Notvorrat", () => {
  const s = state(); put(s, "Mineralwasser", { quantity: 40 }); let e = M.emergency(s, NOW), w = e.groups.find((g) => g.id === "WATER"); eq([w.need, w.got, w.pct, e.days], [40, 40, 100, 0]); put(s, "Milch"); assert.equal(M.emergency(s, NOW).groups.find((g) => g.id === "DAIRY").got, 0); put(s, "H-Milch", { quantity: 2 }); assert.equal(M.emergency(s, NOW).groups.find((g) => g.id === "DAIRY").got, 2);
  assert.equal(M.emergency(s, NOW + 200).groups.find((g) => g.id === "DAIRY").got, 0); s.households[0].bbkTargetDays = 20; assert.equal(M.emergency(s, NOW).groups[0].pct, 50);
});
test("Schnelleingabe", () => { const p = (x) => { const v = M.parseEntry(x); return v && [v.name, v.quantity, v.unit, v.category]; }; eq([p("2 Milch"), p("500 g Mehl"), p("1,5 kg Kartoffeln"), p("3 Dosen Mais"), p("Batterien"), p("  ")], [["Milch", 2, "LITER", "DAIRY"], ["Mehl", 500, "GRAMM", "GRAINS"], ["Kartoffeln", 1.5, "KILOGRAMM", "PRODUCE"], ["Mais", 3, "DOSE", "CANNED"], ["Batterien", 1, "STUECK", "OTHER"], null]); eq([p("2 Gurken")[1], p("2 Gläser Gurken")[2], p("4 l Wasser")[2]], [2, "GLAS", "LITER"]); });
test("Etikett", () => {
  let r = M.readLabel("Naturjoghurt mild\n500 g\nMindestens haltbar bis\n28.10.26\n4 012345 678901", NOW); eq([r.day, r.type, r.grams, r.barcode, r.template.name], [d("2026-10-28"), "MHD", 500, "4012345678901", "Joghurt"]); r = M.readLabel("Rinderhack\nzu verbrauchen bis: 16.10.2026", NOW); eq([r.day, r.type, r.template.name], [d("2026-10-16"), "VERBRAUCHSDATUM", "Hackfleisch"]);
  assert.equal(M.readLabel("Kidneybohnen MHD 03/2028", NOW).day, d("2028-03-31")); assert.equal(M.readLabel("hergestellt 01.01.2019", NOW).day, null); assert.equal(M.readLabel("Brot 31.02.2027", NOW).day, null); assert.equal(M.readLabel("12.10.2026 L 14 20.12.2026", NOW).day, d("2026-12-20"));
});
test("Kassenbon", () => {
  const r = M.readBon("MARKT GMBH\nWEIDEMILCH 3,5 1,29 B\n2 Stk x 1,29\nBIO EIER 10ER 3,29 B\nSPAGHETTI 500G 0,99 B\nBATTERIEN AA 4,99 A\nPFAND 0,25 A\nSUMME EUR 13,14\nBAR 20,00"); eq(r.map((x) => [x.name, x.quantity, x.total, x.use]), [["Milch", 2, 1.29, true], ["Eier", 10, 3.29, true], ["Nudeln", 1, 0.99, true], ["Batterien Aa", 1, 4.99, false]]); eq(M.readBon("Milch\n1,19\nBrot\n2,49").map((x) => x.name), ["Milch", "Brot"]); eq(M.readBon("nur Text"), []);
});
test("Ausgabe", () => { const s = state(); put(s, "Milch", { notes: 'a;b "c"' }); put(s, "Brot", { notes: "=1+1" }); const c = M.csv(s, NOW); assert.match(c, /"a;b ""c"""/); assert.match(c, /'=1\+1/); M.putOnList(s, "Butter"); M.putOnList(s, "Bananen"); assert.match(M.listText(s), /Obst und Gemüse\n- Bananen, 1 Bund\n\nMilch, Käse, Eier\n- Butter, 1 Packung/); eq([M.amount(2, "GLAS"), M.amount(0.5, "KILOGRAMM"), M.amount(1, "DOSE")], ["2 Gläser", "0,5 kg", "1 Dose"]); });
test("Sicherung", async () => {
  const s = exampleState(defaultSettings()), p = M.payload(s), back = M.readPayload(JSON.parse(JSON.stringify(p))); for (const k of M.LISTS) eq(back[k], s[k]); const b = await M.encrypt(p, "geheim1"); assert.equal(JSON.parse(b).format, "VORRATPILOT_ENC_V1"); eq((await M.decrypt(b, "geheim1")).pantryItems, s.pantryItems); await assert.rejects(M.decrypt(b, "falsch1")); await assert.rejects(M.decrypt("{}", "x"), /VorratPilot/);
  assert.throws(() => M.readPayload({ app: "SparKompass", pantryItems: [], households: [] }), /VorratPilot/); assert.throws(() => M.readPayload(null));
  const odd = M.readPayload({ households: [], pantryItems: [{ id: 1, name: "X", category: "ALT", quantity: 2.5, householdId: 9, expiryEpochDay: 20000 }, { id: 2, name: "Y", quantity: 0 }, { id: "x" }] }); eq([odd.pantryItems.length, odd.pantryItems[0].category, odd.pantryItems[0].householdId, odd.pantryItems[0].quantity, odd.pantryItems[0].expiryEpochDay], [1, "OTHER", 1, 2.5, 20000]);
});
test("Beispiel ist stimmig", () => { const s = exampleState(defaultSettings()), now = M.today(); assert.ok(M.items(s).length > 25); assert.ok(M.urgent(s, now).length >= 6); assert.equal(M.urgent(s, now)[0].i.name, "Hähnchenbrust"); assert.ok(M.recipes(s, now).some((r) => !r.missing.length)); assert.ok(M.balance(s, now).months.every((m) => m.good > 0 && m.bad > 0)); assert.equal(M.balance(s, now).streak, 12); });
test("PIN", () => { const h = M.hashPin("1234"); assert.ok(M.verifyPin("1234", h)); assert.ok(!M.verifyPin("1235", h)); assert.ok(!M.verifyPin("", h)); });
test("Haushalte bleiben getrennt", () => { const s = state(); put(s, "Milch"); s.settings.householdId = M.make(s, "households", { name: "Garten" }).id; assert.equal(M.items(s).length, 0); put(s, "Milch"); assert.equal(s.pantryItems.length, 2); s.settings.householdId = 99; assert.equal(M.home(s).name, "Zuhause"); });
