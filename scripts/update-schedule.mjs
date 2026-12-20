// Updates js/events.js with every featured Brawl Stars event on Matcherino
// that the team "Inverium Esports" is registered for.
// Run by GitHub Actions every hour (see .github/workflows/update-schedule.yml).
// You can also run it yourself with:  node scripts/update-schedule.mjs

import { readFile, writeFile } from "node:fs/promises";

const API = "https://api.matcherino.com/__api";
const TEAM = /inverium/i;   // team name to look for
const ORG = 1180;           // Supercell (Brawl Stars) on Matcherino
const OUT = new URL("../js/events.js", import.meta.url);

async function getJSON(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000), headers: { accept: "application/json" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw new Error(`${e.message} for ${url}`);
      await new Promise((res) => setTimeout(res, 2000 * i));
    }
  }
}

const searchUrl = (page) =>
  `${API}/events/search?pageSize=20&status=ready%2Cin-progress&type=tournament&sort=startAt%2Casc&orgId=${ORG}&supercellTier=featured&page=${page}`;

async function featuredEvents() {
  const first = await getJSON(searchUrl(0));
  const pages = first?.body?.pageCount ?? 1;
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => getJSON(searchUrl(i + 1))));
  return [first, ...rest].flatMap((j) => j?.body?.contents || []);
}

async function mapLimit(items, limit, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}

export function render(list) {
  const pad = Math.max(...list.map((e) => JSON.stringify(e.name).length), 10) + 1;
  const lines = list.map((e) =>
    `  { name: ${(JSON.stringify(e.name) + ",").padEnd(pad + 1)} start: ${JSON.stringify(e.start)}, url: ${JSON.stringify(e.url)} }`);
  return `/* Inverium Esports tournament schedule — BACKUP list.
   The site first loads the live list that GitHub Actions refreshes every hour
   (events.json on the "data" branch). This file is only used if that fails.
   Last checked: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Start times are in UTC (end with Z). */
window.INV_EVENTS = [
${lines.join(",\n")}
];
`;
}

async function main() {
  const events = await featuredEvents();
  if (!events.length) throw new Error("Matcherino returned no featured events; keeping the old list.");
  const found = await mapLimit(events, 10, async (e) => {
    const b = (await getJSON(`${API}/bounties/findById?id=${e.id}`))?.body;
    if (!(b?.teams || []).some((t) => TEAM.test(t?.name || ""))) return null;
    return { name: (b.title || e.title).trim(), start: b.startAt || e.startAt, url: `https://matcherino.com/supercell/tournaments/${e.id}` };
  });
  const list = found.filter(Boolean).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

  // --json <file>: write the live list for the website (used by GitHub Actions, every hour)
  const jsonAt = process.argv.indexOf("--json");
  if (jsonAt > -1) {
    await writeFile(process.argv[jsonAt + 1], JSON.stringify(list, null, 2) + "\n");
    console.log(`Found ${list.length} tournaments:\n` + list.map((e) => `  ${e.start}  ${e.name}`).join("\n"));
    return;
  }

  // otherwise: refresh js/events.js (the built-in backup list) if the list changed
  const old = await readFile(OUT, "utf8").catch(() => "");
  const same = list.every((e) => old.includes(e.url) && old.includes(e.start)) && (old.match(/url:/g) || []).length === list.length;
  if (same) { console.log(`No changes (${list.length} tournaments).`); return; }
  await writeFile(OUT, render(list));
  console.log(`Updated js/events.js with ${list.length} tournaments:\n` + list.map((e) => `  ${e.start}  ${e.name}`).join("\n"));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Schedule update failed:", e.message); process.exit(1); });
}
