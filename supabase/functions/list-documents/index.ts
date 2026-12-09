import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://buivanthanh227-png.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
function cors(req: Request) {
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": allowedOrigins.has(origin) ? origin : "https://buivanthanh227-png.github.io",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
function json(req: Request, data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
function adminClient() {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!raw) throw new Error("Thiếu SUPABASE_SECRET_KEYS.");
  const keys = JSON.parse(raw);
  if (!keys.default) throw new Error("Không tìm thấy khóa máy chủ.");
  return createClient(Deno.env.get("SUPABASE_URL")!, keys.default, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
async function requireUser(req: Request, supabase: ReturnType<typeof adminClient>) {
  const match = (req.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const { data, error } = await supabase.auth.getUser(match[1]);
  return error || !data.user ? null : data.user;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);
  try {
    const supabase = adminClient();
    const user = await requireUser(req, supabase);
    if (!user) return json(req, { error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." }, 401);
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(100, Math.max(1, Number(body?.limit) || 100));
    const { data, error, count } = await supabase.from("documents")
      .select("id,document_code,original_name,extension,mime_type,byte_size,project_name,importance,tags,sha256,extracted_text,created_at", { count: "exact" })
      .eq("owner_id", user.id)
      .contains("tags", ["menu18"])
      .order("id", { ascending: false })
      .limit(limit);
    if (error) throw error;
    const documents = (data || []).map((doc: any) => ({
      id: doc.id,
      document_code: doc.document_code,
      original_name: doc.original_name,
      extension: doc.extension,
      mime_type: doc.mime_type,
      byte_size: doc.byte_size,
      project_name: doc.project_name,
      importance: doc.importance,
      tags: doc.tags,
      sha256: doc.sha256,
      has_extracted_text: Boolean(doc.extracted_text && String(doc.extracted_text).trim()),
      created_at: doc.created_at,
    }));
    return json(req, { documents, count: count || 0, limit });
  } catch (error) {
    console.error("list-documents error", error);
    return json(req, { error: error instanceof Error ? error.message : "Lỗi máy chủ." }, 500);
  }
});
