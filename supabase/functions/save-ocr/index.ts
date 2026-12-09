import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://buivanthanh227-png.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
const MAX_TEXT_CHARS = 1_000_000;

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
function parseCode(value: unknown) {
  const code = String(value ?? "").trim();
  if (!/^\d{3,}$/.test(code)) return null;
  const id = Number(code);
  if (!Number.isSafeInteger(id) || id < 1 || String(id).padStart(3, "0") !== code) return null;
  return { code, id };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);
  try {
    const supabase = adminClient();
    const user = await requireUser(req, supabase);
    if (!user) return json(req, { error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." }, 401);
    const body = await req.json();
    const parsed = parseCode(body?.document_code);
    if (!parsed) return json(req, { error: "Mã tài liệu không hợp lệ." }, 400);
    const extractedText = String(body?.extracted_text || "").trim();
    if (!extractedText) return json(req, { error: "Kết quả nhận diện đang trống." }, 400);
    if (extractedText.length > MAX_TEXT_CHARS) return json(req, { error: "Văn bản vượt giới hạn lưu trữ." }, 413);

    const { data: existing, error: lookupError } = await supabase.from("documents")
      .select("id,document_code")
      .eq("owner_id", user.id)
      .eq("id", parsed.id)
      .contains("tags", ["menu18"])
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!existing || existing.document_code !== parsed.code) {
      return json(req, { error: "Không tìm thấy đúng tài liệu thuộc tài khoản này." }, 404);
    }

    const { data, error } = await supabase.from("documents")
      .update({ extracted_text: extractedText })
      .eq("owner_id", user.id)
      .eq("id", parsed.id)
      .select("id,document_code,original_name,extension,mime_type,byte_size,project_name,importance,tags,sha256,created_at")
      .single();
    if (error) throw error;
    return json(req, { saved: true, document: data });
  } catch (error) {
    console.error("save-ocr error", error);
    return json(req, { error: error instanceof Error ? error.message : "Lỗi máy chủ." }, 500);
  }
});
