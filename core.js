/* Núcleo compartilhado dos Painéis: login Google, leitura das planilhas, formatos e gráficos.
   Os dados vão do Google direto para este navegador; nada passa pelo GitHub. */
(function () {
  const CFG = window.PAINEIS_CONFIG;
  const TOK_KEY = "paineis_token";
  const P = {};
  window.P = P;

  /* ---------- Token (Google Identity Services) ---------- */
  let tokenClient = null, pendingResolve = null, pendingReject = null;

  // O token atual permite escrever na planilha de entradas?
  P.podeGravar = function () { try { const t = JSON.parse(localStorage.getItem(TOK_KEY) || "null"); return !!(t && t.exp > Date.now() + 60000 && /drive\.file/.test(t.scope || "")); } catch (e) { return false; } };
  P.getToken = function () {
    try {
      const t = JSON.parse(localStorage.getItem(TOK_KEY) || "null");
      if (t && t.exp > Date.now() + 60000) return t.token;
    } catch (e) {}
    return null;
  };
  P.clearToken = function () { try { localStorage.removeItem(TOK_KEY); } catch (e) {} };

  function gisReady() {
    return new Promise((res, rej) => {
      let n = 0;
      const tick = () => {
        if (window.google && google.accounts && google.accounts.oauth2) return res();
        if (++n > 100) return rej(new Error("Não foi possível carregar o login do Google."));
        setTimeout(tick, 100);
      };
      tick();
    });
  }

  P.login = async function (extra) {
    await gisReady();
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CFG.googleClientId,
        scope: CFG.scopes,
        callback: (resp) => {
          if (resp.error) { pendingReject && pendingReject(new Error(resp.error_description || resp.error)); return; }
          const exp = Date.now() + (Number(resp.expires_in || 3600) * 1000);
          try { localStorage.setItem(TOK_KEY, JSON.stringify({ token: resp.access_token, exp, scope: resp.scope || "" })); } catch (e) {}
          pendingResolve && pendingResolve(resp.access_token);
        },
        error_callback: (err) => { pendingReject && pendingReject(new Error(err && err.message || "Login cancelado.")); }
      });
    }
    return new Promise((res, rej) => {
      pendingResolve = res; pendingReject = rej;
      const seen = localStorage.getItem("paineis_consent") === "1";
      tokenClient.requestAccessToken({ prompt: seen ? "" : "consent", scope: extra ? CFG.scopes + " " + extra : CFG.scopes });
      localStorage.setItem("paineis_consent", "1");
    });
  };

  P.logout = function () {
    const t = P.getToken();
    if (t && window.google && google.accounts) { try { google.accounts.oauth2.revoke(t, () => {}); } catch (e) {} }
    try {
      Object.keys(localStorage).filter(k => k.startsWith("paineis_") || k === "via_qr").forEach(k => localStorage.removeItem(k));
      indexedDB.deleteDatabase("paineis_docs"); // documentos guardados no aparelho
    } catch (e) {}
    location.reload();
  };

  /* ---------- Sheets API ---------- */
  class AuthError extends Error {}
  P.AuthError = AuthError;

  async function api(url, o = {}) {
    const token = P.getToken();
    if (!token) throw new AuthError("sem token");
    const r = await fetch(url, { method: o.method || "GET", headers: { Authorization: "Bearer " + token, ...(o.body ? { "Content-Type": "application/json" } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
    if (r.status === 401) { P.clearToken(); throw new AuthError("token expirado"); }
    if (!r.ok) {
      let msg = r.status + "";
      try { const j = await r.json(); msg = (j.error && j.error.message) || msg; } catch (e) {}
      throw Object.assign(new Error("Google Sheets: " + msg), { status: r.status });
    }
    return r.json();
  }
  P.api = api;

  // Lê vários intervalos de uma planilha. Retorna { "Aba!A1:B2": [[...]], ... } na mesma ordem.
  P.batchGet = async function (sheetId, ranges) {
    const qs = ranges.map(r => "ranges=" + encodeURIComponent(r)).join("&");
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values:batchGet?${qs}` +
      `&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`;
    const j = await api(url);
    return (j.valueRanges || []).map(v => v.values || []);
  };

  P.sheetTitles = async function (sheetId) {
    const j = await api(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?fields=sheets.properties.title`);
    return (j.sheets || []).map(s => s.properties.title);
  };

  /* ---------- Custos das viagens: fonte única dos dois apps ---------- */
  // Mesmas regras da coluna "Tipo" da aba Viagens do Painel Financeiro (a ordem importa).
  const TIPOS = [[/aeroporto/, "Transporte local"], [/passag|voo|mala|bagag|despach/, "Passagens"], [/hosped|hotel|airbnb|resort/, "Hospedagem"],
    [/parque|disney|universal|passeio|ingresso|genie|ametista|estac|turismo/, "Passeios e parques"], [/aliment|restaurante|consumo|uvas|vinho|mercado/, "Alimentação"],
    [/carro|ped[aá]gio|combust|mobilidade|uber|[oô]nibus|transfer/, "Transporte local"], [/roupa|eletr[oô]n|compra|perfume|brinquedo|t[eê]nis|lembran/, "Compras"]];
  const tipoViagem = d => { const s = String(d).toLowerCase(), t = TIPOS.find(x => x[0].test(s)); return t ? t[1] : "Outros"; };
  // Lê direto do Planejamento (sem o atraso da importação) e inclui abas novas que ainda não estão no Índice.
  // Retorna linhas [Viagem, Ano, Mês, Gasto_Detalhe, Valor, Tipo] com cabeçalho, ou null se não conseguir ler.
  P.tripRows = async function (titles) {
    const id = PAINEIS_CONFIG.sheets.planejamento;
    try {
      const [[cons, idx], abas] = await Promise.all([P.batchGet(id, ["Consolidado!A2:E3000", "Índice!A2:A200"]), titles || P.sheetTitles(id)]);
      const rows = cons.filter(r => r[0] && r[3]);
      if (!rows.length) return null;
      const tem = new Set(idx.map(r => String(r[0] || "")));
      const novas = abas.map(t => ({ t, m: String(t).match(/^(.*?)[\s_]*_(\d{2})\/(\d{4})$/) })).filter(x => x.m && !tem.has(x.t));
      if (novas.length) {
        const vals = await P.batchGet(id, novas.map(x => "'" + x.t.replace(/'/g, "''") + "'!B4:D100"));
        novas.forEach((x, i) => vals[i].forEach(r => {
          if (String(r[0] || "").trim()) rows.push([`${x.m[1].trim()} (${P.MES[+x.m[2] - 1]}/${x.m[3].slice(2)})`, +x.m[3], +x.m[2], String(r[0]).trim(), P.num(r[2]) || 0]);
        }));
      }
      return [["Viagem", "Ano", "Mês", "Gasto_Detalhe", "Valor", "Tipo"]].concat(rows.map(r => [r[0], r[1], r[2], r[3], r[4], tipoViagem(r[3])]));
    } catch (e) { if (e instanceof AuthError || e.status === 429) throw e; return null; }
  };

  /* ---------- Parsing ---------- */
  // Número a partir de célula: aceita número, "R$ 1.234,56", "R$12,00", "R$ 31,735", "42,25%", "1.5".
  P.num = function (v) {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return isFinite(v) ? v : null;
    let s = String(v).trim();
    if (!s || s === "-" || s === "—") return null;
    const neg = /^-|^\(|-R\$/.test(s);
    s = s.replace(/[^\d.,]/g, "");
    if (!s) return null;
    const lc = s.lastIndexOf(","), ld = s.lastIndexOf(".");
    if (lc >= 0 && ld >= 0) {
      if (lc > ld) s = s.replace(/\./g, "").replace(",", ".");
      else s = s.replace(/,/g, "");
    } else if (lc >= 0) {
      const parts = s.split(",");
      if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) s = parts.join(""); // 31,735 -> milhar
      else if (parts.length > 2) s = parts.join("");
      else s = s.replace(",", ".");
    } else if (ld >= 0) {
      const parts = s.split(".");
      if (parts.length > 2) s = parts.join("");
    }
    const n = parseFloat(s);
    return isFinite(n) ? (neg ? -n : n) : null;
  };

  // Data a partir de serial do Sheets ou texto "2026-11-27" / "2026-11-22 12:00" / "27/11/2026".
  P.date = function (v) {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") {
      if (v < 20000 || v > 80000) return null;
      return new Date(Math.round((v - 25569) * 86400000) + new Date().getTimezoneOffset() * 60000);
    }
    const s = String(v).trim();
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    return null;
  };

  const MON = { jan:0, feb:1, fev:1, mar:2, apr:3, abr:3, may:4, mai:4, jun:5, jul:6, aug:7, ago:7, sep:8, set:8, oct:9, out:9, nov:10, dec:11, dez:11 };
  // Mês de rótulos como "Jan/18", "Fev19", "Jan21" ou serial. Retorna {y, m} (m 0-11).
  P.month = function (v) {
    if (typeof v === "number") { const d = P.date(v); return d ? { y: d.getFullYear(), m: d.getMonth() } : null; }
    const s = String(v || "").trim().toLowerCase();
    const m = s.match(/^([a-zç]{3})[\/\-\s]?(\d{2}|\d{4})$/);
    if (!m || !(m[1] in MON)) return null;
    let y = +m[2]; if (y < 100) y += 2000;
    return { y, m: MON[m[1]] };
  };

  /* ---------- Formatos ---------- */
  const nf = (d) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  P.fmt = function (n, d = 0) { return n === null || n === undefined || !isFinite(n) ? "—" : nf(d).format(n); };
  P.brl = function (n, d = 0) { return n === null || n === undefined || !isFinite(n) ? "—" : "R$ " + nf(d).format(n); };
  P.brlK = function (n) {
    if (n === null || n === undefined || !isFinite(n)) return "—";
    const a = Math.abs(n), sg = n < 0 ? "-" : "";
    if (a >= 1e6) return sg + "R$ " + nf(2).format(a / 1e6) + " mi";
    if (a >= 1e3) return sg + "R$ " + nf(1).format(a / 1e3) + " mil";
    return sg + "R$ " + nf(0).format(a);
  };
  P.pct = function (n, d = 1, sign = false) {
    if (n === null || n === undefined || !isFinite(n)) return "—";
    return (sign && n > 0 ? "+" : "") + nf(d).format(n * 100) + "%";
  };
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  P.MES = MES;
  P.dmy = function (d) { return d ? d.toLocaleDateString("pt-BR") : "—"; };
  P.dm = function (d) { return d ? String(d.getDate()).padStart(2, "0") + "/" + MES[d.getMonth()] : "—"; };
  P.esc = function (s) { return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); };
  P.safeUrl = function (u) { const s = String(u || "").trim(); return /^https:\/\//i.test(s) ? s : ""; };
  P.arrow = function (v) { if (v === null || !isFinite(v) || v === 0) return ""; return v > 0 ? "▲" : "▼"; };

  /* ---------- Gráficos (SVG leve, com tooltip) ---------- */
  function niceTicks(min, max, n = 4) {
    if (min === max) { max = min + 1; }
    const span = max - min, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || mag * 10;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const t = []; for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(10));
    return t;
  }
  function shortNum(v) {
    const a = Math.abs(v);
    if (a >= 1e6) return nf(a >= 1e7 ? 0 : 1).format(v / 1e6) + "mi";
    if (a >= 1e3) return nf(a >= 1e4 ? 0 : 1).format(v / 1e3) + "k";
    return nf(a < 10 && a % 1 ? 2 : 0).format(v);
  }

  /* Gráfico de linhas. series: [{name, color, points:[{x:Date|number, y}]}]; opts: {height, yFmt, xFmt, zero} */
  P.lineChart = function (el, series, opts = {}) {
    const W = 640, H = opts.height || 220, L = 44, R = 10, T = 10, B = 24;
    const all = series.flatMap(s => s.points.filter(p => p.y !== null && isFinite(p.y)));
    if (!all.length) { el.innerHTML = '<p class="empty">Sem dados para o período.</p>'; return; }
    const xs = all.map(p => +p.x), ys = all.map(p => p.y);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) x1 = x0 + 1;
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (opts.zero) y0 = Math.min(0, y0);
    const pad = (y1 - y0) * 0.08 || Math.abs(y1) * 0.05 || 1; if (!opts.zero) y0 -= pad; y1 += pad;
    const ticks = niceTicks(y0, y1);
    y0 = Math.min(y0, ticks[0]); y1 = Math.max(y1, ticks[ticks.length - 1]);
    const sx = v => L + (v - x0) / (x1 - x0) * (W - L - R), sy = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const yFmt = opts.yFmt || shortNum, xFmt = opts.xFmt || (v => P.dm(new Date(v)));
    let g = "";
    ticks.forEach(t => { g += `<line class="gridline" x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}"/><text class="axis" x="${L - 6}" y="${sy(t) + 3}" text-anchor="end">${P.esc(yFmt(t))}</text>`; });
    const nX = 4; for (let i = 0; i <= nX; i++) { const v = x0 + (x1 - x0) * i / nX; g += `<text class="axis" x="${sx(v)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === nX ? "end" : "middle"}">${P.esc(xFmt(v))}</text>`; }
    let paths = "";
    series.forEach(s => {
      let d = "", pen = false;
      s.points.forEach(p => { if (p.y === null || !isFinite(p.y)) { pen = false; return; } d += (pen ? "L" : "M") + sx(+p.x).toFixed(1) + " " + sy(p.y).toFixed(1); pen = true; });
      paths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 4"' : ""}/>`;
      const pts = s.points.filter(p => p.y !== null && isFinite(p.y));
      if (pts.length === 1) paths += `<circle cx="${sx(+pts[0].x)}" cy="${sy(pts[0].y)}" r="4" fill="${s.color}"/>`;
    });
    el.classList.add("chart");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${P.esc(opts.label || "Gráfico")}">${g}${paths}<line class="cross" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="var(--text-secondary)" stroke-width="1" style="display:none"/><g class="dots"></g><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg><div class="tip"></div>` +
      (series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${P.esc(s.name)}</span>`).join("")}</div>` : "");
    const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), cross = el.querySelector(".cross"), dots = el.querySelector(".dots");
    const move = (ev) => {
      const r = svg.getBoundingClientRect(), cx = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) * W / r.width;
      const xv = x0 + (cx - L) / (W - L - R) * (x1 - x0);
      let best = null;
      series[0].points.forEach(p => { if (p.y === null) return; if (!best || Math.abs(+p.x - xv) < Math.abs(+best.x - xv)) best = p; });
      if (!best) return;
      const bx = +best.x;
      let html = `<b>${P.esc(xFmt(bx))}</b>`, dd = "";
      series.forEach(s => {
        const p = s.points.reduce((a, q) => (q.y !== null && (!a || Math.abs(+q.x - bx) < Math.abs(+a.x - bx))) ? q : a, null);
        if (p && Math.abs(+p.x - bx) <= (x1 - x0) / 60 + 1) {
          html += `<br>${series.length > 1 ? `<span style="color:${s.color}">●</span> ${P.esc(s.name)}: ` : ""}${P.esc((opts.tipFmt || yFmt)(p.y))}`;
          dd += `<circle cx="${sx(+p.x)}" cy="${sy(p.y)}" r="4" fill="${s.color}" stroke="var(--surface-1)" stroke-width="2"/>`;
        }
      });
      cross.setAttribute("x1", sx(bx)); cross.setAttribute("x2", sx(bx)); cross.style.display = "";
      dots.innerHTML = dd;
      tip.innerHTML = html; tip.style.display = "block";
      tip.style.left = Math.min(Math.max(sx(bx) / W * r.width, 70), r.width - 70) + "px"; tip.style.top = "30px";
    };
    const leave = () => { tip.style.display = "none"; cross.style.display = "none"; dots.innerHTML = ""; };
    svg.addEventListener("mousemove", move); svg.addEventListener("touchstart", move, { passive: true });
    svg.addEventListener("touchmove", move, { passive: true }); svg.addEventListener("mouseleave", leave); svg.addEventListener("touchend", () => setTimeout(leave, 1500));
  };

  /* Barras verticais. data: [{label, value, color?}]; opts: {height, yFmt, tipFmt, highlight} */
  P.barChart = function (el, data, opts = {}) {
    const W = 640, H = opts.height || 200, L = 44, R = 6, T = 10, B = 24;
    const vals = data.map(d => d.value).filter(v => v !== null && isFinite(v));
    if (!vals.length) { el.innerHTML = '<p class="empty">Sem dados.</p>'; return; }
    let y1 = Math.max(0, ...vals, opts.ref || 0), y0 = Math.min(0, ...vals);
    const ticks = niceTicks(y0, y1); y0 = ticks[0]; y1 = ticks[ticks.length - 1];
    const sy = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const n = data.length, slot = (W - L - R) / n, bw = Math.max(2, Math.min(34, slot - 2));
    const yFmt = opts.yFmt || shortNum;
    let g = "";
    ticks.forEach(t => { g += `<line class="gridline" x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}"/><text class="axis" x="${L - 6}" y="${sy(t) + 3}" text-anchor="end">${P.esc(yFmt(t))}</text>`; });
    const every = Math.ceil(n / 12);
    let bars = "";
    data.forEach((d, i) => {
      const x = L + i * slot + (slot - bw) / 2, v = d.value || 0, ya = sy(Math.max(0, v)), yb = sy(Math.min(0, v)), h = Math.max(v ? 1 : 0, yb - ya);
      const r = Math.min(4, bw / 2, h);
      const color = d.color || opts.color || "var(--series-1)";
      // topo arredondado (4px) ancorado na base
      const top = v >= 0
        ? `M${x} ${ya + h} V${ya + r} Q${x} ${ya} ${x + r} ${ya} H${x + bw - r} Q${x + bw} ${ya} ${x + bw} ${ya + r} V${ya + h} Z`
        : `M${x} ${ya} V${yb - r} Q${x} ${yb} ${x + r} ${yb} H${x + bw - r} Q${x + bw} ${yb} ${x + bw} ${yb - r} V${ya} Z`;
      bars += `<path d="${top}" fill="${color}" ${opts.highlight !== undefined && opts.highlight !== i ? 'opacity=".45"' : ""}/>`;
      bars += `<rect class="hit" data-i="${i}" x="${L + i * slot}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent"/>`;
      if (i % every === 0) g += `<text class="axis" x="${L + i * slot + slot / 2}" y="${H - 6}" text-anchor="middle">${P.esc(d.label)}</text>`;
    });
    if (opts.ref) bars += `<line x1="${L}" x2="${W - R}" y1="${sy(opts.ref)}" y2="${sy(opts.ref)}" stroke="var(--text-secondary)" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>`;
    el.classList.add("chart");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${P.esc(opts.label || "Gráfico de barras")}">${g}${bars}</svg><div class="tip"></div>`;
    const svg = el.querySelector("svg"), tip = el.querySelector(".tip");
    const show = (ev) => {
      const t = ev.target.closest(".hit"); if (!t) return;
      const i = +t.dataset.i, d = data[i], r = svg.getBoundingClientRect();
      tip.innerHTML = `<b>${P.esc(d.tip || d.label)}</b><br>${P.esc((opts.tipFmt || yFmt)(d.value))}`;
      tip.style.display = "block";
      tip.style.left = Math.min(Math.max((L + i * slot + slot / 2) / W * r.width, 70), r.width - 70) + "px";
      tip.style.top = (sy(Math.max(0, d.value || 0)) / H * r.height) + "px";
    };
    svg.addEventListener("mousemove", show); svg.addEventListener("click", show);
    svg.addEventListener("mouseleave", () => tip.style.display = "none");
  };

  /* Barras horizontais com rótulo e valor (ranking). rows: [{label, value, note?}] */
  P.hbars = function (el, rows, opts = {}) {
    const max = Math.max(...rows.map(r => Math.abs(r.value || 0)), 1);
    el.innerHTML = rows.map(r => `
      <div style="display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:8px;align-items:center;margin:6px 0;font-size:13px">
        <span>${P.esc(r.label)}</span>
        <span style="height:10px;background:var(--surface-2);border-radius:4px;overflow:hidden">
          <span style="display:block;height:100%;width:${(Math.abs(r.value || 0) / max * 100).toFixed(1)}%;background:${r.color || opts.color || "var(--series-1)"};border-radius:0 4px 4px 0"></span></span>
        <span style="font-variant-numeric:tabular-nums;white-space:nowrap">${P.esc((opts.fmt || P.brlK)(r.value))}${r.note ? ` <span class="muted small">${P.esc(r.note)}</span>` : ""}</span>
      </div>`).join("");
  };

  /* Tabela simples. cols: [{h, f:(row)=>html, n:bool}] */
  P.table = function (rows, cols, opts = {}) {
    if (!rows.length) return `<p class="empty">${P.esc(opts.empty || "Nada por aqui.")}</p>`;
    return `<div class="scroll"><table><thead><tr>${cols.map(c => `<th class="${c.n ? "n" : ""}">${P.esc(c.h)}</th>`).join("")}</tr></thead><tbody>` +
      rows.map((r, i) => `<tr ${opts.rowAttr ? opts.rowAttr(r, i) : ""}>${cols.map(c => `<td class="${c.n ? "n" : ""}">${c.f(r, i)}</td>`).join("")}</tr>`).join("") +
      `</tbody></table></div>`;
  };

  /* ---------- Shell do módulo ---------- */
  // mod: {id, title, icon, load: async () => data, render: (data, root) => void}
  P.start = function (mod) {
    document.documentElement.dataset.mod = mod.id; try { history.scrollRestoration = "manual"; } catch (e) {}
    const CACHE = "paineis_cache_" + mod.id;
    document.body.innerHTML = `
      <header class="top"><div class="bar">
        <a href="${mod.home || "../"}" aria-label="Todos os painéis"><img src="../icons/${mod.icone || mod.id}-192.png" alt=""></a>
        <h1>${P.esc(mod.title)}<span class="meta" id="meta">—</span></h1>
        <button class="icon" id="btnBusca" aria-label="Buscar">🔍</button>
        ${mod.id === "mercado" ? "" : '<button class="icon" id="btnOlho">👁</button>'}
        <button class="icon" id="btnRefresh" aria-label="Atualizar">↻</button>
        <button class="icon" id="btnMenu" aria-label="Menu">⋯</button>
      </div>${P.aiLinks()}</header>
      <main><div id="fresh" class="fresh" hidden><span id="freshTxt" aria-live="polite"></span><button class="small" id="btnFresh">↻ Atualizar agora</button></div><div id="caixaAv" class="fresh velho" hidden><span role="status"></span><button class="small" id="btnEnvia">Enviar</button></div><div id="status"></div><div id="root"></div></main>`;
    const $status = document.getElementById("status"), $root = document.getElementById("root"), $meta = document.getElementById("meta");
    P.monta(mod);

    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) {}
    const $fresh = document.getElementById("fresh"), $freshTxt = document.getElementById("freshTxt"), $btnFresh = document.getElementById("btnFresh");
    // Idade da última leitura; alerta depois de 30 min ou se as viagens vieram da aba importada (viagDireto === false)
    const idade = () => {
      if (!cached) return;
      const min = Math.max(0, Math.floor((Date.now() - cached.when) / 60000)), aba = !!cached.data && cached.data.viagDireto === false;
      const txt = min < 1 ? "agora" : min < 60 ? "há " + min + " min" : min < 1440 ? "há " + Math.floor(min / 60) + " h" : "há " + Math.floor(min / 1440) + (min < 2880 ? " dia" : " dias");
      $freshTxt.textContent = "Planilhas lidas " + txt + (aba ? ". Viagens vieram da cópia do Painel e podem estar atrasadas" : "");
      $fresh.classList.toggle("velho", min >= 30 || aba); $fresh.hidden = false;
    };
    setInterval(idade, 30000);
    const show = (data, when, fromCache) => {
      idade();
      $meta.textContent = (fromCache ? "Guardado " : "Atualizado ") + new Date(when).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
      try { mod.render(data, $root); } catch (e) { console.error(e); $root.innerHTML = `<div class="banner err"><p>Erro ao montar o painel: ${P.esc(e.message)}</p></div>`; }
    };
    // Redesenha com os dados já lidos, sem sair do lugar
    P.redesenha = () => { if (!cached) return; const y = window.scrollY; show(cached.data, cached.when, true); window.scrollTo(0, y); P.caixa.selo(); };
    const loginBanner = (msg) => {
      $status.innerHTML = `<div class="banner"><p>${P.esc(msg)}</p><button class="primary" id="btnLogin">Entrar com Google</button></div>`;
      document.getElementById("btnLogin").onclick = async () => {
        try { await P.login(); $status.innerHTML = ""; refresh(); }
        catch (e) { $status.innerHTML = `<div class="banner err"><p>${P.esc(e.message)}</p></div>`; setTimeout(() => loginBanner(msg), 2500); }
      };
    };
    let tent = 0, relogio = 0;
    async function refresh() {
      clearTimeout(relogio);
      if (!P.getToken()) {
        loginBanner(cached ? "Mostrando os dados guardados. Entre para atualizar." : "Entre com a sua conta Google para carregar o painel. As planilhas são só lidas.");
        return;
      }
      const btn = document.getElementById("btnRefresh"); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; $btnFresh.disabled = true; $btnFresh.textContent = "Atualizando…";
      try {
        const [data] = await Promise.all([mod.load(), P.caixa.carregar()]);
        const when = Date.now();
        try { localStorage.setItem(CACHE, JSON.stringify({ when, data })); } catch (e) {}
        cached = { when, data };
        $status.innerHTML = ""; tent = 0;
        show(data, when, false);
        P.caixa.enviar().then(n => { if (n) P.redesenha(); }).catch(() => {});
      } catch (e) {
        console.error(e);
        if (e instanceof AuthError) loginBanner("O acesso expirou (dura 1 hora). Toque para renovar.");
        else if (e.status === 429) {
          const so = tent++ < 3; if (so) relogio = setTimeout(refresh, 65000);
          $status.innerHTML = `<div class="banner"><p>O Google só deixa ler as planilhas um certo número de vezes por minuto, e passamos do limite. ${cached ? "Nada foi perdido: os dados guardados continuam na tela. " : ""}${so ? "Tento de novo sozinho em 1 minuto." : "Espere alguns minutos e toque em \"Atualizar agora\"."}</p></div>`;
        } else {
          $status.innerHTML = `<div class="banner err"><p>Não consegui ler as planilhas: ${P.esc(e.message)}</p><button id="btnRetry">Tentar de novo</button></div>`;
          document.getElementById("btnRetry").onclick = refresh;
        }
      } finally { btn.disabled = false; btn.textContent = "↻"; $btnFresh.disabled = false; $btnFresh.textContent = "↻ Atualizar agora"; }
    }
    document.getElementById("btnRefresh").onclick = refresh;
    // Um toque só: se o acesso de 1 hora venceu, já abre o login e depois atualiza
    $btnFresh.onclick = async () => {
      if (!P.getToken()) {
        try { await P.login(); $status.innerHTML = ""; }
        catch (e) { loginBanner("Não consegui renovar o acesso: " + e.message); return; }
      }
      refresh();
    };
    if (cached) show(cached.data, cached.when, true);
    else $root.innerHTML = '<p class="empty" style="margin-top:20px">Nenhum dado carregado ainda.</p>';
    // Reabrir logo depois de ler não gasta outra leitura
    if (!(cached && Date.now() - cached.when < 120000 && P.getToken())) refresh();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && cached && Date.now() - cached.when > 30 * 60000 && P.getToken()) refresh();
    });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(() => {});
  };

  /* Atalhos para assistentes (abrem o app instalado no celular, se houver) */
  P.aiLinks = function () {
    const L = [
      ["Claude", "https://claude.ai/new"],
      ["Claude no notebook", "https://claude.ai/code"],
      ["Gemini", "https://gemini.google.com/app"]
    ];
    return `<nav class="ai" aria-label="Assistentes">${L.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join("")}</nav>`;
  };

  /* ---------- v63: Voltar do celular ----------
     Cada troca de tela vira um passo no histórico; n = 0 é o fundo, onde o app pergunta se quer fechar.
     Só começa no primeiro toque: o Chrome ignora passos criados sem toque da pessoa. */
  const ehNav = s => !!s && s.pnl === 1, passo0 = () => ehNav(history.state) ? history.state.n : -1;
  let aqui = { pnl: 1, n: Math.max(1, passo0()), id: null, sub: "", ant: null, antS: "" }, pula = false, irNav = null, saindo = null;
  const salta = k => { pula = true; history.go(k); setTimeout(() => { pula = false; }, 2000); };
  const arma = () => {
    if (saindo || pula || !aqui.id || passo0() > 0) return;
    const av = document.querySelector(".saidaAv"); if (av) av.remove();
    if (passo0() < 0) history.replaceState({ pnl: 1, n: 0 }, "");
    aqui = { ...aqui, n: 1, ant: null }; history.pushState(aqui, "");
  };
  document.addEventListener("click", arma, true);
  // Anota a tela atual. novo = a pessoa navegou; senão só corrige o passo em que já está
  const anota = (id, sub, novo) => {
    if (aqui.id === id && aqui.sub === sub) return;
    const on = passo0() > 0;
    if (novo && on) { history.replaceState({ ...aqui, y: window.scrollY }, ""); aqui = { pnl: 1, n: aqui.n + 1, id, sub, ant: aqui.id, antS: aqui.sub }; history.pushState(aqui, ""); }
    else { aqui = { ...aqui, id, sub }; if (on) history.replaceState(aqui, ""); }
  };
  // Botão "Voltar" da tela: desfaz o passo, se o anterior for mesmo aquela tela
  P.volta = (id, sub = "") => { if (passo0() > 0 && aqui.ant === id && aqui.antS === sub) history.back(); else P.irPara(id); };
  const perguntaSaida = () => {
    const d = document.createElement("dialog"), n = aqui.n; let sim = false; saindo = d; d.className = "modalEmp"; d.setAttribute("aria-label", "Fechar o aplicativo");
    d.innerHTML = '<h2 style="margin:0;font-size:19px">Quer fechar o aplicativo?</h2><div class="simnao"><button type="button" data-nao class="primary">Não</button><button type="button" data-sim>Sim</button></div>';
    d.querySelector("[data-nao]").onclick = () => d.close(); d.querySelector("[data-sim]").onclick = () => { sim = true; d.close(); };
    d.addEventListener("close", () => {
      d.remove(); saindo = null;
      if (!sim) { if (passo0() === 0) salta(n); return; }
      // O navegador nem sempre deixa a página se fechar. Se não deixar, o próximo Voltar fecha
      window.close();
      setTimeout(() => { if (document.visibilityState !== "visible" || passo0() !== 0) return; const a = document.createElement("div"); a.className = "saidaAv"; a.setAttribute("role", "status"); a.textContent = "Aperte Voltar mais uma vez para fechar."; document.body.appendChild(a); setTimeout(() => a.remove(), 6000); }, 300);
    });
    document.body.appendChild(d); d.showModal();
  };
  window.addEventListener("popstate", e => {
    const s = e.state; if (!ehNav(s)) return;
    if (pula) { pula = false; return; }
    // Com uma janela aberta, Voltar só fecha a janela
    const ds = [...document.querySelectorAll("dialog[open]")].filter(d => d !== saindo);
    if (ds.length && s.n < aqui.n) { salta(aqui.n - s.n); ds.pop().close(); return; }
    if (s.n === 0) { if (!saindo && !document.documentElement.hasAttribute("data-trava")) perguntaSaida(); return; }
    aqui = s; if (irNav) irNav(s);
  });

  /* ---------- v65: zoom só nas janelas ----------
     Com zoom, o celular empurra a barra de baixo para fora da tela. Nas janelas (documentos, QR) o zoom
     continua liberado; ao fechar, a trava volta e a tela volta ao tamanho normal. */
  const vpm = document.querySelector('meta[name="viewport"]'), vp0 = vpm ? vpm.content : "";
  const zoom = () => { if (!vpm) return; const c = vp0 + (document.querySelector("dialog[open]") ? "" : ", maximum-scale=1, user-scalable=no"); if (vpm.content !== c) vpm.content = c; };
  const abreD = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { const r = abreD.apply(this, arguments); zoom(); return r; };
  document.addEventListener("close", () => setTimeout(zoom), true); document.addEventListener("click", () => setTimeout(zoom), true); zoom();

  /* Abas internas simples */
  // tabs: {id, label, ic, curto?, em?, render}. Com "em", a tela não vai ao menu: abre por dentro da tela indicada. No celular as 4 primeiras ficam embaixo e o resto em "Mais"
  P.tabs = function (root, tabs, key) {
    const h = (location.hash.match(/^#tab=([\w-]+)/) || [])[1], saved = tabs.find(t => t.id === h) ? h : sessionStorage.getItem("tab_" + key);
    if (h) history.replaceState(null, "", location.pathname);
    let cur = tabs.find(t => t.id === saved) ? saved : (tabs.find(t => t.ini) || tabs[0]).id; // ini: tela em que o app abre
    const menu = tabs.filter(t => !t.em), cabe = menu.length > 5 ? 4 : 5, resto = menu.slice(cabe);
    root.innerHTML = `<nav class="tabs" aria-label="Telas">${menu.map(t => `<button data-t="${t.id}">${P.esc(t.label)}</button>`).join("")}</nav><div id="tabBody"></div><nav class="baixo" aria-label="Telas">${menu.slice(0, cabe).map(t => `<button data-t="${t.id}"><span aria-hidden="true">${t.ic || "•"}</span>${P.esc(t.curto || t.label)}</button>`).join("")}${resto.length ? '<button data-resto aria-haspopup="dialog"><span aria-hidden="true">☰</span>Mais</button>' : ""}</nav>`;
    const body = root.querySelector("#tabBody"), mais = root.querySelector("[data-resto]");
    const go = (id, nav = true) => {
      const tl = tabs.find(t => t.id === id); anota(id, tl.sub ? sessionStorage.getItem(tl.sub) || "" : "", nav);
      cur = id; sessionStorage.setItem("tab_" + key, id);
      root.querySelectorAll("nav button[data-t]").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === (tabs.find(t => t.id === id).em || id)));
      if (mais) mais.setAttribute("aria-pressed", resto.some(t => t.id === id));
      const novo = body.cloneNode(false); // começa limpo: sem ouvintes da tela anterior
      root.querySelector("#tabBody").replaceWith(novo); tabs.find(t => t.id === id).render(novo);
      window.scrollTo({ top: 0 });
    };
    root.querySelectorAll("nav button[data-t]").forEach(b => b.onclick = () => go(b.dataset.t));
    if (mais) mais.onclick = () => { const d = P.janela("Mais telas", `<div class="escolhas">${resto.map(t => `<button data-t="${t.id}"><span aria-hidden="true">${t.ic || "•"}</span>${P.esc(t.label)}</button>`).join("")}</div>`); d.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { d.close(); go(b.dataset.t); }); };
    P.irPara = id => { if (tabs.find(t => t.id === id)) go(id); };
    irNav = s => { const tl = tabs.find(t => t.id === s.id) || tabs.find(t => t.ini) || tabs[0]; if (tl.sub) s.sub ? sessionStorage.setItem(tl.sub, s.sub) : sessionStorage.removeItem(tl.sub); go(tl.id, false); window.scrollTo(0, s.y || 0); };
    go(cur, false);
    // Menu de baixo: todos os nomes em uma linha e do mesmo tamanho; diminui por igual só se não couber
    const bx = root.querySelector("nav.baixo"), cabeN = () => { if (!bx.isConnected) return window.removeEventListener("resize", cabeN); if (!bx.clientWidth) return; const bs = [...bx.children]; bx.style.removeProperty("--fb"); let f = parseFloat(getComputedStyle(bs[0]).fontSize); while (f > 9 && (bx.scrollWidth > bx.clientWidth || bs.some(b => b.scrollWidth > b.clientWidth))) { f -= .5; bx.style.setProperty("--fb", f + "px"); } };
    cabeN(); window.addEventListener("resize", cabeN);
  };
})();
