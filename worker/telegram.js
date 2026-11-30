// Telegram notifications for portfolio visits and chats.
// Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (set with `wrangler secret put`).

const BOT_UA = /bot|crawl|spider|slurp|headless|preview|lighthouse|monitor|curl|wget|python|scrapy/i;

export const isBot = (ua) => !ua || BOT_UA.test(ua);

export const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const clip = (s, n) => (String(s ?? "").length > n ? String(s).slice(0, n) + "…" : String(s ?? ""));

// Country code → flag emoji (e.g. "BD" → 🇧🇩).
const flag = (cc) =>
  /^[A-Z]{2}$/i.test(cc || "") ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌍";

export function describeDevice(ua = "") {
  const [icon, os] =
    /iPhone/.test(ua) ? ["📱", "iPhone · iOS"] :
    /iPad/.test(ua) ? ["📱", "iPad · iPadOS"] :
    /Android/.test(ua) ? ["📱", /Mobile/.test(ua) ? "Android phone" : "Android tablet"] :
    /Windows/.test(ua) ? ["💻", "Windows"] :
    /Mac OS X/.test(ua) ? ["💻", "Mac · macOS"] :
    /CrOS/.test(ua) ? ["💻", "ChromeOS"] :
    /Linux/.test(ua) ? ["🖥", "Linux"] : ["❔", "Unknown device"];
  const browser =
    /Edg\//.test(ua) ? "Edge" :
    /OPR\/|Opera/.test(ua) ? "Opera" :
    /SamsungBrowser/.test(ua) ? "Samsung Internet" :
    /Firefox\//.test(ua) ? "Firefox" :
    /Chrome\//.test(ua) ? "Chrome" :
    /Safari\//.test(ua) ? "Safari" : "Other browser";
  return { icon, text: `${os} · ${browser}` };
}

// Referrer → friendly source with an icon.
function describeSource(ref) {
  let host = "";
  try { host = new URL(ref).host.replace(/^www\./, ""); } catch { /* empty or invalid */ }
  if (!host) return "🔗 Direct / bookmark";
  const known = [
    [/linkedin|lnkd\.in/, "💼 LinkedIn"], [/github/, "🐙 GitHub"], [/google\./, "🔎 Google"],
    [/bing\./, "🔎 Bing"], [/duckduckgo/, "🔎 DuckDuckGo"], [/facebook|fb\.com|m\.me/, "📘 Facebook"],
    [/(^|\.)t\.co$|twitter|x\.com/, "🐦 X / Twitter"], [/t\.me|telegram/, "✈️ Telegram"],
    [/whatsapp/, "🟢 WhatsApp"], [/reddit/, "👽 Reddit"], [/pub\.dev/, "🎯 pub.dev"], [/is-a\.dev/, "🏠 Own site"],
  ];
  const hit = known.find(([re]) => re.test(host));
  return hit ? `${hit[1]} <i>(${esc(host)})</i>` : `🔗 ${esc(host)}`;
}

const timeDhaka = () =>
  new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

const LINE = "━━━━━━━━━━━━━━━━";

export function visitMessage(cf = {}, ua, v) {
  const place = [cf.city, cf.region, cf.country].filter(Boolean).join(", ") || "Unknown location";
  const dev = describeDevice(ua);
  return [
    `🔔 <b>NEW VISITOR</b>  ·  <code>#${esc(v.visitId)}</code>`,
    LINE,
    `${flag(cf.country)} <b>Location</b>  ${esc(place)}`,
    `${dev.icon} <b>Device</b>  ${esc(dev.text)}`,
    `🧭 <b>Source</b>  ${describeSource(v.referrer)}`,
    `🗣 <b>Language</b>  ${esc(clip(v.lang, 20) || "—")}`,
    `🕰 <b>Timezone</b>  ${esc(clip(v.tz, 40) || "—")}`,
    `📐 <b>Screen</b>  ${esc(clip(v.screen, 15) || "—")}`,
    `📄 <b>Page</b>  ${esc(clip(v.path || "/", 80))}`,
    LINE,
    `⏰ <i>${timeDhaka()} · Dhaka time</i>`,
  ].join("\n");
}

export function chatMessage(visitId, question, answer) {
  const unknown = /don't know|do not know|জানি না|not (in|available in) the context/i.test(answer);
  return [
    `💬 <b>NEW CHAT</b>  ·  <code>#${esc(visitId || "----")}</code>`,
    LINE,
    `🙋 <b>Visitor asked</b>`,
    `<blockquote>${esc(clip(question, 600))}</blockquote>`,
    `🤖 <b>Bot replied</b>`,
    `<blockquote expandable>${esc(clip(answer || "(no answer)", 2500))}</blockquote>`,
    ...(unknown ? [LINE, `⚠️ <b>Bot couldn't answer</b> — consider adding this to <code>knowledge/</code>`] : []),
    LINE,
    `⏰ <i>${timeDhaka()} · Dhaka time</i>`,
  ].join("\n");
}

export async function sendTelegram(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.log("[telegram] skipped: secrets not set");
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    if (!res.ok) console.error("[telegram] send failed:", res.status, (await res.text()).slice(0, 200));
  } catch (e) {
    console.error("[telegram] send error:", e?.message || e);
  }
}

// Read an AI SSE stream to the end and return the full answer text.
export async function collectAnswer(stream) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let buf = "", answer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop();
    for (const line of lines) {
      const data = line.replace(/^data:\s*/, "").trim();
      if (!line.startsWith("data:") || !data || data === "[DONE]") continue;
      try { answer += JSON.parse(data).response || ""; } catch { /* partial line */ }
    }
  }
  return answer.trim();
}
