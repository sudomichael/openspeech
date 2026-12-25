import test from "node:test";
import assert from "node:assert/strict";
import { models } from "../lib/data";
import { guides } from "../lib/guides";
import known from "../data/packages.json";

/** Names after "pip install", without options, git addresses, extras and versions. */
const packages = (code: string) => [...code.replace(/\S+ @ \S+/g, "").matchAll(/pip install ([^\n;#]*)/g)].flatMap(([, rest]) => rest.trim().split(/\s+/))
  .map((word) => word.replace(/["']/g, "")).filter((word) => word && !word.startsWith("-") && !/^(git\+|https?:|\.)|\.txt$/.test(word)).map((word) => word.split(/[[<>=]/)[0]);

test("we only tell people to install packages their official page names", () => {
  for (const model of models) for (const name of packages([model.install, model.quickstart ?? "", ...(guides[model.id]?.setup ?? []).map((setup) => setup.code)].join("\n"))) assert(name in known.packages, `${model.id}: ${name} is not in data/packages.json`);
  assert.deepEqual(packages("pip install -U qwen-tts\npip install git+https://x.y/z.git\npip install -r requirements.txt\npip install \"a[b] @ git+https://x.y/z.git\""), ["qwen-tts"]);
});

test("a guide belongs to a model, and only computers we ran are marked so", () => {
  for (const [id, guide] of Object.entries(guides)) {
    const model = models.find((m) => m.id === id);
    assert(model, `${id}: no such model`);
    for (const setup of guide.setup ?? []) if (setup.ran) assert(setup.system === "Mac" && model.ran_by_us, `${id}: says we ran it on ${setup.system}`);
  }
});
