/** Do the packages we name still exist, and do the same people still own them? Returns plain sentences, none when all is well. */
import { readFile } from "node:fs/promises";
export function compare(name, known, now) {
  if (!now) return `${name} is no longer on PyPI.`;
  const owners = (now.ownership?.roles ?? []).map((r) => r.user).sort(), organization = now.ownership?.organization ?? null;
  // PyPI did not say who owns it: that is not a change.
  if (!now.ownership) return null;
  return owners.join() === known.owners.join() && organization === known.organization ? null : `${name} has other owners now: ${owners.join(", ") || "none"} (was ${known.owners.join(", ") || "none"}).`;
}
export async function checkPackages(get, failures) {
  const { packages } = JSON.parse(await readFile(new URL("../../data/packages.json", import.meta.url), "utf8")), found = [];
  for (const [name, known] of Object.entries(packages)) {
    try { const line = compare(name, known, await get(`https://pypi.org/pypi/${name}/json`, "json")); if (line) found.push(line); } catch (e) { failures.push(`${name}: ${e.message}`); }
  }
  return found;
}
