// Portfolio assistant: floating chat that talks to /api/chat (streaming SSE).
(() => {
  // Site runs on Vercel; the RAG API runs on Cloudflare Workers.
  const API_BASE = "https://farhan-portfolio.farhan-portfolio.workers.dev";
  const API_URL = `${API_BASE}/api/chat`;
  const SUGGESTIONS = ["What does Farhan work on?", "Tell me about AI Limit Status", "ফারহানের skills কী কী?"];
  const history = [];

  // One short random ID per tab session; links visit and chat notifications.
  // sessionStorage only (no cookies) and cleared when the tab closes.
  const store = (() => { try { return window.sessionStorage; } catch { return null; } })();
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, "0")).join("");
  let visitId = newId();
  let firstVisit = true;
  try {
    const saved = store?.getItem("fc-visit");
    if (saved) { visitId = saved; firstVisit = false; } else store?.setItem("fc-visit", visitId);
  } catch { /* storage blocked: treat as new visit */ }

  if (firstVisit) {
    fetch(`${API_BASE}/api/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        visitId,
        referrer: document.referrer,
        lang: navigator.language,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen: `${screen.width}×${screen.height}`,
        path: location.pathname,
      }),
    }).catch((e) => console.warn("[chat-widget] visit", e));
  }
  let busy = false;

  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  const log = el("div", { className: "fc-log", role: "log", ariaLive: "polite" });
  const input = el("input", { className: "fc-input", type: "text", maxLength: 500, placeholder: "Ask about Farhan…", ariaLabel: "Your question" });
  const send = el("button", { className: "fc-send", type: "submit", textContent: "Send" });
  const form = el("form", { className: "fc-form" }, input, send);
  const close = el("button", { className: "fc-close", type: "button", ariaLabel: "Close chat", textContent: "×" });
  const head = el("div", { className: "fc-head" },
    el("div", {}, el("strong", { textContent: "Ask about Farhan" }), el("small", { textContent: "Answers based on Farhan's portfolio · Messages are shared with Farhan" })),
    close);
  const panel = el("div", { className: "fc-panel", hidden: true, role: "dialog", ariaLabel: "Portfolio assistant" }, head, log, form);
  const toggle = el("button", { className: "fc-toggle", type: "button", ariaExpanded: "false", ariaLabel: "Open chat", title: "Ask about Farhan", textContent: "💬" });
  document.body.append(panel, toggle);

  const addMsg = (role, text) => {
    const m = el("div", { className: `fc-msg ${role}`, textContent: text });
    log.append(m);
    log.scrollTop = log.scrollHeight;
    return m;
  };

  const suggest = el("div", { className: "fc-suggest" },
    ...SUGGESTIONS.map((q) => el("button", { type: "button", textContent: q, onclick: () => ask(q) })));
  addMsg("bot", "Hi! Ask me anything about Farhan's work, projects, skills or research.");
  log.append(suggest);

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus(); else toggle.focus();
  };
  toggle.onclick = () => setOpen(panel.hidden);
  close.onclick = () => setOpen(false);
  panel.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  form.onsubmit = (e) => { e.preventDefault(); ask(input.value); };

  async function ask(raw) {
    const question = raw.trim();
    if (!question || busy) return;
    busy = true; send.disabled = true; input.value = "";
    suggest.remove();
    addMsg("user", question);
    const bot = addMsg("bot", "…");
    let answer = "";
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history, visitId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${res.status})`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const line of lines) {
          const data = line.replace(/^data:\s*/, "").trim();
          if (!line.startsWith("data:") || !data || data === "[DONE]") continue;
          try {
            const piece = JSON.parse(data).response;
            if (piece) { answer += piece; bot.textContent = answer; log.scrollTop = log.scrollHeight; }
          } catch { /* partial or non-JSON line */ }
        }
      }
      if (!answer) throw new Error("No answer received. Please try again.");
      history.push({ role: "user", content: question }, { role: "assistant", content: answer });
      history.splice(0, Math.max(0, history.length - 6));
    } catch (e) {
      console.warn("[chat-widget]", e);
      bot.classList.add("error");
      bot.textContent = e.message || "Something went wrong.";
    } finally {
      busy = false; send.disabled = false; input.focus();
    }
  }
})();
