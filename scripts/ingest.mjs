// Chunk knowledge/*.md, embed with Workers AI and sync to Vectorize.
// Only changed chunks are re-embedded; chunks of deleted/edited files are removed.
// Needs env: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, KV_NAMESPACE_ID
// Optional: VECTORIZE_INDEX (default "portfolio-knowledge"), DRY_RUN=1
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const ROOT = new URL("../knowledge/", import.meta.url).pathname;
const EMBED_MODEL = "@cf/baai/bge-m3";
const INDEX = process.env.VECTORIZE_INDEX || "portfolio-knowledge";
const MAX_CHARS = 1200;
const DRY = process.env.DRY_RUN === "1";
const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, KV_NAMESPACE_ID: KV } = process.env;
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}`;

async function cf(path, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${TOKEN}`, ...(init.headers || {}) },
  });
  if (res.status === 404 && init.allow404) return null;
  const body = await res.text();
  if (!res.ok) throw new Error(`${init.method || "GET"} ${path} → ${res.status}: ${body}`);
  try { return JSON.parse(body); } catch { return body; }
}

async function listFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await listFiles(p)));
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out.sort();
}

// Break a paragraph longer than MAX_CHARS into pieces: by sentence, else hard cut.
function splitLong(para) {
  if (para.length <= MAX_CHARS) return [para];
  const pieces = [];
  let buf = "";
  for (const s of para.match(/[^.!?।]+[.!?।]*\s*/g) || [para]) {
    for (let i = 0; i < s.length; i += MAX_CHARS) {
      const part = s.slice(i, i + MAX_CHARS);
      if (buf && (buf + part).length > MAX_CHARS) { pieces.push(buf.trim()); buf = ""; }
      buf += part;
    }
  }
  if (buf.trim()) pieces.push(buf.trim());
  return pieces;
}

// Split by "##" sections; long sections are split on paragraphs.
function chunk(source, md) {
  const title = (md.match(/^#\s+(.+)$/m) || [, source])[1].trim();
  const sections = md.split(/^(?=##\s)/m);
  const chunks = [];
  for (const sec of sections) {
    const heading = (sec.match(/^##\s+(.+)$/m) || [, ""])[1].trim();
    const body = sec.replace(/^#{1,2}\s+.+$/gm, "").trim();
    if (!body) continue;
    const prefix = heading ? `${title} — ${heading}` : title;
    let buf = "";
    for (const para of body.split(/\n\s*\n/).flatMap(splitLong)) {
      if (buf && (buf + "\n\n" + para).length > MAX_CHARS) {
        chunks.push(`${prefix}\n${buf}`);
        buf = "";
      }
      buf = buf ? `${buf}\n\n${para}` : para;
    }
    if (buf) chunks.push(`${prefix}\n${buf}`);
  }
  return chunks.map((text, i) => ({
    id: createHash("sha1").update(`${source}#${i}`).digest("hex").slice(0, 32),
    hash: createHash("sha1").update(text).digest("hex").slice(0, 16),
    metadata: { source, title, text },
  }));
}

async function embed(texts) {
  const r = await cf(`/ai/run/${EMBED_MODEL}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: texts }),
  });
  const vecs = r.result?.data ?? r.result?.response;
  if (!Array.isArray(vecs) || vecs.length !== texts.length) throw new Error("Unexpected embedding response");
  return vecs;
}

async function main() {
  const files = await listFiles(ROOT);
  const chunks = [];
  for (const f of files) chunks.push(...chunk(relative(ROOT, f), await readFile(f, "utf8")));
  console.log(`[ingest] ${files.length} files → ${chunks.length} chunks`);
  if (DRY) {
    for (const c of chunks) console.log(`--- ${c.id} (${c.metadata.text.length} chars)\n${c.metadata.text}`);
    return;
  }
  for (const [k, v] of Object.entries({ CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, KV_NAMESPACE_ID: KV }))
    if (!v) throw new Error(`Missing env ${k}`);

  const manifestPath = `/storage/kv/namespaces/${KV}/values/ingest-manifest`;
  const old = (await cf(manifestPath, { allow404: true })) || {};
  const next = Object.fromEntries(chunks.map((c) => [c.id, c.hash]));
  const changed = chunks.filter((c) => old[c.id] !== c.hash);
  const removed = Object.keys(old).filter((id) => !(id in next));
  console.log(`[ingest] changed=${changed.length} removed=${removed.length} unchanged=${chunks.length - changed.length}`);

  for (let i = 0; i < changed.length; i += 50) {
    const batch = changed.slice(i, i + 50);
    const vecs = await embed(batch.map((c) => c.metadata.text));
    const ndjson = batch.map((c, j) => JSON.stringify({ id: c.id, values: vecs[j], metadata: c.metadata })).join("\n");
    await cf(`/vectorize/v2/indexes/${INDEX}/upsert`, {
      method: "POST",
      headers: { "Content-Type": "application/x-ndjson" },
      body: ndjson,
    });
    console.log(`[ingest] upserted ${i + batch.length}/${changed.length}`);
  }
  for (let i = 0; i < removed.length; i += 100) {
    await cf(`/vectorize/v2/indexes/${INDEX}/delete_by_ids`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: removed.slice(i, i + 100) }),
    });
  }
  await cf(manifestPath, { method: "PUT", body: JSON.stringify(next) });
  console.log("[ingest] done");
}

main().catch((e) => {
  console.error("[ingest] failed:", e.message);
  process.exit(1);
});
