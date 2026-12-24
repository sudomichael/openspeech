/**
 * The daily model check. Reads public pages only and needs no key for them.
 *   node scripts/catalog/run.mjs              compares and prints; changes nothing
 *   node scripts/catalog/run.mjs --baseline   writes data/catalog-terms.json: the terms as they stand now. Only after a person read them.
 *   node scripts/catalog/run.mjs --local      takes the list from data/ here instead of the live site (before a release)
 *   node scripts/catalog/run.mjs --store      also hands the result to the site (KV_REST_API_URL, KV_REST_API_TOKEN)
 * The list itself comes from https://www.openspeech.dev/catalog.json at run time: the job image holds only scripts/catalog.
 * CATALOG_DIGEST_WEBHOOK_URL gets at most one message a day.
 */
import { readFile, writeFile } from "node:fs/promises";
import { compareTerms, digest, familyOf, facts, fingerprint, popular, skipReason, waiting } from "./core.mjs";
import { checkPackages } from "./packages.mjs";

const has = (flag) => process.argv.includes(flag), KEY = "openspeech:catalog:v1";
const data = async (name, or) => JSON.parse(await readFile(new URL(`../../data/${name}`, import.meta.url), "utf8").catch((e) => { if (or) return or; throw e; }));
const today = new Date().toISOString().slice(0, 10), failures = [], agent = { "User-Agent": "openspeech-model-list (+https://www.openspeech.dev)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** null = the page does not exist; an exception = we do not know. */
async function get(url, as = "text") {
  for (let turn = 0; ; turn++) {
    try {
      const r = await fetch(url, { headers: agent, signal: AbortSignal.timeout(30000) });
      if (r.status === 404 || r.status === 401 || r.status === 403) return null;
      if (r.ok) return as === "full" ? { json: await r.json(), next: r.headers.get("link")?.match(/<([^>]+)>; rel="next"/)?.[1] } : as === "json" ? await r.json() : await r.text();
      throw Error(`HTTP ${r.status}`);
    } catch (e) { if (turn >= 3) throw Error(`${url}: ${e.message}`); await sleep(2000 * 4 ** turn); }
  }
}
async function redis(...cmd) {
  const r = await fetch(process.env.KV_REST_API_URL, { method: "POST", headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw Error(`store: HTTP ${r.status}`);
  return (await r.json()).result;
}
async function lines(items, n, run) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await run(q.shift()); })); }

const repoOf = (url) => url.replace("https://huggingface.co/", "").replace(/\/$/, ""), LOCAL = has("--local") || has("--baseline");
async function lists() {
  if (!LOCAL) return await get(process.env.CATALOG_LIST_URL ?? "https://www.openspeech.dev/catalog.json", "json");
  return { models: (await data("models.json")).map((m) => ({ ...m, versions: (m.versions ?? []).map((v) => v.hf_url) })), packages: (await data("packages.json")).packages, terms: await data("catalog-terms.json", "{}"), skipped: await data("catalog-skipped.json", "{}") };
}
const list = await lists();
if (!list?.models?.length || !list.terms || !list.packages) { console.error("The list could not be read. Nothing was written."); process.exit(1); }
const { models: listed, packages, terms, skipped } = list;
const before = (has("--store") && JSON.parse(await redis("GET", KEY) ?? "null")) || { waiting: {} };

// 1. The pages we list: are they still there, and do they still say what we read?
const states = {}, prints = {};
await lines(listed.filter((m) => m.hf_url), 6, async (model) => {
  const id = repoOf(model.hf_url);
  try {
    const m = await get(`https://huggingface.co/api/models/${id}`, "json");
    if (!m) { states[model.id] = "gone"; return; }
    const raw = (f) => `https://huggingface.co/${id}/resolve/main/${encodeURIComponent(f)}`, names = (m.siblings ?? []).map((s) => s.rfilename), licenseFiles = {};
    const readme = names.includes("README.md") ? await get(raw("README.md")) ?? "" : "";
    for (const f of names.filter((n) => /^(licen[sc]e|notice|terms)[^/]*$/i.test(n))) licenseFiles[f] = await get(raw(f)) ?? "closed";
    prints[model.id] = fingerprint({ card: m.cardData, licenseFiles, readme });
    states[model.id] = compareTerms(prints[model.id], terms[model.id]);
  } catch (e) { failures.push(e.message); states[model.id] = "unknown"; }
});
if (has("--baseline")) { await writeFile(new URL("../../data/catalog-terms.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries({ ...terms, ...prints }).sort()), null, 1) + "\n"); console.log(`${Object.keys(prints).length} terms noted`); process.exit(0); }

// 2. New models of the last 90 days, and what is popular now.
const since = new Date(Date.now() - 90 * 864e5).toISOString(), pages = new Map();
for (const [sort, max] of [["createdAt", 30], ["likes", 1], ["downloads", 1], ["trendingScore", 1]]) {
  let url = `https://huggingface.co/api/models?pipeline_tag=text-to-speech&sort=${sort}&direction=-1&limit=1000&full=true&cardData=true`;
  try { for (let i = 0; url && i < max; i++) { const p = await get(url, "full"); for (const m of p.json) pages.set(m.id, m); if (sort === "createdAt" && p.json.at(-1)?.createdAt < since) break; url = p.next; } }
  catch (e) { failures.push(e.message); }
}
const known = listed.flatMap((m) => [m.hf_url, ...(m.versions ?? [])]).filter(Boolean).map(repoOf), ours = new Set(known.map((id) => id.toLowerCase())), families = new Set(known.map(familyOf));
const speechIds = new Set([...pages.keys()].map((id) => id.toLowerCase())), publishers = new Set(known.map((id) => id.split("/")[0].toLowerCase()));
const found = new Map();
for (const m of [...pages.values()].sort((a, b) => b.likes - a.likes)) {
  const family = familyOf(m.id);
  if (ours.has(m.id.toLowerCase()) || families.has(family) || found.has(family) || skipped[m.id] || skipReason(m, speechIds) || !popular(m, publishers)) continue;
  found.set(family, m);
}

// 3. What a person has to look at.
const name = (id) => listed.find((m) => m.id === id).name, items = [
  ...[...found.values()].map((m) => ({ key: `new:${m.id}`, kind: m.createdAt > since ? "new" : "older", text: `${m.id} (${m.likes} likes)`, url: `https://huggingface.co/${m.id}`, published_on: m.createdAt.slice(0, 10), facts: facts(m, "") })),
  ...Object.entries(states).filter(([, s]) => s === "changed").map(([id]) => ({ key: `terms:${id}:${prints[id]}`, kind: "terms", text: name(id) })),
  ...Object.entries(states).filter(([, s]) => s === "gone").map(([id]) => ({ key: `gone:${id}`, kind: "gone", text: name(id) })),
  ...(await checkPackages(packages, get, failures)).map((text) => ({ key: `package:${text}`, kind: "package", text })),
];
const reached = Object.values(states).filter((s) => s !== "unknown").length;
// A bad day on the network must not replace a good list or claim a check that did not happen.
if (reached < listed.length * 0.8 || pages.size < 1000) { console.error(JSON.stringify({ stopped: "too few pages could be read", reached, looked_at: pages.size, failures: failures.slice(0, 8) })); process.exit(1); }
const now = waiting(items, before.waiting, today), text = digest(now, before.waiting, today);
const models = Object.fromEntries(Object.entries(states).map(([id, state]) => [id, state === "unknown" ? before.models?.[id] ?? { print: null, checked_on: null } : { print: prints[id] ?? null, checked_on: today, ...(state === "gone" ? { gone: true } : {}) }]));
if (has("--store")) await redis("SET", KEY, JSON.stringify({ checked_at: new Date().toISOString(), models, waiting: now }));
if (has("--store") && text && process.env.CATALOG_DIGEST_WEBHOOK_URL) await fetch(process.env.CATALOG_DIGEST_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }).catch((e) => failures.push(`digest: ${e.message}`));
console.log(JSON.stringify({ listed: listed.length, reached, changed: Object.values(states).filter((s) => s === "changed").length, looked_at: pages.size, new: found.size, waiting: items.length, failures }));
if (text) console.log(text);
