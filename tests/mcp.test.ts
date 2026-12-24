import assert from "node:assert/strict";
import test from "node:test";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { compareModels, findModel, findModels, languageCode, linker, modelDetails } from "@/lib/mcp/answers";
import { callerKind, clientName } from "@/lib/mcp/usage";
import { handleMcp } from "@/lib/mcp/server";
import { models } from "@/lib/data";

const link = linker("claude");
type Row = { id: string; commercial_use: string };
const rows = (data: Record<string, unknown>) => data.models as Row[];

test("needs are met by every model returned", () => {
  const answer = findModels({ language: "German", commercial_use: true, voice_cloning: true }, link);
  assert.ok(rows(answer.data).length > 0);
  for (const row of rows(answer.data)) {
    const m = models.find((x) => x.id === row.id)!;
    assert.ok(m.languages.includes("de") && m.voice_cloning);
    assert.ok(["permissive", "conditional"].includes(row.commercial_use));
  }
});
test("CPU only never returns a GPU model or an unknown one", () => {
  for (const row of rows(findModels({ runs_on_cpu: true }, link).data))
    assert.equal(models.find((x) => x.id === row.id)!.vram_gb, 0);
  assert.match(findModels({ max_vram_gb: 4 }, link).text, /do not state their GPU memory/);
});
test("an unknown language and an impossible mix say so", () => {
  assert.equal(findModels({ language: "Klingon" }, link).ok, false);
  assert.equal(findModels({ language: "th", runs_on_cpu: true, max_vram_gb: 0, voice_cloning: true }, link).data.matches, 0);
});
test("another language never leads to the English-only studio", () => {
  const german = findModels({ language: "de" }, link);
  assert.doesNotMatch(german.text, /app\.openspeech\.dev/);
  assert.match(german.text, /recordings are in English/);
  assert.match(findModels({ language: "en" }, link).text, /app\.openspeech\.dev\/studio/);
});
test("names people use find the model", () => {
  assert.equal(findModel("Kokoro")?.id, "kokoro-82m");
  assert.equal(findModel("xtts")?.id, "xtts-v2");
  assert.equal(findModel("chatterbox")?.id, "chatterbox");
  assert.equal(findModel("x"), undefined);
  assert.equal(languageCode("de-DE"), "de");
  assert.equal(compareModels(["Kokoro", "ElevenLabs"], link).ok, false);
  assert.equal(compareModels(["Kokoro", "kokoro-82m"], link).ok, false);
});
test("links are tagged and lead to the finished page", () => {
  assert.match(compareModels(["Kokoro", "XTTS"], link).text, /\/compare\/kokoro-vs-xtts-v2\?utm_source=claude&utm_medium=mcp/);
  assert.match(modelDetails("Kokoro", link).text, /\/models\/kokoro-82m\?utm_source=claude&utm_medium=mcp/);
});
test("probes, assistants and client names are told apart", () => {
  assert.equal(callerKind("Glama/1.0 (+https://glama.ai/bot)"), "probe");
  assert.equal(callerKind("mcp4copilot-probe/0.1"), "probe");
  assert.equal(callerKind(undefined, "Claude-User/1.0"), "claude");
  assert.equal(callerKind("node"), "unnamed");
  assert.equal(clientName({ name: "Claude <b>", version: "1.2" }), "Claude b/1.2");
  assert.equal(clientName({ name: "me@example.com" }), undefined);
});
for (const mode of ["auto", "legacy"] as const)
  test(`a real client lists and calls the tools (${mode})`, async () => {
    const client = new Client({ name: "test", version: "1" }, { versionNegotiation: { mode } });
    const local: typeof fetch = async (input, init) => {
      const request = new Request(input as never, init);
      return request.method === "POST" ? handleMcp(request) : new Response(null, { status: 405 });
    };
    await client.connect(new StreamableHTTPClientTransport(new URL("http://localhost/mcp"), { fetch: local }));
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name), ["find_tts_model", "compare_tts_models", "get_tts_model"]);
    assert.doesNotMatch(JSON.stringify(tools), /\$ref|"null"|anyOf/);
    const good = await client.callTool({ name: "compare_tts_models", arguments: { models: ["Kokoro", "XTTS"] } });
    assert.ok(!good.isError);
    const bad = await client.callTool({ name: "compare_tts_models", arguments: { models: ["Kokoro"] } }).catch((e: Error) => ({ isError: true, e }));
    assert.equal(bad.isError, true);
    await client.close();
  });
test("large, broken and batched bodies are refused", async () => {
  const send = (body: string) => handleMcp(new Request("http://localhost/mcp", { method: "POST", body, headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-forwarded-for": "9.9.9.9" } }));
  assert.equal((await send("x".repeat(20000))).status, 413);
  assert.equal((await send("{")).status, 400);
  assert.equal((await send("[]")).status, 400);
  let last = 200;
  for (let i = 0; i < 62; i++) last = (await send("{")).status;
  assert.equal(last, 429);
});
