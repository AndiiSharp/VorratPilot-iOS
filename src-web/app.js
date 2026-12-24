import {
  STORAGE_ZONES, FOOD_CATEGORIES, EXPIRY_TYPES, ITEM_UNITS, FRESHNESS_STATUS, BBK_GROUPS,
  PANTRY_TEMPLATES, ACCENT_THEMES, uid, epochDayFromDate, epochDayFromIso, isoFromEpochDay,
  formatDateDe, formatDe, formatEur, evaluateItem, computeCockpitMetrics, simulateWasteReduction,
  evaluateBbkReadiness, parsePantryOcrText, matchRecipes, buildPantryCsv,
  encodePlainBackup, decodePlainBackup, encodeEncryptedBackup, decodeEncryptedBackup, isEncryptedBackup, hashPin,
} from "./domain.js";
import { loadState, saveState, createDemoData, resetState } from "./store.js";

const Cap = window.Capacitor?.Plugins || {};
const VorratNative = Cap.VorratNative;

let state = loadState();
let tab = "cockpit";
let zoneFilter = "ALL";
let searchQuery = "";
let rescueSub = "recipes"; // recipes | bbk | sim
let locked = Boolean(state.settings.pinHash);
let nativeFeatures = { documents: false, biometry: "" };

const persist = () => saveState(state);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(msg) {
  const root = document.getElementById("toast-root");
  root.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  clearTimeout(window.__vpToast);
  window.__vpToast = setTimeout(() => { root.innerHTML = ""; }, 2500);
}
function applyTheme() {
  const t = ACCENT_THEMES.find((a) => a.id === state.settings.accentTheme) || ACCENT_THEMES[0];
  document.documentElement.style.setProperty("--accent", t.primary);
  document.documentElement.style.setProperty("--accent-2", t.secondary);
}
function openModal(html, bind) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-backdrop" id="mbg"><div class="modal-sheet">${html}</div></div>`;
  document.getElementById("mbg").onclick = (e) => { if (e.target.id === "mbg") closeModal(); };
  if (bind) bind(root);
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }

async function shareFile(filename, content, title) {
  try {
    if (Cap.Filesystem && Cap.Share) {
      const b64 = btoa(unescape(encodeURIComponent(content)));
      const res = await Cap.Filesystem.writeFile({ path: filename, data: b64, directory: "CACHE" });
      await Cap.Share.share({ title, url: res.uri });
      return;
    }
  } catch {}
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  a.download = filename; a.click();
  toast(`${filename} exportiert`);
}

function statusBadge(st) {
  if (st === "EXPIRED") return '<span class="badge badge-bad">Abgelaufen</span>';
  if (st === "CRITICAL") return '<span class="badge badge-bad">Kritisch</span>';
  if (st === "SOON") return '<span class="badge badge-warn">Bald fällig</span>';
  if (st === "FRESH") return '<span class="badge badge-good">Frisch</span>';
  return '<span class="badge badge-info">Ohne MHD</span>';
}

function renderLock() {
  document.getElementById("app").innerHTML = `<div class="lock-screen"><div style="font-size:48px">🥫</div><h1>VorratPilot gesperrt</h1><div style="width:100%;max-width:260px;margin-top:14px"><div class="field"><input id="pin-in" type="password" inputmode="numeric" placeholder="PIN" style="text-align:center;font-size:20px" /></div><button class="btn btn-primary btn-block" id="pin-go">Entsperren</button>${state.settings.biometricsEnabled && nativeFeatures.biometry ? `<button class="btn btn-block" id="bio-go" style="margin-top:10px">Mit ${esc(nativeFeatures.biometry)}</button>` : ""}</div></div>`;
  document.getElementById("pin-go").onclick = () => { if (hashPin(document.getElementById("pin-in").value.trim()) === state.settings.pinHash) { locked = false; render(); } else toast("Falsche PIN"); };
  const b = document.getElementById("bio-go");
  if (b) b.onclick = async () => { try { const r = await VorratNative.authenticate({ reason: "VorratPilot entsperren" }); if (r?.ok) { locked = false; render(); } } catch {} };
}

function renderOnboarding() {
  document.getElementById("app").innerHTML = `<div class="onboarding"><div class="card hero-card" style="text-align:center;padding:24px 18px"><div style="font-size:52px">🥫🌿</div><h1 style="margin:6px 0">Willkommen bei VorratPilot</h1><p class="topbar-sub" style="line-height:1.5;margin-bottom:16px">Dein 100 % offline Vorrats-, MHD- & BBK-Notvorrat-Cockpit. Nie wieder Lebensmittel vergessen.</p><div style="text-align:left;font-size:13px;display:grid;gap:7px;margin-bottom:18px"><div>✔ MHD- & Verbrauchsdatum-Ampel inkl. Angebrochen-Regel</div><div>✔ Offline-Kamera-OCR für deutsche MHD-Etiketten & EAN</div><div>✔ Reste-Rezepte nach Dringlichkeit + Einkaufsliste</div><div>✔ BBK-10-Tage-Notvorrat-Rechner & Retter-Bilanz (CO₂ & €)</div><div>✔ AES-256-GCM Tresor-Backup — 100 % offline</div></div><button class="btn btn-primary btn-block" id="ob-demo">Mit Demo-Vorrat starten</button><button class="btn btn-block" id="ob-empty" style="margin-top:10px">Leer starten</button></div></div>`;
  document.getElementById("ob-demo").onclick = () => { state = createDemoData(); persist(); render(); toast("Demo-Vorrat geladen"); };
  document.getElementById("ob-empty").onclick = () => { state.settings.onboardingDone = true; persist(); render(); };
}

function renderCockpit() {
  const today = epochDayFromDate();
  const m = computeCockpitMetrics(state.pantryItems, state.rescueEvents, today);
  const urgent = state.pantryItems
    .filter((i) => !i.deletedAtEpochDay && i.quantity > 0)
    .map((i) => ({ item: i, info: evaluateItem(i, today) }))
    .filter((x) => x.info.status === "EXPIRED" || x.info.status === "CRITICAL" || x.info.status === "SOON")
    .sort((a, b) => (a.info.daysRemaining ?? 999) - (b.info.daysRemaining ?? 999));

  return `
    <div class="card hero-card">
      <div class="row"><div><div class="topbar-sub">Frische-Score</div><div class="hero-val">${m.freshnessScore} / 100</div></div><span class="badge badge-good">Gerettet: ${formatEur(m.savedEuro)}</span></div>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Artikel aktiv</div><div class="kpi-val">${m.activeCount}</div></div>
        <div class="kpi-box"><div class="kpi-label">Vorrat-Wert</div><div class="kpi-val">${formatEur(m.totalValueEuro)}</div></div>
        <div class="kpi-box"><div class="kpi-label">Kritisch / Abgel.</div><div class="kpi-val" style="color:${(m.expiredCount + m.criticalCount) > 0 ? "var(--bad)" : "var(--good)"}">${m.expiredCount + m.criticalCount}</div></div>
        <div class="kpi-box"><div class="kpi-label">CO₂ gerettet</div><div class="kpi-val">${formatDe(m.savedCo2Kg, 1)} kg</div></div>
      </div>
      <div class="row" style="margin-top:14px">
        <button class="btn btn-primary" style="flex:1" id="cta-add">+ Artikel</button>
        <button class="btn" id="cta-ocr">📷 MHD-OCR</button>
      </div>
    </div>
    <div class="section-title">Bald fällig & Kritisch (${urgent.length})</div>
    <div class="card">
      ${urgent.length ? urgent.slice(0, 6).map(({ item, info }) => `
        <div class="list-item">
          <div>
            <strong>${esc(item.name)}</strong>
            <div class="topbar-sub">${esc(STORAGE_ZONES[item.storageZone]?.shortLabel || "")} · ${item.quantity} ${ITEM_UNITS[item.unit]?.shortLabel || ""} · MHD ${formatDateDe(info.effectiveExpiryEpochDay)} ${info.isShortenedByOpened ? "(angebrochen)" : ""}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
            ${statusBadge(info.status)}
            <button class="btn btn-sm" data-consume="${esc(item.id)}">✔ Gerettet</button>
          </div>
        </div>
      `).join("") : '<div class="topbar-sub">Alle Vorräte sind frisch!</div>'}
    </div>
  `;
}

function renderInventory() {
  const today = epochDayFromDate();
  const q = searchQuery.trim().toLowerCase();
  const list = state.pantryItems
    .filter((i) => !i.deletedAtEpochDay && i.quantity > 0)
    .filter((i) => zoneFilter === "ALL" || i.storageZone === zoneFilter)
    .filter((i) => !q || [i.name, i.brand, i.notes].join(" ").toLowerCase().includes(q))
    .map((i) => ({ item: i, info: evaluateItem(i, today) }))
    .sort((a, b) => (FRESHNESS_STATUS[a.info.status]?.priority ?? 9) - (FRESHNESS_STATUS[b.info.status]?.priority ?? 9));

  return `
    <div class="chip-row">
      <button class="chip ${zoneFilter === "ALL" ? "active" : ""}" data-zone="ALL">Alle</button>
      ${Object.values(STORAGE_ZONES).map((z) => `<button class="chip ${zoneFilter === z.id ? "active" : ""}" data-zone="${z.id}">${esc(z.shortLabel)}</button>`).join("")}
    </div>
    <div class="row" style="margin-bottom:10px">
      <input id="inv-search" value="${esc(searchQuery)}" placeholder="Artikel oder Marke suchen…" style="flex:1;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text)" />
      <button class="btn btn-primary btn-sm" id="inv-add">+ Neu</button>
      <button class="btn btn-sm" id="inv-ocr">📷</button>
    </div>
    <div class="card">
      ${list.length ? list.map(({ item, info }) => `
        <div class="list-item">
          <div style="flex:1">
            <div class="row"><strong>${esc(item.name)}</strong>${statusBadge(info.status)}</div>
            <div class="topbar-sub">${item.quantity} ${ITEM_UNITS[item.unit]?.shortLabel || ""} · ${esc(STORAGE_ZONES[item.storageZone]?.label || "")} · ${info.effectiveExpiryEpochDay ? `MHD ${formatDateDe(info.effectiveExpiryEpochDay)}` : "Ohne MHD"}</div>
            ${info.isLowStock ? '<div class="topbar-sub" style="color:var(--warn)">⚠ Mindestbestand unterschritten</div>' : ""}
            <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn btn-sm" data-consume="${esc(item.id)}">✔ Verbraucht</button>
              <button class="btn btn-sm" data-open-item="${esc(item.id)}">${item.isOpened ? "Angebrochen ✓" : "Anbrechen"}</button>
              <button class="btn btn-sm" data-to-shop="${esc(item.id)}">🛒</button>
              <button class="btn btn-sm btn-danger" data-waste="${esc(item.id)}">Entsorgt</button>
            </div>
          </div>
        </div>
      `).join("") : '<div class="topbar-sub">Keine Artikel gefunden.</div>'}
    </div>
  `;
}

function renderShopping() {
  const sorted = [...state.shoppingItems].sort((a, b) => Number(a.checked) - Number(b.checked) || (FOOD_CATEGORIES[a.category]?.aisleOrder ?? 99) - (FOOD_CATEGORIES[b.category]?.aisleOrder ?? 99));
  return `
    <div class="card">
      <div class="row" style="margin-bottom:10px"><strong>Einkaufsliste (${sorted.filter((x) => !x.checked).length} offen)</strong><button class="btn btn-primary btn-sm" id="add-shop">+ Artikel</button></div>
      ${sorted.length ? sorted.map((s) => `
        <div class="switch-row">
          <label style="display:flex;align-items:center;gap:10px;flex:1;cursor:pointer">
            <input type="checkbox" data-shop-chk="${esc(s.id)}" ${s.checked ? "checked" : ""} />
            <span style="${s.checked ? "text-decoration:line-through;opacity:0.6" : ""}"><strong>${esc(s.name)}</strong> (${s.quantity} ${ITEM_UNITS[s.unit]?.shortLabel || ""})</span>
          </label>
          <button class="btn btn-sm btn-danger" data-shop-del="${esc(s.id)}">✕</button>
        </div>
      `).join("") : '<div class="topbar-sub">Einkaufsliste ist leer.</div>'}
    </div>
  `;
}

function renderRescue() {
  const today = epochDayFromDate();
  let body = "";
  if (rescueSub === "recipes") {
    const matches = matchRecipes(state.pantryItems, state.customRecipes, today);
    body = `<div class="card"><strong>Reste-Rezepte nach Dringlichkeit</strong>${matches.map((m) => `
      <div class="list-item">
        <div>
          <strong>${esc(m.recipe.title)}</strong> <span class="topbar-sub">(${m.recipe.minutes} Min.)</span>
          <div class="topbar-sub">Zutaten: ${esc((m.recipe.ingredients || []).join(", "))}</div>
          <div class="topbar-sub">${esc(m.recipe.note || "")}</div>
        </div>
        <div style="text-align:right">
          <span class="badge ${m.rescuedCriticalCount > 0 ? "badge-warn" : "badge-good"}">${m.coveragePercent}% da</span>
          ${m.rescuedCriticalCount > 0 ? `<div class="topbar-sub" style="margin-top:4px">Rettet ${m.rescuedCriticalCount}</div>` : ""}
        </div>
      </div>
    `).join("")}</div>`;
  } else if (rescueSub === "bbk") {
    const rep = evaluateBbkReadiness(state.pantryItems, state.settings.personsCount || 2, state.settings.targetBbkDays || 10);
    body = `<div class="card hero-card">
      <div class="row"><div><div class="topbar-sub">BBK-Notvorrat (${rep.personsCount} Pers. · ${rep.targetDays} Tage)</div><div class="hero-val">${rep.overallPercent} %</div></div>
      <div style="display:flex;gap:6px"><button class="btn btn-sm" id="bbk-minus">− Pers.</button><button class="btn btn-sm" id="bbk-plus">+ Pers.</button></div></div>
      <div style="margin-top:12px">${rep.groups.map((g) => `
        <div style="margin-bottom:10px">
          <div class="row" style="font-size:13px"><span>${esc(g.label)}</span><strong>${formatDe(g.currentAmount, 1)} / ${formatDe(g.targetAmount, 1)} ${g.unitLabel} (${g.percent}%)</strong></div>
          <div class="bar-bg"><div class="bar-fill" style="width:${g.percent}%"></div></div>
        </div>
      `).join("")}</div>
    </div>`;
  } else {
    const sim = simulateWasteReduction(state.settings.personsCount || 2, 50);
    body = `<div class="card" id="vp-sim">
      <strong>Lebensmittelretter-Simulator (UBA-Referenzwerte)</strong>
      <div class="field-grid" style="margin-top:10px">
        <div class="field"><label>Personen im Haushalt</label><input id="vs-p" type="number" value="${state.settings.personsCount || 2}" /></div>
        <div class="field"><label>Weniger Verschwendung (%)</label><input id="vs-pct" type="number" value="50" /></div>
      </div>
      <div id="vs-out" class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Ersparnis / Jahr</div><div class="kpi-val" style="color:var(--good)">${formatEur(sim.savedEuroPerYear)}</div></div>
        <div class="kpi-box"><div class="kpi-label">Lebensmittel</div><div class="kpi-val">${formatDe(sim.savedKgPerYear, 1)} kg</div></div>
        <div class="kpi-box"><div class="kpi-label">CO₂ gespart</div><div class="kpi-val">${formatDe(sim.savedCo2KgPerYear, 1)} kg</div></div>
      </div>
    </div>`;
  }
  return `
    <div class="chip-row">
      <button class="chip ${rescueSub === "recipes" ? "active" : ""}" data-rsub="recipes">🍳 Reste-Rezepte</button>
      <button class="chip ${rescueSub === "bbk" ? "active" : ""}" data-rsub="bbk">🛡️ BBK-Notvorrat</button>
      <button class="chip ${rescueSub === "sim" ? "active" : ""}" data-rsub="sim">📈 Spar-Simulator</button>
    </div>
    ${body}
  `;
}

function renderMore() {
  return `
    <div class="section-title">Export & Verschlüsselter Tresor</div>
    <div class="card"><div style="display:grid;gap:8px">
      <button class="btn" id="exp-csv">📄 Vorrat als CSV (Excel-DE) exportieren</button>
      <button class="btn" id="exp-json">💾 Backup als Klartext-JSON speichern</button>
      <button class="btn btn-primary" id="exp-vault">🔐 Verschlüsseltes AES-256-GCM Tresor-Backup</button>
      <button class="btn" id="imp-vault">📥 Backup / Tresor wiederherstellen</button>
    </div></div>
    <div class="section-title">Sicherheit & Design</div>
    <div class="card">
      <div class="switch-row"><div><strong>App-PIN Schutz</strong><div class="topbar-sub">${state.settings.pinHash ? "Aktiv" : "Aus"}</div></div><button class="btn btn-sm" id="set-pin">${state.settings.pinHash ? "Ändern/Aus" : "Einrichten"}</button></div>
      <div class="switch-row"><div><strong>Sichtschutz</strong><div class="topbar-sub">App-Umschalter verdecken</div></div><input type="checkbox" id="tog-priv" ${state.settings.privacyScreen ? "checked" : ""} /></div>
      <div class="chip-row" style="margin-top:10px">${ACCENT_THEMES.map((a) => `<button class="chip ${state.settings.accentTheme === a.id ? "active" : ""}" data-acc="${a.id}">${esc(a.name)}</button>`).join("")}</div>
    </div>
    <div class="card">
      <strong>100 % Offline & Datenschutz</strong>
      <p class="topbar-sub" style="line-height:1.5">Alle Vorräte, Einkaufslisten und Tresor-Backups bleiben lokal auf deinem iPhone. Keine Cloud, kein Tracking.</p>
      <div class="row"><button class="btn btn-sm" id="load-demo">Demo laden</button><button class="btn btn-sm btn-danger" id="wipe-all">Alles löschen</button></div>
      <div class="topbar-sub" style="margin-top:10px">VorratPilot iOS v1.0 · © 2026 Andrej Uvalic. Alle Rechte vorbehalten.</div>
    </div>
  `;
}

async function runOcrFlow() {
  let text = "";
  try {
    if (VorratNative && nativeFeatures.documents) {
      const s = await VorratNative.scanDocument();
      if (s?.pages?.[0]) { const o = await VorratNative.recognize({ data: s.pages[0] }); text = o?.text || ""; }
    }
  } catch {}
  if (!text) {
    openModal(`<h3 style="margin:0 0 8px">MHD-Etikett / Bon OCR</h3><div class="field"><textarea id="ocr-in" rows="5" placeholder="z. B. Bio Vollmilch 1 L\nMHD: 15.01.2027\n1,49 €"></textarea></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mp">Erkennen</button></div>`, (r) => {
      r.querySelector("#mc").onclick = closeModal;
      r.querySelector("#mp").onclick = () => { const p = parsePantryOcrText(r.querySelector("#ocr-in").value); closeModal(); openItemModal(p); };
    });
    return;
  }
  openItemModal(parsePantryOcrText(text));
}

function openItemModal(prefill = null) {
  const tpl = prefill?.suggestedTemplate;
  openModal(`
    <h3 style="margin:0 0 10px">Artikel hinzufügen</h3>
    <div class="chip-row">${PANTRY_TEMPLATES.slice(0, 6).map((t, i) => `<button class="chip" data-ptpl="${i}">${esc(t.name)}</button>`).join("")}</div>
    <div class="field"><label>Name</label><input id="if-name" value="${esc(prefill?.suggestedName || "")}" /></div>
    <div class="field-grid">
      <div class="field"><label>Menge</label><input id="if-qty" type="number" step="0.1" value="${prefill?.detectedQuantity || 1}" /></div>
      <div class="field"><label>Einheit</label><select id="if-unit">${Object.values(ITEM_UNITS).map((u) => `<option value="${u.id}" ${(prefill?.detectedUnit || tpl?.unit) === u.id ? "selected" : ""}>${esc(u.label)}</option>`).join("")}</select></div>
    </div>
    <div class="field-grid">
      <div class="field"><label>Lagerort</label><select id="if-zone">${Object.values(STORAGE_ZONES).map((z) => `<option value="${z.id}" ${tpl?.zone === z.id ? "selected" : ""}>${esc(z.label)}</option>`).join("")}</select></div>
      <div class="field"><label>MHD / Ablaufdatum</label><input id="if-mhd" type="date" value="${isoFromEpochDay(prefill?.detectedExpiryEpochDay)}" /></div>
    </div>
    <div class="field-grid">
      <div class="field"><label>MHD-Typ</label><select id="if-type">${Object.values(EXPIRY_TYPES).map((e) => `<option value="${e.id}" ${prefill?.detectedExpiryType === e.id ? "selected" : ""}>${esc(e.label)}</option>`).join("")}</select></div>
      <div class="field"><label>Preis (€)</label><input id="if-pr" type="number" step="0.01" value="${prefill?.detectedPriceEuro || tpl?.defaultPrice || 0}" /></div>
    </div>
    <div class="field"><label>BBK-Notvorrat-Gruppe</label><select id="if-bbk">${Object.values(BBK_GROUPS).map((g) => `<option value="${g.id}" ${tpl?.bbkGroup === g.id ? "selected" : ""}>${esc(g.label)}</option>`).join("")}</select></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="ms">Speichern</button></div>
  `, (r) => {
    r.querySelectorAll("[data-ptpl]").forEach((b) => {
      b.onclick = () => {
        const t = PANTRY_TEMPLATES[Number(b.dataset.ptpl)];
        r.querySelector("#if-name").value = t.name;
        r.querySelector("#if-unit").value = t.unit;
        r.querySelector("#if-zone").value = t.zone;
        r.querySelector("#if-bbk").value = t.bbkGroup;
        r.querySelector("#if-pr").value = t.defaultPrice;
      };
    });
    r.querySelector("#mc").onclick = closeModal;
    r.querySelector("#ms").onclick = () => {
      const name = r.querySelector("#if-name").value.trim();
      if (!name) return toast("Bitte Namen eingeben");
      state.pantryItems.push({
        id: uid(), name, category: tpl?.category || "OTHER",
        storageZone: r.querySelector("#if-zone").value,
        quantity: Number(r.querySelector("#if-qty").value) || 1,
        unit: r.querySelector("#if-unit").value,
        expiryEpochDay: epochDayFromIso(r.querySelector("#if-mhd").value),
        expiryType: r.querySelector("#if-type").value,
        purchasePriceEuro: Number(r.querySelector("#if-pr").value) || 0,
        bbkGroup: r.querySelector("#if-bbk").value,
        isOpened: false, openedShelfLifeDays: tpl?.openedDays || 3, minStockQuantity: 0, notes: "",
      });
      persist(); closeModal(); render(); toast("Artikel gespeichert");
    };
  });
}

function bindEvents() {
  document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { tab = b.dataset.tab; render(); }; });
  document.querySelectorAll("[data-zone]").forEach((b) => { b.onclick = () => { zoneFilter = b.dataset.zone; render(); }; });
  document.querySelectorAll("[data-rsub]").forEach((b) => { b.onclick = () => { rescueSub = b.dataset.rsub; render(); }; });
  const ca = document.getElementById("cta-add") || document.getElementById("inv-add");
  if (ca) ca.onclick = () => openItemModal();
  const co = document.getElementById("cta-ocr") || document.getElementById("inv-ocr");
  if (co) co.onclick = () => runOcrFlow();
  const is = document.getElementById("inv-search");
  if (is) is.oninput = (e) => { searchQuery = e.target.value; render(); };

  document.querySelectorAll("[data-consume]").forEach((b) => {
    b.onclick = () => {
      const item = state.pantryItems.find((i) => i.id === b.dataset.consume);
      if (!item) return;
      const ev = evaluateItem(item);
      state.rescueEvents.push({ id: uid(), itemName: item.name, outcome: "CONSUMED_SAVED", estimatedValueEuro: ev.totalValueEuro, estimatedGrams: ev.estimatedGrams, epochDay: epochDayFromDate() });
      item.deletedAtEpochDay = epochDayFromDate();
      persist(); render(); toast("Als gerettet verbucht!");
    };
  });
  document.querySelectorAll("[data-waste]").forEach((b) => {
    b.onclick = () => {
      const item = state.pantryItems.find((i) => i.id === b.dataset.waste);
      if (!item) return;
      const ev = evaluateItem(item);
      state.rescueEvents.push({ id: uid(), itemName: item.name, outcome: "WASTED", estimatedValueEuro: ev.totalValueEuro, estimatedGrams: ev.estimatedGrams, epochDay: epochDayFromDate() });
      item.deletedAtEpochDay = epochDayFromDate();
      persist(); render(); toast("Als entsorgt verbucht");
    };
  });
  document.querySelectorAll("[data-open-item]").forEach((b) => {
    b.onclick = () => {
      const item = state.pantryItems.find((i) => i.id === b.dataset.openItem);
      if (!item) return;
      item.isOpened = !item.isOpened;
      item.openedEpochDay = item.isOpened ? epochDayFromDate() : null;
      item.openedShelfLifeDays = item.openedShelfLifeDays || 3;
      persist(); render();
    };
  });
  document.querySelectorAll("[data-to-shop]").forEach((b) => {
    b.onclick = () => {
      const item = state.pantryItems.find((i) => i.id === b.dataset.toShop);
      if (!item) return;
      state.shoppingItems.push({ id: uid(), name: item.name, category: item.category, quantity: 1, unit: item.unit, checked: false });
      persist(); toast("Auf Einkaufsliste gesetzt");
    };
  });
  const addS = document.getElementById("add-shop");
  if (addS) addS.onclick = () => {
    openModal(`<h3 style="margin:0 0 10px">Zur Einkaufsliste</h3><div class="field"><label>Artikel</label><input id="sf-n" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="ms">Hinzufügen</button></div>`, (r) => {
      r.querySelector("#mc").onclick = closeModal;
      r.querySelector("#ms").onclick = () => { const n = r.querySelector("#sf-n").value.trim(); if (!n) return; state.shoppingItems.push({ id: uid(), name: n, category: "OTHER", quantity: 1, unit: "STUECK", checked: false }); persist(); closeModal(); render(); };
    });
  };
  document.querySelectorAll("[data-shop-chk]").forEach((c) => { c.onchange = () => { const s = state.shoppingItems.find((x) => x.id === c.dataset.shopChk); if (s) { s.checked = c.checked; persist(); render(); } }; });
  document.querySelectorAll("[data-shop-del]").forEach((b) => { b.onclick = () => { state.shoppingItems = state.shoppingItems.filter((x) => x.id !== b.dataset.shopDel); persist(); render(); }; });

  const bm = document.getElementById("bbk-minus"), bp = document.getElementById("bbk-plus");
  if (bm) bm.onclick = () => { state.settings.personsCount = Math.max(1, (state.settings.personsCount || 2) - 1); persist(); render(); };
  if (bp) bp.onclick = () => { state.settings.personsCount = Math.min(12, (state.settings.personsCount || 2) + 1); persist(); render(); };

  const simCard = document.getElementById("vp-sim");
  if (simCard) simCard.oninput = () => {
    const r = simulateWasteReduction(Number(document.getElementById("vs-p").value), Number(document.getElementById("vs-pct").value));
    document.getElementById("vs-out").innerHTML = `<div class="kpi-box"><div class="kpi-label">Ersparnis / Jahr</div><div class="kpi-val" style="color:var(--good)">${formatEur(r.savedEuroPerYear)}</div></div><div class="kpi-box"><div class="kpi-label">Lebensmittel</div><div class="kpi-val">${formatDe(r.savedKgPerYear, 1)} kg</div></div><div class="kpi-box"><div class="kpi-label">CO₂ gespart</div><div class="kpi-val">${formatDe(r.savedCo2KgPerYear, 1)} kg</div></div>`;
  };

  const ec = document.getElementById("exp-csv"); if (ec) ec.onclick = () => shareFile(`VorratPilot-${isoFromEpochDay(epochDayFromDate())}.csv`, buildPantryCsv(state.pantryItems), "VorratPilot CSV");
  const ej = document.getElementById("exp-json"); if (ej) ej.onclick = () => shareFile(`VorratPilot-Backup.json`, encodePlainBackup(state), "VorratPilot Backup");
  const ev = document.getElementById("exp-vault"); if (ev) ev.onclick = () => openModal(`<h3 style="margin:0 0 8px">AES-256-GCM Tresor-Backup</h3><div class="field"><label>Passwort (mind. 6 Zeichen)</label><input id="vp-pw" type="password" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mg">Verschlüsseln</button></div>`, (r) => {
    r.querySelector("#mc").onclick = closeModal;
    r.querySelector("#mg").onclick = async () => { try { const enc = await encodeEncryptedBackup(state, r.querySelector("#vp-pw").value); closeModal(); shareFile("VorratPilot-Tresor.vpenc", enc, "VorratPilot Tresor"); } catch (e) { toast(e.message); } };
  });
  const iv = document.getElementById("imp-vault"); if (iv) iv.onclick = () => openModal(`<h3 style="margin:0 0 8px">Backup wiederherstellen</h3><div class="field"><input id="if-f" type="file" /></div><div class="field"><label>Passwort (nur bei Tresor)</label><input id="if-pw" type="password" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="mg">Importieren</button></div>`, (r) => {
    r.querySelector("#mc").onclick = closeModal;
    r.querySelector("#mg").onclick = async () => {
      const f = r.querySelector("#if-f").files?.[0]; if (!f) return toast("Datei wählen");
      const txt = await f.text();
      try {
        const d = isEncryptedBackup(txt) ? await decodeEncryptedBackup(txt, r.querySelector("#if-pw").value) : decodePlainBackup(txt);
        state.pantryItems = d.pantryItems || []; state.shoppingItems = d.shoppingItems || []; state.rescueEvents = d.rescueEvents || [];
        persist(); closeModal(); render(); toast("Backup importiert");
      } catch { toast("Import fehlgeschlagen"); }
    };
  });
  const sp = document.getElementById("set-pin"); if (sp) sp.onclick = () => openModal(`<h3 style="margin:0 0 8px">App-PIN</h3><div class="field"><input id="pn" type="password" inputmode="numeric" placeholder="Leer = Aus" /></div><div class="row"><button class="btn" id="mc">Abbrechen</button><button class="btn btn-primary" id="ms">Speichern</button></div>`, (r) => { r.querySelector("#mc").onclick = closeModal; r.querySelector("#ms").onclick = () => { const v = r.querySelector("#pn").value.trim(); state.settings.pinHash = v ? hashPin(v) : null; persist(); closeModal(); render(); }; });
  const tp = document.getElementById("tog-priv"); if (tp) tp.onchange = () => { state.settings.privacyScreen = tp.checked; persist(); VorratNative?.setPrivacy?.({ on: tp.checked }).catch(() => {}); };
  document.querySelectorAll("[data-acc]").forEach((b) => { b.onclick = () => { state.settings.accentTheme = b.dataset.acc; persist(); applyTheme(); render(); }; });
  const ld = document.getElementById("load-demo"); if (ld) ld.onclick = () => { state = createDemoData(); persist(); render(); toast("Demo geladen"); };
  const wa = document.getElementById("wipe-all"); if (wa) wa.onclick = () => { resetState(); state = loadState(); render(); toast("Gelöscht"); };
}

function render() {
  applyTheme();
  if (locked && state.settings.pinHash) return renderLock();
  if (!state.settings.onboardingDone && !state.pantryItems.length) return renderOnboarding();
  const titles = { cockpit: "VorratPilot Cockpit", inv: "Vorrat & MHD", shop: "Einkaufsliste", rescue: "Retten & BBK", more: "Mehr & Tresor" };
  let body = "";
  if (tab === "cockpit") body = renderCockpit();
  else if (tab === "inv") body = renderInventory();
  else if (tab === "shop") body = renderShopping();
  else if (tab === "rescue") body = renderRescue();
  else body = renderMore();
  document.getElementById("app").innerHTML = `
    <div class="topbar"><div><h1>${titles[tab]}</h1><div class="topbar-sub">100 % offline · Vorrat & Notvorrat</div></div><button class="btn btn-primary btn-sm" id="top-add">+ Artikel</button></div>
    <div class="content">${body}</div>
    <nav class="tabbar">
      <button class="tab-btn ${tab === "cockpit" ? "active" : ""}" data-tab="cockpit"><span class="tab-icon">🏠</span>Cockpit</button>
      <button class="tab-btn ${tab === "inv" ? "active" : ""}" data-tab="inv"><span class="tab-icon">🥫</span>Vorrat</button>
      <button class="tab-btn ${tab === "shop" ? "active" : ""}" data-tab="shop"><span class="tab-icon">🛒</span>Einkauf</button>
      <button class="tab-btn ${tab === "rescue" ? "active" : ""}" data-tab="rescue"><span class="tab-icon">🛡️</span>Retten</button>
      <button class="tab-btn ${tab === "more" ? "active" : ""}" data-tab="more"><span class="tab-icon">⚙️</span>Mehr</button>
    </nav>
  `;
  document.getElementById("top-add").onclick = () => openItemModal();
  bindEvents();
}

(async () => {
  try { if (VorratNative?.features) nativeFeatures = await VorratNative.features(); } catch {}
  render();
})();
