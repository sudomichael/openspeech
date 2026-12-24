import { corsHeaders, handleMcp } from "@/lib/mcp/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

export const POST = handleMcp;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

/** A person who opens the address gets the directory; MCP clients only POST. */
export function GET(request: Request) {
  if (request.headers.get("accept")?.includes("text/html"))
    return Response.redirect(new URL("/directory", request.url), 302);
  return new Response(null, { status: 405, headers: { ...corsHeaders, Allow: "POST, OPTIONS" } });
}
export const DELETE = () => new Response(null, { status: 405, headers: { ...corsHeaders, Allow: "POST, OPTIONS" } });
