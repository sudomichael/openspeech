import test from "node:test";
import assert from "node:assert/strict";
import { models } from "../lib/data";
import known from "../data/packages.json";

/** Names after "pip install", without options, git addresses, extras and versions. */
const packages = (code: string) => [...code.matchAll(/pip install ([^\n;#]*)/g)].flatMap(([, rest]) => rest.trim().split(/\s+/))
  .filter((word) => word && !word.startsWith("-") && !/^(git\+|https?:|\.)|\.txt$/.test(word)).map((word) => word.replace(/["']/g, "").split(/[[<>=]/)[0]);

test("we only tell people to install packages their official page names", () => {
  for (const model of models) for (const name of packages(`${model.install}\n${model.quickstart ?? ""}`)) assert(name in known.packages, `${model.id}: ${name} is not in data/packages.json`);
  assert.deepEqual(packages("pip install -U qwen-tts\npip install git+https://x.y/z.git\npip install -r requirements.txt"), ["qwen-tts"]);
});
