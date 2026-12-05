/* Tema claro/escuro, esconder valores e bloqueio por digital. Carrega antes da página para não piscar. */
(function () {
  const H = document.documentElement, T = window.TEMA = {};
  const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const por = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } };

  /* ---------- Claro / escuro ---------- */
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  T.modo = () => ler("app_tema") || "auto";
  const pinta = () => {
    const m = T.modo(); m === "auto" ? H.removeAttribute("data-tema") : H.setAttribute("data-tema", m);
    const esc = m === "escuro" || (m === "auto" && mq.matches), c = document.querySelector('meta[name="theme-color"]');
    if (c) c.content = esc ? "#0a1620" : "#f3f7fa";
  };
  T.usar = m => { por("app_tema", m === "auto" ? null : m); pinta(); };
  if (mq.addEventListener) mq.addEventListener("change", pinta);
  pinta();

  /* ---------- Esconder valores ---------- */
  // Troca na tela todo valor em R$ / US$ e todo número com milhar (1.234). Só visual: os dados continuam no aparelho.
  const RE = /((?:R|US)\$)\s*-?[\d.,]*\d(?:\s*(?:mil|mi)\b)?|(?<!\d)\d{1,3}(?:\.\d{3})+(?:,\d+)?(?!\d)/g;
  T.oculto = () => ler("app_oculto") === "1";
  const cobre = n => {
    if (n.nodeType === 3) { const s = n.nodeValue, r = s.replace(RE, (m, c) => (c ? c + " " : "") + "•••"); if (r !== s) n.nodeValue = r; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return;
    n.childNodes.forEach(cobre);
  };
  const obs = new MutationObserver(ms => ms.forEach(m => m.type === "characterData" ? cobre(m.target) : m.addedNodes.forEach(cobre)));
  T.aplicaOculto = () => {
    obs.disconnect(); const on = T.oculto() && H.dataset.mod !== "mercado"; H.toggleAttribute("data-oculto", on);
    if (on) { cobre(document.body); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  };
  T.alternaOculto = () => { por("app_oculto", T.oculto() ? null : "1"); T.aplicaOculto(); };

  /* ---------- Bloqueio por digital, rosto ou PIN do aparelho ---------- */
  // Cobre a tela; não cifra os dados guardados. Não substitui o bloqueio do celular.
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), alea = n => crypto.getRandomValues(new Uint8Array(n));
  T.temTrava = () => !!ler("app_trava");
  T.podeTravar = async () => !!(window.PublicKeyCredential && navigator.credentials && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false));
  T.ligaTrava = async () => {
    const c = await navigator.credentials.create({ publicKey: { challenge: alea(32), rp: { name: "Painéis" }, user: { id: alea(16), name: "Painéis", displayName: "Painéis" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, timeout: 60000 } });
    if (!c || !por("app_trava", b64(c.rawId))) throw new Error("não consegui guardar o bloqueio neste aparelho");
    aberto();
  };
  T.confere = async () => { await navigator.credentials.get({ publicKey: { challenge: alea(32), allowCredentials: [{ type: "public-key", id: un64(ler("app_trava")) }], userVerification: "required", timeout: 60000 } }); };
  T.desligaTrava = async () => { await T.confere(); por("app_trava", null); };
  const aberto = () => { try { sessionStorage.setItem("app_aberto", Date.now()); } catch (e) {} };
  let tela = null;
  const tranca = () => {
    if (tela || !T.temTrava()) return;
    H.setAttribute("data-trava", "");
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    tela = document.createElement("div"); tela.className = "telaTrava"; tela.setAttribute("role", "dialog"); tela.setAttribute("aria-label", "Painéis bloqueados");
    tela.innerHTML = '<div><p style="font-size:44px;margin:0" aria-hidden="true">🔒</p><h2>Painéis bloqueados</h2><button class="primary" data-ab>Desbloquear</button><p class="small muted" data-msg role="status"></p><details class="mais"><summary>Não consigo desbloquear</summary><p class="small muted">Isso apaga os dados guardados neste aparelho e sai da conta Google. As planilhas não mudam. Entradas ainda não enviadas se perdem.</p><button class="small" data-apaga>Apagar e recomeçar</button></details></div>';
    H.appendChild(tela);
    const abre = async () => { try { await T.confere(); aberto(); tela.remove(); tela = null; H.removeAttribute("data-trava"); } catch (e) { if (tela) tela.querySelector("[data-msg]").textContent = "Não confirmei. Toque em Desbloquear para tentar de novo."; } };
    tela.querySelector("[data-ab]").onclick = abre;
    tela.querySelector("[data-apaga]").onclick = () => { if (!window.confirm("Apagar tudo o que está guardado neste aparelho?")) return; try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} location.reload(); };
  };
  let saiu = 0;
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saiu = Date.now(); else if (saiu && Date.now() - saiu > 120000) tranca(); });
  let quando = 0; try { quando = +sessionStorage.getItem("app_aberto") || 0; } catch (e) {}
  if (T.temTrava() && Date.now() - quando > 1800000) { H.setAttribute("data-trava", ""); tranca(); }
})();
