// VorratPilot iOS: Oberfläche und Ablauf (Vanilla JS).
import { CATEGORIES, EXPIRY, GROUPS, ICONS, STARTERS, TEMPLATES, UNITS, ZONES } from "./data.js";
import { DEFAULTS, LISTS, amount, balance, byDate, clock, consume, csv, date, dayLong, dayShort, decrypt, emergency, encrypt, eur, events, freeze, fresh, fromIso, fromTemplate, habits, hashPin, home, iso, items, kg, leftText, listText, low, make, monthShort, norm, onList, parseEntry, payload, plain, putOnList, r3, readBon, readLabel, readPayload, recipes, shopping, stockOf, stow, template, toBase64, today, unsafe, urgent, verifyPin, worth } from "./pantry.js";
import { clearState, emptyState, exampleState, loadState, savedRaw, saveState } from "./store.js";
import { icon, notify, num, readable, revealActive, theme } from "./kit.js";

const VERSION = "2.0.0";
const WEB = "https://andiisharp.github.io/VorratPilot-iOS/";
const Cap = window.Capacitor?.Plugins || {};
const Native = Cap.VorratNative;

let state = loadState();
let tab = 0, page = "";
const sub = { view: 0 };
let locked = Boolean(state.settings.pinHash);
let biometry = "", setup = false, photo = null, query = "", filter = "ALL", rf = "ALL", current = null, take = 1, picked = null, persons = 2;
const chosen = new Set();

// ---------- Helfer ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ico = (n) => (ICONS[n] ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>" : icon(n));
const count = (n, one, many) => n + " " + (n === 1 ? one : many);
const val = (id) => (document.getElementById(id)?.value ?? "").trim();
const T = () => today();
const toast = (msg, undo) => notify(msg, undo);
function haptic(style = "LIGHT") { try { Cap.Haptics?.impact({ style }); } catch {} }
/** Speichert, meldet und zeichnet neu. Mit undoable lässt sich der Schritt auf den zuletzt gespeicherten Stand zurücknehmen. */
function changed(msg, undoable = false) {
  const before = undoable ? savedRaw() : null;
  saveState(state); if (undoable) haptic();
  if (msg) toast(msg, before ? () => { state = JSON.parse(before); changed("Rückgängig gemacht."); } : undefined);
  render(); remind();
}
const THEMES = { holunder: ["Holunder", "#8a2a52", "#f8f1e9", "#150e11", "#221a1d"], petersilie: ["Petersilie", "#33693a", "#f2f4ea", "#0d130d", "#192119"], kuerbis: ["Kürbis", "#a04a14", "#f9f1e6", "#150f0a", "#231b14"], pflaume: ["Pflaume", "#573a86", "#f3f0f6", "#110e17", "#1e1a26"], schiefer: ["Schiefer", "#414a57", "#f0f1f2", "#101114", "#1c1e22"] };
function applyTheme() { const s = state.settings, w = THEMES[s.theme] || THEMES.holunder; theme({ accent: w[1], accent2: "#a87330", lightBg: w[2], darkBg: w[3], darkCard: w[4], dark: Boolean(s.darkMode), highContrast: s.highContrast, reducedMotion: s.reducedMotion }); }

const btn = (act, label, cls = "", extra = "") => '<button class="btn ' + cls + '" data-act="' + act + '" ' + extra + ">" + label + "</button>";
const add = (act, label) => btn(act, icon("plus") + label, "btn-primary btn-block add");
const badge = (label, kind = "info") => '<span class="badge badge-' + kind + '">' + esc(label) + "</span>";
const card = (title, body, cls = "") => '<section class="card ' + cls + '">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</section>";
const empty = (text) => '<p class="empty">' + esc(text) + "</p>";
const lib = (title, note, body, open = false) => '<details class="lib"' + (open ? " open" : "") + "><summary><b>" + esc(title) + "</b>" + (note ? '<br><span class="small">' + esc(note) + "</span>" : "") + "</summary>" + body + "</details>";
const res = (label, v, cls = "") => '<div class="row res"><span>' + esc(label) + '</span><b class="num ' + cls + '">' + esc(v) + "</b></div>";
const bar = (pct, cls = "", color = "") => '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + Math.max(0, Math.min(100, pct)) + "%" + (color ? ";background:" + color : "") + '"></div></div>';
const subTabs = (key, names) => '<div class="seg wide" role="tablist">' + names.map((l, i) => '<button class="' + (sub[key] === i ? "on" : "") + '" role="tab" aria-selected="' + (sub[key] === i) + '" data-sub="' + key + ":" + i + '">' + l + "</button>").join("") + "</div>";
function field(id, label, value = "", type = "text", extra = "") {
  if (type === "textarea") return '<label class="fld">' + esc(label) + '<textarea id="' + id + '" rows="3" ' + extra + ">" + esc(value) + "</textarea></label>";
  if (type === "number") { type = "text"; extra = 'inputmode="decimal" ' + extra; }
  return '<label class="fld">' + esc(label) + '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" ' + extra + " /></label>";
}
const options = (list, current) => list.map(([v, l]) => '<option value="' + esc(v) + '"' + (String(v) === String(current) ? " selected" : "") + ">" + esc(l) + "</option>").join("");
const select = (id, label, map, current, extra = "") => '<label class="fld">' + esc(label) + '<select id="' + id + '" ' + extra + ">" + options(Array.isArray(map) ? map : Object.entries(map), current) + "</select></label>";
const sw = (id, label, on, note = "", set = true) => '<label class="switch-row"><span>' + esc(label) + (note ? '<br><span class="small">' + esc(note) + "</span>" : "") + '</span><input type="checkbox" ' + (set ? 'data-set="' : 'id="') + id + '"' + (on ? " checked" : "") + " /></label>";
const grid = (x) => '<div class="field-grid">' + x + "</div>";
const line = (act, title, note, right = "", left = "", cls = "") => '<button class="list-item ' + cls + '" data-act="' + act + '">' + left + '<div class="mid"><b>' + esc(title) + "</b>" + (note ? '<div class="small">' + note + "</div>" : "") + "</div>" + right + "</button>";
const fileBtn = (id, label, accept, cls = "") => '<label class="btn ' + cls + '">' + label + '<input id="' + id + '" type="file" accept="' + accept + '" hidden /></label>';

function openModal(html) { document.getElementById("toast-root").innerHTML = ""; const r = document.getElementById("modal-root"); r.innerHTML = '<div class="modal-backdrop"><div class="modal-sheet" role="dialog" aria-modal="true">' + html + "</div></div>"; r.firstChild.onclick = (e) => { if (e.target === r.firstChild) closeModal(); }; }
function closeModal() { document.getElementById("modal-root").innerHTML = ""; current = null; }
function form(title, html, save, extra = "", label = "Speichern") {
  openModal("<h3>" + esc(title) + "</h3>" + html + '<div class="row foot">' + btn("close", "Abbrechen") + extra + '<button class="btn btn-primary" id="fsave">' + label + "</button></div>");
  document.getElementById("fsave").onclick = () => { if (save() !== false) closeModal(); };
}
const need = (msg) => { toast(msg); return false; };
const drop = (k, id, what) => btn("del:" + k + ":" + id, icon("trash"), "btn-danger", 'aria-label="' + what + ' löschen"');

async function shareFile(filename, content, title) {
  const bytes = typeof content === "string" ? new TextEncoder().encode(content) : content;
  if (Cap.Filesystem && Cap.Share) {
    try { const r = await Cap.Filesystem.writeFile({ path: filename, data: toBase64(bytes), directory: "CACHE" }); await Cap.Share.share({ title, url: r.uri }); }
    catch (e) { if (!/cancel/i.test(String(e?.message))) toast("Teilen hat nicht geklappt. Bitte versuche es noch einmal."); }
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes])); a.download = filename; a.click(); toast(filename + " gespeichert");
}

// ---------- Fotos (liegen als Dateien im App-Ordner, nicht in der Sicherung) ----------
const memory = {};
async function storePhoto(b64) { const path = "fotos/" + Date.now() + ".jpg"; if (Cap.Filesystem) await Cap.Filesystem.writeFile({ path, data: b64, directory: "DATA", recursive: true }); else memory[path] = b64; return path; }
async function photoUrl(path) { try { const d = Cap.Filesystem ? (await Cap.Filesystem.readFile({ path, directory: "DATA" })).data : memory[path]; return d ? "data:image/jpeg;base64," + d : ""; } catch { return ""; } }
function shrink(file) { return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.8).split(",")[1]); }; i.onerror = no; i.src = u; }); }
const photoField = (path) => { photo = path || null; return '<div class="photo-field"><div id="pshow" data-path="' + esc(photo || "") + '"></div>' + fileBtn("pfile", icon("camera") + (photo ? "Foto ersetzen" : "Foto hinzufügen"), "image/*") + "</div>"; };
async function showPhotos() { for (const e of document.querySelectorAll("[data-path]")) { const p = e.dataset.path; if (!p) continue; const u = await photoUrl(p); if (u && e.isConnected) e.innerHTML = '<img class="ocrimg" src="' + u + '" alt="Foto" />'; } }

// ---------- Daten ----------
const byId = (k, id) => state[k].find((x) => x.id === Number(id));
const color = (k) => readable(CATEGORIES[k][1], state.settings.darkMode ? "#221a1d" : "#ffffff", 4.6);
const mark = (k) => '<span class="mark" style="color:' + color(k) + '">' + ico(CATEGORIES[k][2]) + "</span>";
const names = (map) => Object.entries(map).map(([k, v]) => [k, v[0]]);
const zoneIn = { FRIDGE: "im Kühlschrank", FREEZER: "im Gefrierfach", PANTRY: "im Vorratsschrank", FRUIT_BASKET: "im Obstkorb", CELLAR: "im Keller", HOUSEHOLD: "im Haushaltsschrank", EMERGENCY: "im Notvorrat" };
const people = (n) => count(n, "Person", "Personen");
const when = (i, x) => '<span class="when is-' + x.status + '">' + esc(leftText(x)) + (x.byOpening ? ", offen" : "") + "</span>";
const newItem = (v) => stow(state, v, T());

// ---------- Erinnerungen ----------
const REMIND = ["remind"];
async function remind(ask = false) {
  const LN = Cap.LocalNotifications;
  if (!LN) return !ask;
  try {
    const old = ((await LN.getPending()).notifications || []).map((n) => ({ id: n.id })), s = state.settings;
    if (old.length) await LN.cancel({ notifications: old });
    if (!s.onboardingDone || !s.remind) return true;
    const perm = ask ? await LN.requestPermissions() : await LN.checkPermissions();
    if (perm.display !== "granted") return false;
    const list = [], all = items(state);
    for (let d = 0; d < 21; d++) {
      const at = new Date(); at.setDate(at.getDate() + d); at.setHours(0, s.remindMinute, 0, 0); if (at.getTime() < Date.now() + 20000) continue;
      const due = all.filter((i) => { const n = fresh(i, T() + d).left; return n != null && n >= 0 && n <= s.remindDays; }).sort(byDate(T())); if (!due.length) continue;
      list.push({ id: 9100 + d, title: due.length === 1 ? due[0].name + " muss bald weg" : due.length + " Sachen müssen bald weg", body: due.length === 1 ? "Heute noch einplanen?" : due.slice(0, 3).map((i) => i.name).join(", ") + (due.length > 3 ? " und mehr" : ""), schedule: { at, allowWhileIdle: true } });
    }
    if (list.length) await LN.schedule({ notifications: list });
    return true;
  } catch { return false; }
}

// ---------- Regal ----------
/** Glas mit Etikett: Die Füllung zeigt den Rest, der Deckel, wie eilig es ist. */
function jar(i, x) {
  const k = Math.max(0.06, Math.min(1, i.quantity / (i.fullQuantity || i.quantity))), h = 66 * k, c = CATEGORIES[i.category];
  return '<svg class="glass is-' + x.status + '" viewBox="0 0 80 100" aria-hidden="true"><path class="wall" d="M18 18h44c8 4 11 9 11 16v52c0 6-4 10-10 10H17c-6 0-10-4-10-10V34c0-7 3-12 11-16z"/><clipPath id="j' + i.id + '"><path d="M19 21h42c7 4 9 8 9 14v50c0 5-3 8-8 8H18c-5 0-8-3-8-8V35c0-6 2-10 9-14z"/></clipPath><rect x="8" y="' + (94 - h).toFixed(1) + '" width="64" height="' + h.toFixed(1) + '" fill="' + c[1] + '" clip-path="url(#j' + i.id + ')"/><path class="shine" d="M15 38v44"/><rect class="lid" x="14" y="5" width="52" height="14" rx="4"/><rect class="tag" x="16" y="43" width="48" height="34" rx="3"/><g transform="translate(28 48)" class="pic">' + (ICONS[c[2]] || "") + "</g></svg>";
}
const jarBtn = (i) => { const x = fresh(i, T()); return '<button class="jar" data-act="item:' + i.id + '" aria-label="' + esc(i.name + ", " + amount(i.quantity, i.unit) + ", " + leftText(x)) + '">' + jar(i, x) + "<b>" + esc(i.name) + "</b>" + when(i, x) + "</button>"; };
const shelf = (l) => '<div class="shelf">' + l.map(jarBtn).join("") + "</div>";
const itemLine = (i) => { const x = fresh(i, T()); return line("item:" + i.id, i.name + (i.brand ? ", " + i.brand : ""), esc(amount(i.quantity, i.unit) + " · " + zoneIn[i.storageZone]), when(i, x), mark(i.category)); };

// ---------- Heute ----------
function renderToday() {
  const now = T(), all = items(state), l = urgent(state, now), past = l.filter((x) => x.f.left < 0), soon = l.filter((x) => x.f.left >= 0), few = low(state), b = balance(state, now), dish = recipes(state, now).find((r) => r.saves.length && r.pct >= 50);
  const head = !all.length ? "Dein Regal ist leer" : soon.length ? (soon.length === 1 ? "1 Sache muss bald weg" : soon.length + " Sachen müssen bald weg") : "Alles hält noch länger als eine Woche";
  return '<section class="board wide"><h2>' + head + "</h2>" + (all.length ? shelf((soon.length ? soon.map((x) => x.i) : [...all].sort(byDate(now))).slice(0, 6)) : '<p class="muted">Räume ein, was du zu Hause hast. Dann siehst du jeden Tag, was zuerst gegessen werden sollte.</p>') + "</section>"
    + '<div class="quick wide">' + btn("stow", icon("plus") + "Einräumen", "btn-primary big") + btn("scan", icon("camera") + "Scannen", "big") + "</div>"
    + (past.length ? card("Datum überschritten", past.map(({ i, f }) => '<div class="list-item">' + mark(i.category) + '<button class="hit" data-act="item:' + i.id + '"><b>' + esc(i.name) + '</b><div class="small">' + (unsafe(i, now) ? "Verbrauchsdatum vorbei, bitte nicht mehr essen" : f.byOpening ? "Schon länger offen, vorher prüfen" : "Oft noch gut: ansehen, riechen, probieren") + "</div></button>" + btn("item:" + i.id, "Prüfen", "btn-sm") + "</div>").join("")) : "")
    + (dish ? card("Dazu passt", '<button class="dish" data-act="recipe:' + dish.id + '">' + ico("pot") + "<span><b>" + esc(dish.title) + '</b><span class="small">' + dish.minutes + " Minuten, verbraucht " + esc(dish.saves.map((i) => i.name).slice(0, 3).join(", ")) + "</span></span></button>") : "")
    + (few.length ? card("Geht aus", few.slice(0, 6).map((i) => '<div class="list-item">' + mark(i.category) + '<div class="mid"><b>' + esc(i.name) + '</b><div class="small">noch ' + amount(stockOf(state, i.name), i.unit) + ", gewünscht " + amount(i.minStock, i.unit) + "</div></div>" + btn("need:" + i.id, "Auf die Liste", "btn-sm") + "</div>").join("") + (few.length > 1 ? btn("needAll", ico("cart") + "Alle auf die Liste", "btn-block") : "")) : "")
    + (b.count ? card("Nichts weggeworfen", '<div class="result num">' + count(b.streak, "Tag", "Tage") + '</div><p class="muted">' + (b.streak >= 7 ? "in Folge. Weiter so." : b.bad ? "seit dem letzten Mal." : "seit du mitzählst.") + "</p>" + (b.good ? '<p class="small">Verbraucht statt verdorben: ' + eur(b.good) + " in deiner ganzen Bilanz.</p>" : "") + btn("page:balance", "Bilanz ansehen", "btn-block")) : "");
}

// ---------- Vorrat ----------
function stockList() {
  const now = T(), q = norm(query.trim()), l = items(state).filter((i) => (filter === "ALL" || (filter === "OPEN" ? i.isOpened : i.storageZone === filter)) && (!q || [i.name, i.brand, i.notes, CATEGORIES[i.category][0]].some((x) => norm(x).includes(q)))).sort(byDate(now));
  if (!l.length) return card("", empty(q ? "Nichts gefunden." : filter === "OPEN" ? "Gerade ist nichts angebrochen." : "Hier steht noch nichts."), "wide");
  return Object.keys(ZONES).map((z) => { const x = l.filter((i) => i.storageZone === z); return x.length ? '<section class="zone wide"><h3>' + ico(ZONES[z][1]) + ZONES[z][0] + "<span>" + x.length + "</span></h3>" + (sub.view ? '<div class="card">' + x.map(itemLine).join("") + "</div>" : shelf(x)) + "</section>" : ""; }).join("");
}
function renderStock() {
  const used = Object.keys(ZONES).filter((z) => items(state).some((i) => i.storageZone === z)), sum = items(state).reduce((a, i) => a + worth(i), 0);
  return subTabs("view", ["Regal", "Liste"]) + '<div class="wide">' + field("q", "Suchen", query, "search", 'placeholder="Name, Marke oder Art" autocomplete="off"') + '</div><div class="chip-row filters">' + [["ALL", "Alles"], ["OPEN", "Angebrochen"], ...used.map((z) => [z, ZONES[z][0]])].map(([k, l]) => '<button class="chip' + (filter === k ? " active" : "") + '" data-act="filter:' + k + '">' + esc(l) + "</button>").join("") + "</div>" + add("stow", "Einräumen") + '<div id="stock" class="wide">' + stockList() + "</div>" + (sum ? '<p class="small wide sum">Alles zusammen ist etwa ' + eur(sum) + " wert.</p>" : "");
}

// ---------- Rezepte ----------
function renderCook() {
  const l = recipes(state, T()), show = l.filter((r) => (rf === "SAVE" ? r.saves.length && r.pct >= 40 : rf === "FULL" ? !r.missing.length : rf === "OWN" ? r.ownId : true));
  return '<div class="chip-row filters">' + [["ALL", "Alle"], ["SAVE", "Rettet etwas"], ["FULL", "Alles da"], ["OWN", "Eigene"]].map(([k, n]) => '<button class="chip' + (rf === k ? " active" : "") + '" data-act="rf:' + k + '">' + n + "</button>").join("") + "</div>"
    + (show.map((r) => '<button class="card recipe" data-act="recipe:' + r.id + '"><h3>' + esc(r.title) + '</h3><p class="small">' + r.minutes + " Minuten, " + people(r.servings) + '</p><div class="dots" aria-hidden="true">' + r.foods.map((f) => { const u = r.used.find((x) => x[0] === f); return '<i class="' + (u ? (r.saves.includes(u[1]) ? "save" : "on") : "") + '"></i>'; }).join("") + "</div><p>" + (r.missing.length ? (r.used.length ? "Fehlt: " + esc(r.missing.join(", ")) : "Dafür ist noch nichts da") : "Alles da") + "</p>" + (r.saves.length ? '<p class="save">Rettet ' + esc(r.saves.map((i) => i.name).join(", ")) + "</p>" : "") + "</button>").join("") || card("", empty(rf === "OWN" ? "Schreib dein erstes eigenes Rezept auf." : "Dafür passt gerade kein Rezept."), "wide")) + add("ownRecipe", "Eigenes Rezept");
}
function recipeSheet(id) {
  const r = recipes(state, T()).find((x) => x.id === id); if (!r) return;
  openModal("<h3>" + esc(r.title) + '</h3><p class="muted">' + r.minutes + " Minuten, " + people(r.servings) + "</p>" + r.foods.map((f) => { const u = r.used.find((x) => x[0] === f); return '<div class="row res"><span>' + (u ? '<span class="ok">' + icon("check") + "</span> " : '<span class="gap"></span>') + esc(f) + '</span><span class="small">' + (u ? esc(amount(u[1].quantity, u[1].unit)) + ", " + when(u[1], fresh(u[1], T())) : onList(state, f) ? "auf der Liste" : "fehlt") + "</span></div>"; }).join("") + '<ol class="steps">' + r.steps.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ol>" + (r.used.length ? btn("cooked:" + r.id, ico("pot") + "Gekocht, Zutaten abziehen", "btn-primary btn-block") : "") + (r.missing.length ? btn("missing:" + r.id, ico("cart") + "Fehlendes auf die Liste", "btn-block") : "") + '<div class="row foot">' + btn("close", "Schließen") + (r.ownId ? btn("ownRecipe:" + r.ownId, icon("edit") + "Ändern") : "") + "</div>");
}
function cookedSheet(id) {
  const r = recipes(state, T()).find((x) => x.id === id), l = [...new Set(r.used.map((x) => x[1]))];
  form("Was hast du verbraucht?", l.map((i) => '<div class="useline"><label class="check"><input type="checkbox" id="c' + i.id + '" checked /><span class="mid"><b>' + esc(i.name) + '</b><span class="small">' + esc(amount(i.quantity, i.unit)) + ' da</span></span></label><input id="a' + i.id + '" inputmode="decimal" value="' + plain(guess(i)) + '" aria-label="Menge ' + esc(i.name) + '" /><span class="small">' + esc(UNITS[i.unit][1]) + "</span></div>").join(""), () => {
    const todo = l.filter((i) => document.getElementById("c" + i.id).checked).map((i) => [i, num(val("a" + i.id), NaN)]); if (!todo.length) return need("Wähle mindestens eine Zutat."); if (todo.some(([, q]) => !(q > 0))) return need("Prüfe die Mengen.");
    for (const [i, q] of todo) consume(state, i, q, "CONSUMED_SAVED", T(), state.settings.autoList); changed(r.title + " gekocht, " + count(todo.length, "Zutat", "Zutaten") + " abgezogen.", true);
  }, "", "Abziehen");
}
/** Übliche Kochmenge: ganze Packung bei kleinen Dingen, sonst ein Teil. */
const guess = (i) => Math.min(i.quantity, { GRAMM: 200, MILLILITER: 200, KILOGRAMM: 0.25, LITER: 0.25 }[i.unit] || (i.name === "Eier" ? 3 : 1));
function recipeForm(r) {
  const x = r || { title: "", ingredientsCsv: "", prepMinutes: 20, servings: 2, steps: "" };
  form(r ? "Rezept ändern" : "Eigenes Rezept", field("rn", "Name", x.title) + field("ri", "Zutaten, mit Komma getrennt", x.ingredientsCsv, "text", 'placeholder="Nudeln, Tomaten, Basilikum"') + grid(field("rm", "Minuten", x.prepMinutes, "number") + field("rs", "Personen", x.servings, "number")) + field("rt", "Schritte, einer je Zeile", x.steps, "textarea", 'style="min-height:120px"'), () => { if (!val("rn")) return need("Gib dem Rezept einen Namen."); if (!val("ri")) return need("Trage mindestens eine Zutat ein."); const v = { title: val("rn"), ingredientsCsv: val("ri"), prepMinutes: Math.max(1, Math.round(num(val("rm"), 20))), servings: Math.max(1, Math.round(num(val("rs"), 2))), steps: val("rt") }; if (r) Object.assign(r, v); else make(state, "customRecipes", v); changed("Rezept gespeichert.", true); }, r ? drop("customRecipes", r.id, "Rezept") : "");
}

// ---------- Einkauf ----------
function renderShop() {
  const l = shopping(state), open = l.filter((s) => !s.isChecked), done = l.filter((s) => s.isChecked), sum = open.reduce((a, s) => a + s.estimatedPriceEuro * s.quantity, 0), tips = habits(state, T()), few = low(state);
  const row = (s) => '<div class="shopline' + (s.isChecked ? " gone" : "") + '"><label class="check"><input type="checkbox" data-buy="' + s.id + '"' + (s.isChecked ? " checked" : "") + ' aria-label="' + esc(s.name) + ' gekauft" /></label><button class="hit" data-act="shop:' + s.id + '"><b>' + esc(s.name) + '</b><div class="small">' + esc([amount(s.quantity, s.unit), s.notes || s.sourceHint].filter(Boolean).join(" · ")) + "</div></button></div>";
  return '<div class="quickadd wide">' + field("quick", "Was fehlt?", "", "text", 'placeholder="z. B. 2 Milch oder 500 g Mehl" autocomplete="off" enterkeyhint="done"') + btn("quick", icon("plus"), "btn-primary", 'aria-label="Hinzufügen"') + "</div>"
    + (tips.length || few.length ? '<div class="chip-row">' + [...few.map((i) => i.name), ...tips.map((e) => e.itemName)].slice(0, 8).map((n) => '<button class="chip" data-act="wish:' + encodeURIComponent(n) + '">' + icon("plus") + esc(n) + "</button>").join("") + "</div>" : "")
    + (done.length ? btn("unpack", ico("shelf") + count(done.length, "Einkauf", "Einkäufe") + " einräumen", "btn-primary btn-block add") : "")
    + (Object.keys(CATEGORIES).map((c) => { const x = open.filter((s) => s.category === c); return x.length ? card(CATEGORIES[c][0], x.map(row).join("")) : ""; }).join("") || (done.length ? "" : card("", empty("Die Liste ist leer. Was zur Neige geht, landet von selbst hier, wenn du eine Mindestmenge festlegst."), "wide")))
    + (done.length ? card("Im Wagen", done.map(row).join("")) : "") + (open.length ? '<div class="wide">' + (sum ? '<p class="small sum">Etwa ' + eur(sum) + "</p>" : "") + btn("shareList", icon("share") + "Liste verschicken", "btn-block") + "</div>" : "");
}
function shopForm(s) {
  form("Eintrag ändern", field("sn", "Name", s.name) + grid(field("sq", "Menge", plain(s.quantity), "number") + select("su", "Einheit", names(UNITS), s.unit)) + select("sc", "Abteilung", names(CATEGORIES), s.category) + grid(field("sp", "Preis je Einheit (€)", s.estimatedPriceEuro ? plain(s.estimatedPriceEuro) : "", "number") + field("so", "Notiz", s.notes)), () => { const q = num(val("sq"), NaN); if (!val("sn")) return need("Gib einen Namen ein."); if (!(q > 0)) return need("Prüfe die Menge."); Object.assign(s, { name: val("sn"), quantity: q, unit: val("su"), category: val("sc"), estimatedPriceEuro: Math.max(0, num(val("sp"))), notes: val("so") }); changed("Gespeichert.", true); }, drop("shoppingItems", s.id, "Eintrag"));
}
/** Gekauftes oder ein ganzer Kassenbon: Datum prüfen und auf einmal einräumen. */
function unpackSheet(rows, title, done) {
  const now = T(); if (!rows.length) return;
  openModal("<h3>" + esc(title) + '</h3><p class="muted">Die Daten sind geschätzt. Sieh auf der Packung nach und ändere, was nicht stimmt.</p>' + rows.map((r, k) => { const t = r.template, day = t?.type === "KEIN_MHD" ? "" : t?.days ? iso(now + t.days) : ""; return '<div class="unpack"><label class="check"><input type="checkbox" id="u' + k + '"' + (r.use === false ? "" : " checked") + ' /></label><div class="mid"><input id="n' + k + '" value="' + esc(r.name) + '" aria-label="Name" /><div class="u3"><input id="q' + k + '" inputmode="decimal" value="' + plain(r.quantity) + '" aria-label="Menge" /><select id="e' + k + '" aria-label="Einheit">' + options(names(UNITS), r.unit) + '</select><input id="d' + k + '" type="date" value="' + day + '" aria-label="Haltbar bis" /></div>' + (t?.type === "VERBRAUCHSDATUM" ? '<p class="small warn">Verbrauchsdatum von der Packung eintragen</p>' : "") + "</div></div>"; }).join("") + '<div class="row foot">' + btn("close", "Abbrechen") + '<button class="btn btn-primary" id="fsave">Einräumen</button></div>');
  document.getElementById("fsave").onclick = () => {
    const take = rows.map((r, k) => ({ r, on: document.getElementById("u" + k).checked, name: val("n" + k), q: num(val("q" + k), NaN), unit: val("e" + k), day: fromIso(val("d" + k)) })).filter((x) => x.on); if (!take.length) return toast("Wähle mindestens einen Artikel.");
    for (const x of take) { if (!x.name) return toast("Jeder Artikel braucht einen Namen."); if (!(x.q > 0)) return toast("Prüfe die Menge bei " + x.name + "."); if (x.r.template?.type === "VERBRAUCHSDATUM" && x.day == null) return toast("Trage das Verbrauchsdatum für " + x.name + " ein."); }
    for (const { r, name, q, unit, day } of take) { const t = r.template, price = r.total ? r.total / q : r.price || (t?.unit === unit ? t.price : 0); newItem({ ...(t ? fromTemplate(t, now) : {}), name, quantity: q, unit, expiryEpochDay: day, expiryType: day == null ? "KEIN_MHD" : t?.type === "VERBRAUCHSDATUM" ? t.type : "MHD", purchasePriceEuro: Math.round(price * 1000) / 1000, weightGramsPerUnit: t?.unit === unit ? t.grams : 0, storageZone: r.zone || t?.zone || "PANTRY", category: r.category || t?.category || "OTHER" }); }
    done?.(take.map((x) => x.r)); closeModal(); changed(count(take.length, "Artikel", "Artikel") + " eingeräumt.", true);
  };
}

// ---------- Mehr ----------
const PAGES = [["emergency", "torch", "Notvorrat", "Reicht es für zehn Tage?"], ["balance", "chart", "Bilanz", "Verbraucht, verschenkt, weggeworfen"], ["keep", "clock", "Wie lange hält was?", "Nach dem Öffnen und im Gefrierfach"], ["homes", "home", "Haushalte", "Personen und weitere Orte"], ["data", "share", "Daten sichern", "Sicherung, Tabelle, Umzug"], ["trash", "trash", "Papierkorb", ""], ["settings", "gear", "Einstellungen", "Farben, Erinnerung, Sperre, Datenschutz"]];
function renderMore() {
  if (!page) return '<div class="menu wide">' + PAGES.map(([id, ic, t, n]) => '<button data-act="page:' + id + '">' + ico(ic) + "<span><b>" + t + "</b>" + (n ? "<small>" + n + "</small>" : "") + "</span></button>").join("") + "</div>";
  return MORE[page]();
}
const MORE = {
  emergency: () => { const h = home(state), e = emergency(state, T()); return '<section class="card wide"><p class="muted">Für ' + people(h.personsCount) + " und " + h.bbkTargetDays + " Tage</p>" + '<div class="result num">' + e.pct + " Prozent</div>" + bar(e.pct) + '<p class="small">' + (e.pct >= 100 ? "Dein Notvorrat ist vollständig." : "Es zählt, was ohne Strom haltbar ist. Kühlschrank und Gefrierfach bleiben außen vor.") + "</p>" + btn("homeEdit:" + h.id, "Personen und Tage ändern", "btn-block") + "</section>" + card("", e.groups.map((g) => { const x = GROUPS[g.id]; return '<div class="need"><div class="row"><b>' + x[0] + '</b><span class="num">' + plain(g.got, 1) + " von " + plain(g.need, 1) + " " + x[1] + "</span></div>" + bar(g.pct, g.pct >= 100 ? "full" : "") + '<div class="row"><span class="small">' + x[3] + "</span>" + (g.pct < 100 ? btn("prep:" + g.id, icon("plus") + "Liste", "btn-sm", 'aria-label="' + x[4] + ' auf die Einkaufsliste"') : "") + "</div></div>"; }).join(""), "wide") + '<p class="small wide">Richtwerte nach den Empfehlungen des Bundesamts für Bevölkerungsschutz und Katastrophenhilfe. Sie dienen der Orientierung, besondere Ernährung ist nicht berücksichtigt.</p>'; },
  balance: () => {
    const b = balance(state, T()), max = Math.max(0.01, ...b.months.flatMap((m) => [m.good, m.bad])); if (!b.count) return card("", empty("Sobald du Artikel als verbraucht oder weggeworfen buchst, siehst du hier, was du rettest."), "wide");
    return '<div class="trio wide"><div><small>Verbraucht</small><b class="num plus">' + eur(b.good) + '</b></div><div><small>Weggeworfen</small><b class="num minus">' + eur(b.bad) + '</b></div><div><small>Gerettet</small><b class="num">' + b.rate + " %</b></div></div>" + card("Sechs Monate", '<div class="twin">' + b.months.map((x) => '<div><span><i class="in" style="height:' + (100 * x.good) / max + '%"></i><i class="out" style="height:' + (100 * x.bad) / max + '%"></i></span><small>' + monthShort(x.n) + "</small></div>").join("") + '</div><div class="legend"><span><i class="in"></i>Verbraucht</span><span><i class="out"></i>Weggeworfen</span></div>') + card("In Kilogramm", res("Verbraucht", kg(b.goodGrams)) + res("Weggeworfen", kg(b.badGrams)) + '<p class="small">Zum Vergleich: In Deutschland landen im Schnitt rund 75 kg Lebensmittel je Person und Jahr im Müll.</p>') + (b.top.length ? card("Das landet am häufigsten im Müll", b.top.map((x) => res(x.name, count(x.n, "Mal", "Mal") + ", " + eur(x.eur))).join("") + '<p class="small">Kaufe davon kleinere Mengen oder friere rechtzeitig ein.</p>') : "");
  },
  keep: () => Object.keys(CATEGORIES).filter((c) => c !== "HOUSEHOLD" && c !== "OTHER").map((c) => { const l = TEMPLATES.filter((t) => t.category === c && t.open); return card(CATEGORIES[c][0], (l.map((t) => res(t.name, "offen " + (t.open < 14 ? count(t.open, "Tag", "Tage") : t.open < 60 ? Math.round(t.open / 7) + " Wochen" : Math.round(t.open / 30) + " Monate"))).join("") || "") + res("Eingefroren", "etwa " + Math.round(CATEGORIES[c][3] / 30) + " Monate")); }).join("") + '<p class="small wide">Das sind Erfahrungswerte bei richtiger Lagerung. Angaben auf der Packung gehen vor.</p>',
  homes: () => card("", state.households.map((h) => { const n = state.pantryItems.filter((i) => i.householdId === h.id && i.deletedAtEpochDay == null).length; return line("homeEdit:" + h.id, h.name, people(h.personsCount) + ", " + count(n, "Artikel", "Artikel"), h.id === home(state).id ? badge("Aktiv") : "", '<span class="mark" style="color:var(--accent)">' + icon("home") + "</span>"); }).join("")) + add("homeEdit", "Haushalt anlegen") + '<p class="small wide">Zum Beispiel für ein Ferienhaus oder den Garten. Vorrat und Einkaufsliste werden getrennt geführt.</p>',
  data: () => card("Verschlüsselte Sicherung", '<p class="muted">Ohne Passwort lässt sich die Datei nicht öffnen. Fotos sind nicht enthalten.</p>' + field("bkpw", "Passwort (mindestens 6 Zeichen)", "", "password", 'autocomplete="off"') + '<div class="row-wrap">' + btn("backup", "Sichern", "btn-primary") + fileBtn("bkimp", "Wiederherstellen", ".json,.vpbak,application/json,application/octet-stream") + "</div>") + card("Offene Sicherung (JSON)", '<p class="muted">Alle Einträge in lesbarer Form. Passt auch zur Android-App.</p><div class="row-wrap">' + btn("json", "Exportieren") + fileBtn("jsonimp", "Einlesen", ".json,application/json") + "</div>") + card("Tabelle (CSV)", '<p class="muted">Dein Vorrat für Excel oder Numbers.</p>' + btn("csv", "Exportieren")),
  trash: () => { const l = state.pantryItems.filter((i) => i.deletedAtEpochDay != null).sort((a, b) => b.deletedAtEpochDay - a.deletedAtEpochDay); return card("", l.map((i) => '<div class="list-item"><div class="mid"><b>' + esc(i.name) + '</b><div class="small">' + esc(amount(i.quantity, i.unit)) + ", gelöscht am " + dayShort(i.deletedAtEpochDay) + '</div></div><div class="row-wrap">' + btn("restore:" + i.id, "Zurückholen", "btn-sm") + btn("purge:" + i.id, icon("trash"), "btn-sm btn-danger", 'aria-label="Endgültig löschen"') + "</div></div>").join("") || empty("Der Papierkorb ist leer."), "wide"); },
  settings: () => { const s = state.settings; return card("Aussehen", '<div class="swatches">' + Object.entries(THEMES).map(([k, w]) => '<button class="swatch' + (s.theme === k ? " on" : "") + '" data-act="theme:' + k + '" style="background:' + w[1] + '" aria-label="' + w[0] + '" aria-pressed="' + (s.theme === k) + '"></button>').join("") + "</div>" + sw("darkMode", "Dunkel", s.darkMode) + sw("highContrast", "Hoher Kontrast", s.highContrast) + sw("reducedMotion", "Weniger Bewegung", s.reducedMotion))
    + card("Einkaufsliste", sw("autoList", "Von selbst ergänzen", s.autoList, "Wenn die Mindestmenge unterschritten ist"))
    + card("Erinnerung", sw("remind", "Bevor etwas abläuft", s.remind) + (s.remind ? grid(select("rdays", "Wie früh?", [[0, "am selben Tag"], [1, "1 Tag vorher"], [2, "2 Tage vorher"], [3, "3 Tage vorher"], [5, "5 Tage vorher"], [7, "1 Woche vorher"]], s.remindDays) + field("rat", "Uhrzeit", clock(s.remindMinute), "time")) : ""))
    + card("App-Sperre", s.pinHash ? (biometry ? sw("biometricsEnabled", biometry + " verwenden", s.biometricsEnabled) : "") + btn("lockOff", "Sperre ausschalten", "btn-block") : field("newpin", "PIN mit 4 bis 8 Ziffern", "", "password", 'inputmode="numeric" maxlength="8" autocomplete="off"') + btn("lockOn", "Sperre einschalten", "btn-block"))
    + card("Datenschutz und Hilfe", '<p class="muted">VorratPilot erhebt keine Daten. Alles bleibt auf diesem Gerät.</p><div class="row-wrap"><a class="btn" href="' + WEB + 'privacy.html" target="_blank">Datenschutzerklärung</a><a class="btn" href="' + WEB + 'support.html" target="_blank">Hilfe und Kontakt</a></div><p class="small">VorratPilot ' + VERSION + ". Haltbarkeiten sind Richtwerte. Entscheidend sind die Packung und deine Sinne.</p>")
    + card("Alles löschen", '<p class="muted">Setzt die App auf den Anfang zurück.</p>' + btn("reset", "Alle Daten zurücksetzen", "btn-danger btn-block")); },
};

// ---------- Artikel ----------
function itemSheet(i) {
  const now = T(), x = fresh(i, now), bad = unsafe(i, now); take = Math.min(i.quantity, i.quantity <= UNITS[i.unit][3] ? i.quantity : UNITS[i.unit][3]);
  openModal('<div class="ihead">' + jar(i, x) + "<div><h3>" + esc(i.name) + '</h3><p class="muted">' + esc([i.brand, amount(i.quantity, i.unit) + " " + zoneIn[i.storageZone]].filter(Boolean).join(", ")) + "</p><p>" + when(i, x) + (x.day == null ? "" : '<br><span class="small">' + (x.byOpening ? "Offen seit " + dayShort(i.openedEpochDay) + ", bald aufbrauchen" : EXPIRY[i.expiryType] + " " + date(x.day)) + "</span>") + "</p></div></div>"
    + (bad ? '<p class="note bad">Das Verbrauchsdatum ist vorbei. Bitte nicht mehr essen.</p>' : x.left < 0 && !x.byOpening ? '<p class="note">Das Mindesthaltbarkeitsdatum ist kein Wegwerfdatum. Sieh nach, rieche und probiere.</p>' : "") + '<div data-path="' + esc(i.photoPath || "") + '"></div>' + (i.notes ? "<p>" + esc(i.notes) + "</p>" : "")
    + '<div class="stepper"><button class="btn" data-act="less" aria-label="Weniger">−</button><b class="num" id="take" aria-live="polite"></b><button class="btn" data-act="more" aria-label="Mehr">+</button></div>'
    + '<div class="outs">' + (bad ? "" : btn("out:" + i.id + ":CONSUMED_SAVED", icon("check") + "Verbraucht", "btn-primary")) + btn("out:" + i.id + ":WASTED", icon("trash") + "Weggeworfen", bad ? "btn-primary" : "") + (bad ? "" : btn("out:" + i.id + ":DONATED", ico("gift") + "Verschenkt")) + "</div>"
    + '<div class="tools">' + (bad ? "" : i.isOpened ? btn("shut:" + i.id, ico("jar") + "Doch zu") : btn("openIt:" + i.id, ico("open") + "Geöffnet")) + (i.storageZone === "FREEZER" || !CATEGORIES[i.category][3] || bad ? "" : btn("freeze:" + i.id, ico("snow") + "Einfrieren")) + (onList(state, i.name) ? "" : btn("need:" + i.id, ico("cart") + "Nachkaufen")) + btn("edit:" + i.id, icon("edit") + "Ändern") + '</div><p>' + btn("close", "Schließen", "btn-block") + "</p>");
  current = i; showTake(); showPhotos();
}
function showTake() { const e = document.getElementById("take"); if (e && current) e.textContent = take >= current.quantity ? (current.quantity === 1 || current.quantity < 1 ? amount(current.quantity, current.unit) : "Alles, " + amount(current.quantity, current.unit)) : amount(take, current.unit); }
function stepTake(s) { if (!current) return; const st = UNITS[current.unit][3]; take = r3(Math.max(Math.min(st, current.quantity), Math.min(current.quantity, take + s * st))); haptic(); showTake(); }

const QUICK = [[3, "3 Tage"], [7, "1 Woche"], [30, "1 Monat"], [365, "1 Jahr"]];
function itemForm(i, pre = {}) {
  const now = T(), x = i || { ...DEFAULTS.pantryItems, id: 0, openedShelfLifeDays: 0, ...pre }, total = worth(x); picked = pre.picked || null;
  const more = grid(field("ib", "Marke", x.brand) + field("im", "Mindestmenge", x.minStock ? plain(x.minStock) : "", "number", 'placeholder="keine"')) + grid(field("io", "Haltbar nach dem Öffnen (Tage)", x.openedShelfLifeDays || "", "number") + field("ig", "Inhalt je Einheit (g oder ml)", x.weightGramsPerUnit ? plain(x.weightGramsPerUnit) : "", "number")) + grid(select("ic", "Art", names(CATEGORIES), x.category) + select("ie", "Notvorrat", [["NONE", "Zählt nicht"], ...names(GROUPS)], x.bbkGroup)) + field("in", "Notiz", x.notes) + photoField(x.photoPath);
  form(i ? "Artikel ändern" : "Einräumen", (i ? "" : '<div class="chip-row temps">' + starters().map((n) => '<button class="chip" data-act="temp:' + n + '">' + esc(n) + "</button>").join("") + "</div>") + field("iname", "Was ist es?", x.name, "text", 'list="tnames" autocomplete="off" placeholder="z. B. Joghurt"') + '<datalist id="tnames">' + TEMPLATES.map((t) => '<option value="' + esc(t.name) + '">').join("") + "</datalist>" + grid(field("iq", "Menge", plain(x.quantity), "number") + select("iu", "Einheit", names(UNITS), x.unit)) + select("iz", "Wohin?", names(ZONES), x.storageZone) + grid(select("it", "Datum", { MHD: "Haltbar bis", VERBRAUCHSDATUM: "Verbrauchen bis", KEIN_MHD: "Kein Datum" }, x.expiryType) + field("id", "Tag", x.expiryEpochDay == null ? "" : iso(x.expiryEpochDay), "date")) + '<div class="days0">' + QUICK.map(([d, n]) => btn("plus:" + d, n, "btn-sm")).join("") + '</div><p class="small" id="hint">' + esc(pre.hint || "") + "</p>" + field("ip", "Preis zusammen (€)", total ? plain(total) : "", "number", 'placeholder="freiwillig"') + lib("Mehr angeben", "Marke, Mindestmenge, Notiz, Foto", more, Boolean(i && (i.minStock || i.notes || i.photoPath))), () => {
    const q = num(val("iq"), NaN), type = val("it"), d = fromIso(val("id")), p = num(val("ip")); if (!val("iname")) return need("Gib einen Namen ein."); if (!(q > 0)) return need("Prüfe die Menge."); if (type !== "KEIN_MHD" && d == null) return need("Wähle ein Datum oder „Kein Datum“."); if (p < 0) return need("Prüfe den Preis.");
    const v = { name: val("iname"), quantity: r3(q), unit: val("iu"), storageZone: val("iz"), expiryType: type, expiryEpochDay: type === "KEIN_MHD" ? null : d, purchasePriceEuro: r3(p / q), brand: val("ib"), minStock: Math.max(0, r3(num(val("im")))), openedShelfLifeDays: Math.max(0, Math.round(num(val("io")))), weightGramsPerUnit: Math.max(0, num(val("ig"))), category: val("ic"), bbkGroup: val("ie"), notes: val("in"), photoPath: photo, barcode: x.barcode };
    if (i) Object.assign(i, v, { fullQuantity: Math.max(i.fullQuantity === i.quantity ? 0 : i.fullQuantity, v.quantity) }); else newItem(v); changed(v.name + (i ? " gespeichert." : " eingeräumt."), true);
  }, i ? drop("pantryItems", i.id, "Artikel") : "", i ? "Speichern" : "Einräumen"); showDay(); showPhotos();
}
const starters = () => { const n = new Map(); for (const e of events(state)) n.set(e.itemName, (n.get(e.itemName) || 0) + 1); const own = [...n].sort((a, b) => b[1] - a[1]).map((x) => x[0]).filter((x) => !/:/.test(x)); return [...new Set([...own, ...STARTERS])].slice(0, 16); };
function showDay() { const no = val("it") === "KEIN_MHD"; document.getElementById("id").closest(".fld").hidden = no; const d = document.querySelector(".days0"); if (d) d.hidden = no; }
/** Füllt das Formular aus Vorlage oder früherem Eintrag. */
function fill(t, name) {
  const v = fromTemplate(t, T()), set = (id, x) => { const e = document.getElementById(id); if (e) e.value = x; }; set("iname", name || t.name); set("iq", plain(v.quantity)); set("iu", v.unit); set("iz", v.storageZone); set("it", v.expiryType); set("id", v.expiryEpochDay == null ? "" : iso(v.expiryEpochDay)); set("ip", plain(v.purchasePriceEuro * v.quantity)); set("io", v.openedShelfLifeDays || ""); set("ig", v.weightGramsPerUnit || ""); set("ic", v.category); set("ie", v.bbkGroup); picked = t;
  document.getElementById("hint").textContent = t.type === "VERBRAUCHSDATUM" ? "Bitte lies das Verbrauchsdatum von der Packung ab." : t.type === "MHD" ? "Datum und Preis sind geschätzt. Prüfe sie auf der Packung." : ""; showDay();
}
function homeForm(h) {
  const x = h || { name: "", personsCount: 2, bbkTargetDays: 10 }, last = state.households.length < 2;
  form(h ? h.name : "Neuer Haushalt", field("hn", "Name", x.name, "text", 'placeholder="z. B. Ferienhaus"') + grid(field("hp", "Personen", x.personsCount, "number") + field("ht", "Notvorrat für Tage", x.bbkTargetDays, "number")) + (h && h.id !== home(state).id ? btn("useHome:" + h.id, "Zu diesem Haushalt wechseln", "btn-block") : ""), () => { const p = Math.round(num(val("hp"), NaN)), d = Math.round(num(val("ht"), NaN)); if (!val("hn")) return need("Gib einen Namen ein."); if (!(p >= 1 && p <= 20)) return need("1 bis 20 Personen sind möglich."); if (!(d >= 1 && d <= 30)) return need("1 bis 30 Tage sind möglich."); const v = { name: val("hn"), personsCount: p, bbkTargetDays: d }; if (h) Object.assign(h, v); else make(state, "households", v); changed("Haushalt gespeichert.", true); }, h && !last ? drop("households", h.id, "Haushalt") : "");
}

async function importText(read) {
  try {
    const p = readPayload(await read());
    openModal("<h3>Sicherung einlesen?</h3><p>Sie enthält " + count(p.pantryItems.filter((x) => x.deletedAtEpochDay == null).length, "Artikel", "Artikel") + ", " + count(p.shoppingItems.length, "Eintrag", "Einträge") + " auf der Einkaufsliste und " + count(p.customRecipes.length, "eigenes Rezept", "eigene Rezepte") + '. Alles auf diesem Gerät wird ersetzt.</p><div class="row">' + btn("close", "Abbrechen") + '<button class="btn btn-primary" id="impok">Ersetzen</button></div>');
    document.getElementById("impok").onclick = () => { for (const k of LISTS) state[k] = p[k]; Object.assign(state.settings, { householdId: p.households[0].id, onboardingDone: true }); setup = false; closeModal(); changed("Sicherung eingelesen.", true); };
  } catch (e) { toast(/VorratPilot/.test(e?.message || "") ? e.message : "Die Datei lässt sich nicht lesen. Stimmt das Passwort?"); }
}
async function resetAll() {
  try { const p = await Cap.LocalNotifications?.getPending(); if (p?.notifications?.length) await Cap.LocalNotifications.cancel({ notifications: p.notifications.map((n) => ({ id: n.id })) }); } catch {}
  try { await Native?.setPrivacy?.({ on: false }); } catch {}
  try { await Cap.Filesystem?.rmdir({ path: "fotos", directory: "DATA", recursive: true }); } catch {}
  clearState(); location.reload();
}

// ---------- Aktionen ----------
const opt = (k, id) => (id ? byId(k, id) : null);
const GONE = { pantryItems: "Gelöscht. Liegt im Papierkorb.", shoppingItems: "Von der Liste genommen.", customRecipes: "Rezept gelöscht.", households: "Haushalt gelöscht." };
const wish = (name, more) => { putOnList(state, name, more); changed(name + " steht auf der Liste.", true); };
const A = {
  close: closeModal, page: (p) => { tab = 4; page = p; render(); }, back: () => { page = ""; render(); },
  item: (id) => itemSheet(byId("pantryItems", id)), edit: (id) => itemForm(byId("pantryItems", id)), stow: () => itemForm(null), less: () => stepTake(-1), more: () => stepTake(1),
  out: (id, how) => { const i = byId("pantryItems", id), q = Math.min(take, i.quantity), text = amount(q, i.unit) + " " + i.name, listed = consume(state, i, q, how, T(), state.settings.autoList); closeModal(); changed(text + { CONSUMED_SAVED: " verbraucht.", WASTED: " weggeworfen.", DONATED: " verschenkt." }[how] + (listed ? " Steht auf der Einkaufsliste." : ""), true); },
  openIt: (id) => { const i = byId("pantryItems", id); Object.assign(i, { isOpened: true, openedEpochDay: T() }); if (i.storageZone === "PANTRY" && i.category === "CANNED" || i.name === "H-Milch" || i.name === "Haferdrink") i.storageZone = "FRIDGE"; closeModal(); changed(i.name + " ist offen, " + leftText(fresh(i, T())) + (i.storageZone === "FRIDGE" ? ". Ab in den Kühlschrank." : "."), true); }, shut: (id) => { Object.assign(byId("pantryItems", id), { isOpened: false, openedEpochDay: null }); closeModal(); changed("Wieder als verschlossen geführt.", true); },
  freeze: (id) => { const i = byId("pantryItems", id); if (!freeze(i, T())) return; closeModal(); changed(i.name + " eingefroren, " + leftText(fresh(i, T())) + ".", true); },
  need: (id) => { const i = byId("pantryItems", id), have = stockOf(state, i.name); closeModal(); wish(i.name, { category: i.category, storageZone: i.storageZone, unit: i.unit, quantity: i.minStock > have ? r3(i.minStock - have) : Math.max(1, template(i.name)?.unit === i.unit ? template(i.name).quantity : 1), estimatedPriceEuro: i.purchasePriceEuro }); },
  needAll: () => { const l = low(state); for (const i of l) putOnList(state, i.name, { category: i.category, storageZone: i.storageZone, unit: i.unit, quantity: r3(i.minStock - stockOf(state, i.name)), estimatedPriceEuro: i.purchasePriceEuro }); changed(count(l.length, "Eintrag", "Einträge") + " auf der Liste.", true); },
  temp: (n) => { const t = template(n); if (t) fill(t, n); else document.getElementById("iname").value = n; haptic(); }, plus: (d) => { document.getElementById("id").value = iso(T() + Number(d)); haptic(); },
  filter: (k) => { filter = k; render(); }, rf: (k) => { rf = k; render(); },
  recipe: (id) => recipeSheet(id), cooked: (id) => cookedSheet(id), missing: (id) => { const r = recipes(state, T()).find((x) => x.id === id); for (const f of r.missing) putOnList(state, f, { sourceHint: "für " + r.title }); closeModal(); changed(count(r.missing.length, "Zutat", "Zutaten") + " auf der Liste.", true); }, ownRecipe: (id) => recipeForm(opt("customRecipes", id)),
  quick: () => { const v = parseEntry(val("quick")); if (!v) return toast("Schreib auf, was fehlt."); const old = onList(state, v.name); if (old && old.unit === v.unit) old.quantity = r3(old.quantity + v.quantity); else make(state, "shoppingItems", { householdId: home(state).id, createdEpochDay: T(), ...v }); changed(v.name + " steht auf der Liste.", true); document.getElementById("quick")?.focus(); },
  wish: (n) => wish(decodeURIComponent(n)), shop: (id) => shopForm(byId("shoppingItems", id)),
  unpack: () => { const l = shopping(state).filter((s) => s.isChecked); unpackSheet(l.map((s) => ({ id: s.id, name: s.name, quantity: s.quantity, unit: s.unit, price: s.estimatedPriceEuro, category: s.category, template: template(s.name) })), "Einkauf einräumen", (done) => { const ids = new Set(done.map((r) => r.id)); state.shoppingItems = state.shoppingItems.filter((s) => !ids.has(s.id)); }); },
  shareList: async () => { const text = listText(state); if (Cap.Share) { try { await Cap.Share.share({ title: "Einkaufsliste", text }); } catch {} } else shareFile("Einkaufsliste.txt", text, "Einkaufsliste"); },
  prep: (g) => { const x = GROUPS[g], e = emergency(state, T()).groups.find((y) => y.id === g), t = TEMPLATES.find((y) => y.name === x[4]); wish(x[4], { category: x[5], unit: x[6], storageZone: "EMERGENCY", quantity: Math.max(1, Math.ceil((e.miss * 1000) / (t?.grams || UNITS[x[6]][2]))), sourceHint: "Notvorrat" }); },
  homeEdit: (id) => homeForm(opt("households", id)), useHome: (id) => { state.settings.householdId = Number(id); filter = "ALL"; closeModal(); changed("Du siehst jetzt „" + home(state).name + "“.", true); },
  del: (k, id) => { const x = byId(k, id); if (k === "pantryItems") x.deletedAtEpochDay = T(); else { state[k] = state[k].filter((y) => y !== x); if (k === "households") { for (const l of ["pantryItems", "shoppingItems", "rescueEvents"]) state[l] = state[l].filter((y) => y.householdId !== x.id); state.settings.householdId = home(state).id; } } closeModal(); changed(GONE[k], true); },
  restore: (id) => { byId("pantryItems", id).deletedAtEpochDay = null; changed("Zurückgeholt.", true); }, purge: (id) => { state.pantryItems = state.pantryItems.filter((t) => t.id !== Number(id)); changed("Endgültig gelöscht.", true); },
  scan: () => openModal("<h3>Was möchtest du scannen?</h3>" + btn("scanLabel", ico("jar") + "Etikett mit Datum", "btn-primary btn-block big") + btn("scanBon", icon("list") + "Kassenbon", "btn-block big gap2") + '<p class="small">Beim Kassenbon legst du alle erkannten Lebensmittel auf einmal ab. Die Bilder werden nur auf deinem Gerät gelesen.</p>' + btn("close", "Abbrechen", "btn-block")),
  scanLabel: () => camera(takeLabel, "Text vom Etikett"), scanBon: () => camera(takeBon, "Text vom Kassenbon"),
  csv: () => { if (!items(state).length) return toast("Dein Vorrat ist noch leer."); shareFile("VorratPilot-Vorrat.csv", "\uFEFF" + csv(state, T()), "Vorrat"); }, json: () => shareFile("VorratPilot-Daten.json", JSON.stringify(payload(state), null, 2), "VorratPilot-Daten"),
  backup: async () => { const pw = val("bkpw"); if (pw.length < 6) return toast("Das Passwort braucht mindestens 6 Zeichen."); let b; try { b = await encrypt(payload(state), pw); } catch { return toast("Die Sicherung hat nicht geklappt."); } await shareFile("VorratPilot-Sicherung.json", b, "VorratPilot-Sicherung"); },
  setup: () => { setup = true; haptic(); render(); }, unsetup: () => { setup = false; render(); }, pers: (n) => { persons = Math.max(1, Math.min(12, persons + Number(n))); haptic(); render(); }, have: (n) => { if (!chosen.delete(n)) chosen.add(n); haptic(); const e = document.querySelector('[data-act="have:' + n + '"]'); e.classList.toggle("on", chosen.has(n)); e.setAttribute("aria-pressed", chosen.has(n)); },
  begin: () => { const s = emptyState(); s.settings = { ...state.settings, onboardingDone: true }; s.settings.householdId = make(s, "households", { name: "Zuhause", personsCount: persons }).id; state = s; for (const n of chosen) newItem(fromTemplate(TEMPLATES.find((t) => t.name === n), T())); const k = chosen.size; chosen.clear(); setup = false; tab = 0; haptic("MEDIUM"); changed(k ? count(k, "Artikel", "Artikel") + " eingeräumt. Tippe auf ein Glas, um das Datum anzupassen." : ""); },
  example: () => { state = exampleState(state.settings); tab = 0; changed("Beispiel angelegt. Unter „Einstellungen“ kannst du alles zurücksetzen."); },
  theme: (k) => { state.settings.theme = k; changed(); },
  lockOn: () => { const pin = val("newpin"); if (!/^\d{4,8}$/.test(pin)) return toast("Die PIN braucht 4 bis 8 Ziffern."); state.settings.pinHash = hashPin(pin); try { Native?.setPrivacy?.({ on: true }); } catch {} changed("App-Sperre ist an."); },
  lockOff: () => { Object.assign(state.settings, { pinHash: null, biometricsEnabled: false }); try { Native?.setPrivacy?.({ on: false }); } catch {} changed("App-Sperre ist aus."); },
  reset: () => openModal('<h3>Alle Daten zurücksetzen?</h3><p>Vorrat, Einkaufsliste, Bilanz, Fotos und Einstellungen auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen. Sichere deine Daten vorher unter „Daten sichern“.</p><div class="row">' + btn("close", "Abbrechen") + btn("resetNow", "Alles löschen", "btn-danger") + "</div>"), resetNow: resetAll,
};
async function camera(done, title) {
  const paste = () => form(title, field("rt", "Text einfügen", "", "textarea", 'style="min-height:150px"'), () => { const t = val("rt"); if (!t) return need("Füge zuerst Text ein."); setTimeout(() => done(t, null)); }, "", "Auslesen");
  closeModal();
  try { const shot = await Native?.scanDocument?.(); if (!shot) return paste(); if (!shot.pages?.length) return; toast("Wird gelesen …"); const texts = []; for (const p of shot.pages) texts.push((await Native.recognize({ data: p }))?.text || ""); done(texts.join("\n"), shot.pages[0]); }
  catch (e) { if (/cancel/i.test(String(e?.message))) return; if (/unavailable/.test(String(e?.message))) return paste(); toast("Der Scan hat nicht geklappt. Erlaube die Kamera in den iOS-Einstellungen."); }
}
/** Ein schon bekannter Strichcode füllt Name, Marke und Ort wie beim letzten Mal. */
function takeLabel(text) {
  const r = readLabel(text, T()), known = r.barcode ? [...state.pantryItems].reverse().find((i) => i.barcode === r.barcode) : null, t = r.template, base = known ? { name: known.name, brand: known.brand, category: known.category, storageZone: known.storageZone, unit: known.unit, quantity: known.fullQuantity || 1, minStock: known.minStock, openedShelfLifeDays: known.openedShelfLifeDays, purchasePriceEuro: known.purchasePriceEuro, weightGramsPerUnit: known.weightGramsPerUnit, bbkGroup: known.bbkGroup } : t ? fromTemplate(t, T()) : {};
  itemForm(null, { ...base, name: base.name || r.name, expiryEpochDay: r.day, expiryType: r.type, ...(r.grams && !["KILOGRAMM", "LITER", "GRAMM", "MILLILITER"].includes(base.unit) ? { weightGramsPerUnit: r.grams } : {}), barcode: r.barcode, hint: r.day == null ? "" : "Vom Etikett gelesen. Bitte kurz vergleichen.", picked: t }); if (r.day == null) toast("Kein Datum erkannt. Bitte trage es ein.");
}
function takeBon(text) { const l = readBon(text); if (!l.length) return toast("Auf dem Bon habe ich keine Lebensmittel erkannt."); unpackSheet(l.map((x) => ({ ...x, unit: x.template?.unit || "PACKUNG" })), count(l.length, "Zeile", "Zeilen") + " vom Kassenbon"); }

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab],[data-sub],[data-act]");
  if (!t) return;
  if (t.dataset.tab) { tab = Number(t.dataset.tab); page = ""; query = ""; filter = "ALL"; rf = "ALL"; haptic(); return render(); }
  if (t.dataset.sub) { const [k, i] = t.dataset.sub.split(":"); sub[k] = Number(i); return render(); }
  const [n, ...a] = t.dataset.act.split(":"); A[n]?.(...a);
});
document.addEventListener("keydown", (e) => { if (e.target.id === "quick" && e.key === "Enter") { e.preventDefault(); A.quick(); } });
document.addEventListener("change", async (e) => {
  const t = e.target, d = t.dataset;
  if (d.set) { state.settings[d.set] = t.checked; if (REMIND.includes(d.set) && t.checked) { saveState(state); if (!(await remind(true))) { state.settings[d.set] = false; toast("Erlaube Mitteilungen in den iOS-Einstellungen."); } } changed(); }
  else if (d.buy) { byId("shoppingItems", d.buy).isChecked = t.checked; haptic(); changed(); }
  else if (t.id === "rdays") { state.settings.remindDays = Number(t.value); changed(); }
  else if (t.id === "rat") { const [h, mi] = t.value.split(":").map(Number); state.settings.remindMinute = Number.isFinite(h * 60 + mi) ? h * 60 + mi : 1020; changed(); }
  else if (t.id === "it") showDay();
  else if (t.id === "iname") { const n = template(t.value); if (n && n !== picked && !document.getElementById("id").value && document.getElementById("hint")) fill(n, t.value.trim()); }
  else if (t.id === "pfile" && t.files[0]) { const f = t.files[0]; t.value = ""; try { photo = await storePhoto(await shrink(f)); document.getElementById("pshow").dataset.path = photo; showPhotos(); } catch { toast("Das Bild lässt sich nicht öffnen."); } }
  else if (t.id === "jsonimp" && t.files[0]) { const f = t.files[0]; t.value = ""; importText(async () => { const p = JSON.parse(await f.text()); if (p.format) throw new Error("Diese VorratPilot-Sicherung ist verschlüsselt. Öffne sie oben mit dem Passwort."); return p; }); }
  else if (t.id === "bkimp" && t.files[0]) { const f = t.files[0], pw = val("bkpw"); t.value = ""; if (!pw) return toast("Gib zuerst das Passwort der Sicherung ein."); importText(async () => decrypt(await f.text(), pw)); }
});
document.addEventListener("input", (e) => { if (e.target.id === "q") { query = e.target.value; document.getElementById("stock").innerHTML = stockList(); } });

// ---------- Rahmen ----------
function renderOnboarding(app) {
  if (!setup) { const t = (n, q, d, id) => ({ ...fromTemplate(TEMPLATES.find((x) => x.name === n), T()), id, quantity: q, fullQuantity: 1, expiryEpochDay: T() + d }); app.innerHTML = '<div class="onboarding"><div class="intro"><div aria-hidden="true" class="demo shelf">' + [t("Marmelade", 0.7, 90, 901), t("Joghurt", 0.45, 2, 902), t("Nudeln", 1, 300, 903)].map((i) => '<span class="jar">' + jar(i, fresh(i, T())) + "</span>").join("") + '</div><h1>Was muss zuerst gegessen werden?</h1><p class="muted">Dein Vorrat als Regal: Auf einen Blick siehst du, was bald abläuft, was fehlt und was sich daraus kochen lässt. Ohne Konto, ohne Werbung, auch ohne Internet.</p></div>' + btn("setup", "Los geht’s", "btn-primary btn-block big") + btn("example", "Mit Beispieldaten ansehen", "btn-block plain") + "</div>"; }
  else app.innerHTML = '<div class="onboarding"><h1>Was hast du zu Hause?</h1><p class="muted">Tippe an, was da ist. Die Haltbarkeit wird geschätzt, du kannst sie später anpassen.</p><div class="row-wrap starters">' + STARTERS.map((n) => '<button class="chip' + (chosen.has(n) ? " on" : "") + '" data-act="have:' + n + '" aria-pressed="' + chosen.has(n) + '">' + esc(n) + "</button>").join("") + '</div><section class="card"><div class="row"><b>Für wie viele Personen?</b><div class="stepper small3"><button class="btn" data-act="pers:-1" aria-label="Weniger">−</button><b class="num">' + persons + '</b><button class="btn" data-act="pers:1" aria-label="Mehr">+</button></div></div></section><div class="row">' + btn("unsetup", "Zurück") + btn("begin", "Fertig", "btn-primary grow") + "</div></div>";
}
function renderLock(app) {
  app.innerHTML = '<div class="lock-screen">' + icon("lock") + '<h2>VorratPilot ist gesperrt</h2><input id="pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" aria-label="PIN" style="max-width:220px;text-align:center;font-size:22px;letter-spacing:6px" /><p class="danger" id="pinerr"></p><div class="row-wrap" style="justify-content:center"><button class="btn btn-primary" id="unlock">Entsperren</button>' + (biometry && state.settings.biometricsEnabled ? '<button class="btn" id="bio">' + esc(biometry) + "</button>" : "") + "</div></div>";
  const open = () => { if (verifyPin(val("pin"), state.settings.pinHash)) { locked = false; render(); } else document.getElementById("pinerr").textContent = "Die PIN stimmt nicht."; };
  document.getElementById("unlock").onclick = open; document.getElementById("pin").onkeydown = (e) => { if (e.key === "Enter") open(); };
  const b = document.getElementById("bio"); if (b) b.onclick = biometric;
}
async function biometric() { try { if ((await Native?.authenticate?.({ reason: "VorratPilot entsperren" }))?.ok) { locked = false; render(); } } catch {} }

const TABS = [["jar", "Heute"], ["shelf", "Vorrat"], ["pot", "Rezepte"], ["cart", "Einkauf"], ["more", "Mehr"]];
const TITLES = ["", "Vorrat", "Rezepte", "Einkauf", "Mehr"];
const view = { at: "", top: 0 };
let shown = -1;
function render() {
  const app = document.getElementById("app"), old = document.querySelector(".onboarding"); view.top = document.getElementById("content")?.scrollTop ?? old?.scrollTop ?? 0; const chips = document.querySelector(".filters")?.scrollLeft; applyTheme();
  if (locked) { closeModal(); return renderLock(app); }
  if (!state.settings.onboardingDone || !state.households.length) { renderOnboarding(app); if (setup) app.firstChild.scrollTop = view.top; return; }
  const title = tab === 4 && page ? PAGES.find((x) => x[0] === page)[2] : tab ? TITLES[tab] : dayLong(T()), open = shopping(state).filter((s) => !s.isChecked).length;
  app.innerHTML = '<header class="topbar">' + (tab === 4 && page ? '<button class="back" data-act="back" aria-label="Zurück">‹</button>' : "") + "<h1>" + esc(title) + "</h1>" + (state.households.length > 1 && tab < 4 ? btn("page:homes", esc(home(state).name), "btn-sm") : "") + '</header><main class="content scroll" id="content">' + [renderToday, renderStock, renderCook, renderShop, renderMore][tab]() + '</main><nav class="tabbar" aria-label="Bereiche">' + TABS.map((x, i) => '<button class="tab' + (i === tab ? " active" : "") + '" data-tab="' + i + '"' + (i === tab ? ' aria-current="page"' : "") + ">" + ico(x[0]) + (i === 3 && open ? '<span class="pill">' + open + "</span>" : "") + x[1] + "</button>").join("") + "</nav>";
  const c = document.getElementById("content"), at = tab + page + Object.values(sub).join() + rf; if (at === view.at) c.scrollTop = view.top; view.at = at; if (chips != null && document.querySelector(".filters")) document.querySelector(".filters").scrollLeft = chips; else revealActive(c); shown = T();
}
render(); remind();
(async () => { try { biometry = (await Native?.features?.())?.biometry || ""; } catch {} try { await Native?.setPrivacy?.({ on: Boolean(state.settings.pinHash) }); } catch {} if (biometry && !document.querySelector(".modal-sheet") && !setup && (locked || page === "settings")) render(); if (locked && biometry && state.settings.biometricsEnabled) biometric(); })();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { if (state.settings.pinHash) { locked = true; render(); } } else if (shown !== T() && !document.querySelector(".modal-sheet") && !locked && !setup) { render(); remind(); } });
// Zugriff für die automatischen Aufnahmen (ci/demo.js); im Store-Build ist __demo nie gesetzt.
if (window.__demo) window.__gp = { exampleState, payload, readPayload, encrypt, decrypt, readLabel, readBon, takeLabel, takeBon, today: T, iso, A, get state() { return state; }, set state(v) { state = v; saveState(state); render(); }, go(t, k, i) { tab = t; page = typeof k === "string" && t === 4 ? k : ""; if (k && t !== 4) sub[k] = i; query = ""; filter = "ALL"; rf = "ALL"; closeModal(); render(); } };
