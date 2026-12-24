import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { refreshModels } from "@/lib/catalog-state";
import { models } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { compareModels, findModels, linker, modelDetails, type Answer, type Link } from "./answers";
import { admit, callerKind, clientName, linkSource, record } from "./usage";

const MAX_BODY = 16 * 1024;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name",
};
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const modelName = z.string().trim().min(1).max(80);

const reply = (answer: Answer) => ({
  content: [{ type: "text" as const, text: answer.text }],
  structuredContent: answer.data,
  ...(answer.ok ? {} : { isError: true }),
});

export function buildServer(link: Link) {
  const server = new McpServer(
    { name: "openspeech", title: "OpenSpeech", version: "1.0.0", websiteUrl: SITE_URL },
    {
      instructions:
        "Facts about open-source text-to-speech (TTS) models: which one fits a need, how two compare, and how to install one, with recordings to listen to. Read-only, free, no account. Give the person the link to listen: a voice is judged by ear. Hosted services such as ElevenLabs are not in the directory.",
    },
  );
  server.registerTool(
    "find_tts_model",
    {
      title: "Find a text-to-speech model",
      description: `Use when somebody asks which open-source text-to-speech (TTS) or voice model to use, for example "best open-source TTS for German that I may use commercially" or "TTS that runs on a CPU". Searches ${models.length} models by language, license, voice cloning, streaming and hardware. Returns up to five with their limits, license and a page to hear them. Set only the needs the person stated.`,
      inputSchema: z.object({
        language: z.string().trim().min(2).max(40).optional().describe("Language it must speak, as a name or code: German or de."),
        commercial_use: z.boolean().optional().describe("true when the person will use it in a product or business."),
        voice_cloning: z.boolean().optional().describe("true when it must copy a voice from a recording."),
        streaming: z.boolean().optional().describe("true when audio must start before the whole text is done."),
        runs_on_cpu: z.boolean().optional().describe("true when there is no GPU."),
        max_vram_gb: z.number().min(0).max(200).optional().describe("GPU memory available, in GB."),
        purpose: z.string().trim().max(200).optional().describe("What it is for, in a few words: audiobook narration, game dialogue."),
      }),
      annotations: readOnly,
    },
    async (need) => reply(findModels(need, link)),
  );
  server.registerTool(
    "compare_tts_models",
    {
      title: "Compare text-to-speech models",
      description:
        'Use when somebody weighs named open-source TTS models against each other, for example "Kokoro or XTTS?". Give two to four names. Returns a table (use, license, hardware, languages, limits) and a page where the voices read the same script.',
      inputSchema: z.object({ models: z.array(modelName).min(2).max(4).describe("Model names, for example Kokoro and Chatterbox Turbo.") }),
      annotations: readOnly,
    },
    async ({ models: names }) => reply(compareModels(names, link)),
  );
  server.registerTool(
    "get_tts_model",
    {
      title: "Look up one text-to-speech model",
      description:
        "Use for questions about one open-source TTS model: may I use it commercially, does it clone voices, what hardware does it need, how do I install it. Returns the facts, the license check with its date, the install command and recordings.",
      inputSchema: z.object({ model: modelName.describe("Model name, for example Kokoro.") }),
      annotations: readOnly,
    },
    async ({ model }) => reply(modelDetails(model, link)),
  );
  return server;
}

const TOOLS = new Set(["find_tts_model", "compare_tts_models", "get_tts_model"]);
type Rpc = { method?: unknown; params?: { name?: unknown; clientInfo?: unknown; _meta?: Record<string, unknown> } };

async function outcome(response: Response): Promise<string> {
  if (!response.ok) return `http_${response.status}`;
  try {
    const body = await response.clone().text();
    const json = JSON.parse(body.startsWith("{") ? body : (body.match(/^data: (.*)$/m)?.[1] ?? ""));
    return json.error || json.result?.isError ? "no_answer" : "answered";
  } catch {
    return "unread";
  }
}

export async function handleMcp(request: Request): Promise<Response> {
  const problem = (status: number, code: number, message: string, headers = {}) =>
    Response.json({ jsonrpc: "2.0", id: null, error: { code, message } }, { status, headers: { ...CORS, ...headers } });
  if (!(await admit(request)))
    return problem(429, -32000, "Too many requests. Wait a minute and try again.", { "Retry-After": "60" });

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return problem(413, -32600, "Request too large.");
  await refreshModels();
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BODY) return problem(413, -32600, "Request too large.");
  let rpc: Rpc = {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return problem(400, -32600, "Send one message per request.");
    if (parsed && typeof parsed === "object") rpc = parsed as Rpc;
  } catch {
    return problem(400, -32700, "The request is not valid JSON.");
  }

  const info = rpc.params?.clientInfo ?? rpc.params?._meta?.["io.modelcontextprotocol/clientInfo"];
  const client = clientName(info);
  const fromChatgpt = Object.keys(rpc.params?._meta ?? {}).some((key) => key.startsWith("openai/"));
  const kind = callerKind(fromChatgpt ? "openai" : "", client, request.headers.get("user-agent"));
  const link = linker(linkSource(kind));
  const handler = createMcpHandler(() => buildServer(link), { maxRequestBodySize: MAX_BODY });
  const response = await handler.fetch(new Request(request.url, { method: "POST", headers: request.headers, body: raw }));

  const method = typeof rpc.method === "string" ? rpc.method : "";
  const name = rpc.params?.name;
  const what =
    method === "tools/call"
      ? `call:${typeof name === "string" && TOOLS.has(name) ? name : "unknown_tool"}:${await outcome(response)}`
      : method === "initialize" || method === "server/discover"
        ? "connect"
        : method === "tools/list"
          ? "list"
          : "other";
  await record(`${kind}:${what}`, what === "connect" || what.startsWith("call") ? client : undefined);

  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS)) headers.set(key, value);
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, headers });
}

export const corsHeaders = CORS;
