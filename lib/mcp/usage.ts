import { getRedis } from "@/lib/redis";
import { rateLimit, visitorKey } from "@/lib/request-guards";

/**
 * Counts use of the MCP server by day: which tool, which kind of caller and
 * whether it got an answer. Client names and versions only; never addresses,
 * questions or answers.
 */
const KEEP_SECONDS = 120 * 86400;
const MAX_CLIENT_NAMES = 400;
const PER_MINUTE = 60;

const ASSISTANTS: [RegExp, string][] = [
  [/claude|anthropic/i, "claude"],
  [/openai|chatgpt|codex/i, "chatgpt"],
  [/cursor/i, "cursor"],
  [/vscode|visual studio|copilot/i, "vscode"],
  [/windsurf|gemini|goose|\bzed\b|perplexity|mistral|raycast|lobehub/i, "other_assistant"],
];
// Directory monitors make up nearly all traffic of a listed server.
const PROBE = /bot\b|bot\/|prob(e|er)|crawl|monitor|index|liveness|health|check|scan|census|audit|registry|research|inspector|\+https?:/i;

/** claude, chatgpt, cursor, vscode, other_assistant, probe or unnamed. */
export function callerKind(...names: (string | null | undefined)[]): string {
  const all = names.filter(Boolean).join(" ");
  if (PROBE.test(all)) return "probe";
  return ASSISTANTS.find(([pattern]) => pattern.test(all))?.[1] ?? "unnamed";
}

/** utm_source for links: the assistant's name, or "ai_agent". */
export const linkSource = (kind: string) =>
  ["claude", "chatgpt", "cursor", "vscode"].includes(kind) ? kind : "ai_agent";

/** "Claude/1.2.3" from a handshake: plain characters, short, no addresses. */
export function clientName(info: unknown): string | undefined {
  const { name, version } = (info ?? {}) as { name?: unknown; version?: unknown };
  if (typeof name !== "string" || name.includes("@")) return undefined;
  const clean = (v: unknown, max: number) =>
    typeof v === "string" && !v.includes("@") ? v.replace(/[^\w .\-/]/g, "").trim().slice(0, max) : "";
  const label = clean(name, 48);
  return label ? `${label}/${clean(version, 16) || "?"}` : undefined;
}

export async function record(field: string, client?: string): Promise<void> {
  try {
    const redis = getRedis();
    if (!redis) return;
    const day = new Date().toISOString().slice(0, 10);
    const uses = `mcp:use:${day}`;
    const names = `mcp:clients:${day}`;
    const known = client ? (await redis.hexists(names, client)) || (await redis.hlen(names)) < MAX_CLIENT_NAMES : false;
    const batch = redis.pipeline();
    batch.hincrby(uses, field, 1);
    batch.expire(uses, KEEP_SECONDS);
    if (client && known) {
      batch.hincrby(names, client, 1);
      batch.expire(names, KEEP_SECONDS);
    }
    await batch.exec();
  } catch {
    // Counting must never fail an answer.
    console.error("MCP usage was not counted.");
  }
}

const local = new Map<string, { n: number; until: number }>();
/** 60 requests a minute per visitor; counted in this instance if Redis is away. */
export async function admit(request: Request): Promise<boolean> {
  const key = `mcp:rate:${visitorKey(request)}`;
  try {
    return await rateLimit(key, PER_MINUTE, 60);
  } catch {
    const now = Date.now();
    if (local.size > 5000) local.clear();
    const seen = local.get(key);
    if (!seen || seen.until < now) {
      local.set(key, { n: 1, until: now + 60000 });
      return true;
    }
    seen.n += 1;
    return seen.n <= PER_MINUTE;
  }
}
