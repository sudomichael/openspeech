import assert from "node:assert/strict";
import { test } from "node:test";
import { firstLine, FIRST_LINE_LIMIT } from "../lib/first-line";

test("takes whole sentences from the start of the script", () => {
  assert.equal(firstLine(""), "");
  assert.equal(firstLine("  Hi there.  Welcome to the tour of our new product. Then more.\n\nSecond part."), "Hi there. Welcome to the tour of our new product.");
  assert.equal(firstLine("Version 2.5 costs $3.50 a month and it saves you an hour. Next."), "Version 2.5 costs $3.50 a month and it saves you an hour.");
  assert.equal(firstLine("In 2026 we served 1,284,500 customers in 47 countries, up 38.5% from $12.4 million. Next."), "In 2026 we served 1,284,500 customers in 47 countries, up 38.5% from $12.4 million.");
  assert.equal(firstLine("No full stop here"), "No full stop here");
});
test("never exceeds the limit and never cuts a word", () => {
  const line = firstLine("word ".repeat(200));
  assert.ok(line.length <= FIRST_LINE_LIMIT && line.endsWith("word"));
});
