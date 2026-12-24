import test from "node:test";
import assert from "node:assert/strict";
import { compareTerms, digest, familyOf, fingerprint, skipReason, waiting } from "../scripts/catalog/core.mjs";
import { compare } from "../scripts/catalog/packages.mjs";

const page = (license: string, text = "Use it.") => fingerprint({ card: { license }, licenseFiles: {}, readme: text });
test("a changed license is noticed, a page we could not reach is not called changed", () => {
  assert.equal(compareTerms(page("mit"), page("mit")), "same");
  assert.equal(compareTerms(page("cc-by-nc-4.0"), page("mit")), "changed");
  assert.equal(compareTerms(page("mit", "Commercial use needs a license."), page("mit")), "changed");
  assert.equal(compareTerms(null, page("mit")), "unknown");
});
test("sizes and languages of one release are one family, conversions are skipped", () => {
  assert.equal(familyOf("gradium/phonon-40m-de"), familyOf("gradium/phonon-31m-en"));
  assert.equal(skipReason({ id: "mlx-community/x", pipeline_tag: "text-to-speech" }, new Set()), "copy or conversion");
  assert.equal(skipReason({ id: "a/new-model", pipeline_tag: "text-to-speech" }, new Set()), null);
});
test("one message when something is new, silence after it, one reminder after three days", () => {
  const item = { key: "new:a/b", kind: "new", text: "a/b" }, first = waiting([item], {}, "2026-12-24");
  assert.match(digest(first, {}, "2026-12-24") ?? "", /New models to read: a\/b/);
  const later = (day: string) => digest(waiting([item], first, day), first, day);
  assert.equal(later("2026-12-25"), null);
  assert.equal(later("2026-12-27"), null);
  assert.match(later("2026-12-28") ?? "", /Waiting longer than three days: a\/b/);
  assert.equal(later("2026-12-29"), null);
  assert.equal(digest(waiting([{ ...item, kind: "older" }], {}, "2026-12-24"), {}, "2026-12-24"), null);
});
test("a package that disappears or changes hands is reported", () => {
  const known = { owners: ["ann"], organization: null }, now = (user: string) => ({ ownership: { roles: [{ user }], organization: null } });
  assert.equal(compare("x", known, now("ann")), null);
  assert.match(compare("x", known, now("bob")) ?? "", /other owners now: bob/);
  assert.match(compare("x", known, null) ?? "", /no longer on PyPI/);
});
