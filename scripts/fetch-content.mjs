// Build-time content download.
//
// Runs before `vite build`. Reads the website content that was last published
// from the SYNCODE portal and writes it to src/content/generated.json, which
// src/content/index.ts prefers over the defaults in src/content/defaults.json.
//
// If the portal can't be reached, or a section looks wrong, that section falls
// back to the defaults, so a portal problem never breaks the website build.
//
// The publishable key below is meant to be public (it's also in the portal's
// browser code). It can only call get_published_site_content(), which returns
// published website content and nothing else.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUPABASE_URL = process.env.CONTENT_SUPABASE_URL || "https://rtehtwauklndjxxtkgfk.supabase.co";
const SUPABASE_KEY = process.env.CONTENT_SUPABASE_KEY || "sb_publishable_L9SYVMOR_CSqUG89Aojf5w_v9dOTXG8";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "src", "content", "generated.json");

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const isImage = (v) => isText(v) && (v.startsWith("/") || v.startsWith("https://"));
const isHttps = (v) => isText(v) && v.startsWith("https://");
const isDay = (d) => d && (d.opens === null ? d.closes === null : isText(d.opens) && isText(d.closes));

// Light checks: the portal validates properly when saving; this only guards the build
const valid = {
  business: (b) =>
    b &&
    ["phone", "whatsapp", "email", "street", "locality", "postal_code"].every((k) => isText(b[k])) &&
    isHttps(b.maps_url) &&
    b.hours &&
    ["weekdays", "saturday", "sunday"].every((k) => isDay(b.hours[k])) &&
    b.social &&
    ["facebook", "instagram", "linkedin", "tiktok"].every((k) => isHttps(b.social[k])),
  clients: (list) =>
    Array.isArray(list) &&
    list.every((c) => isText(c.name) && typeof c.industry === "string" && isImage(c.logo) && /^#[0-9a-f]{6}$/i.test(c.bg)),
  projects: (list) =>
    Array.isArray(list) &&
    list.every((p) => isText(p.title) && isText(p.description) && isImage(p.image) && isHttps(p.url) && Array.isArray(p.tags)),
  testimonials: (list) => Array.isArray(list) && list.every((t) => isText(t.name) && isText(t.quote) && isImage(t.image)),
};

await fs.rm(outFile, { force: true });

if (process.env.SKIP_CONTENT_FETCH) {
  console.log("[content] SKIP_CONTENT_FETCH is set: using the built-in defaults.");
  process.exit(0);
}

try {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_published_site_content`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);

  const rows = await response.json();
  const content = {};
  for (const { key, content: value } of rows) {
    if (!(key in valid)) continue;
    if (valid[key](value)) content[key] = value;
    else console.warn(`[content] "${key}" from the portal looks incomplete: using the built-in default for it.`);
  }

  await fs.writeFile(outFile, JSON.stringify(content, null, 2) + "\n");
  console.log(`[content] Using published portal content for: ${Object.keys(content).join(", ") || "nothing"}.`);
} catch (error) {
  console.warn(`[content] Couldn't load content from the portal (${error.message}). Using the built-in defaults.`);
}
