import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as pdfjs from "npm:pdfjs-dist@4.10.38/legacy/build/pdf.mjs";
import mammoth from "npm:mammoth@1.9.0";
import * as XLSX from "npm:xlsx@0.18.5";

const allowedOrigins = new Set([
  "https://buivanthanh227-png.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_EXTRACTED_CHARS = 1_000_000;
const MAX_PDF_PAGES = 200;
const MAX_RANGE_ITEMS = 25;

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
function safeName(value: string) {
  return value.normalize("NFC").replace(/[\\/\u0000-\u001f\u007f-\u009f]/g, "_").slice(0, 255);
}
function extension(name: string) {
  return name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
}
function parseCode(value: unknown): { code: string; id: number } | null {
  const code = String(value ?? "").trim();
  if (!/^\d{3,}$/.test(code)) return null;
  const id = Number(code);
  if (!Number.isSafeInteger(id) || id < 1 || String(id).padStart(3, "0") !== code) return null;
  return { code, id };
}
async function sha256(bytes: Uint8Array) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function extractText(name: string, bytes: Uint8Array): Promise<string | null> {
  const ext = extension(name);
  let result: string | null = null;
  if (["txt", "md", "csv", "json", "xml"].includes(ext)) {
    result = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } else if (ext === "pdf") {
    const doc = await pdfjs.getDocument({ data: bytes, maxImageSize: 0 }).promise;
    if (doc.numPages > MAX_PDF_PAGES) throw new Error(`PDF vượt giới hạn ${MAX_PDF_PAGES} trang để trích xuất.`);
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item: any) => "str" in item ? item.str : "").join(" "));
      if (pages.join("\n").length > MAX_EXTRACTED_CHARS) break;
    }
    result = pages.join("\n\n");
  } else if (ext === "docx") {
    const extracted = await mammoth.extractRawText({
      arrayBuffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    });
    result = extracted.value;
  } else if (["xlsx", "xls", "ods"].includes(ext)) {
    const workbook = XLSX.read(bytes, { type: "array", sheetRows: 5000 });
    result = workbook.SheetNames.slice(0, 50).map(sheetName => {
      return "# " + sheetName + "\n" + XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
    }).join("\n\n");
  }
  if (result === null) return null;
  return result.slice(0, MAX_EXTRACTED_CHARS);
}
function adminClient() {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!raw) throw new Error("Thiếu SUPABASE_SECRET_KEYS trong môi trường Edge Function.");
  const keys = JSON.parse(raw);
  const secret = keys.default;
  if (!secret) throw new Error("Không tìm thấy khóa máy chủ mặc định.");
  return createClient(Deno.env.get("SUPABASE_URL")!, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
async function requireUser(req: Request, supabase: ReturnType<typeof adminClient>) {
  const authorization = req.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const { data, error } = await supabase.auth.getUser(match[1]);
  return error || !data.user ? null : data.user;
}
async function signedFileUrl(supabase: ReturnType<typeof adminClient>, path: string, download = false) {
  const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 60, { download });
  if (error) throw error;
  return data.signedUrl;
}
function publicDocument(doc: any) {
  return {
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
    created_at: doc.created_at,
  };
}
async function readOne(supabase: ReturnType<typeof adminClient>, userId: string, id: number) {
  const { data: doc, error } = await supabase.from("documents").select("*")
    .eq("owner_id", userId).eq("id", id).contains("tags", ["menu18"]).maybeSingle();
  if (error) throw error;
  if (!doc) return null;
  let text = doc.extracted_text as string | null;
  if (text === null) {
    const { data: blob, error: downloadError } = await supabase.storage.from("documents").download(doc.storage_path);
    if (downloadError) throw downloadError;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    text = await extractText(doc.original_name, bytes);
    if (text !== null) {
      const { error: updateError } = await supabase.from("documents").update({ extracted_text: text })
        .eq("owner_id", userId).eq("id", id);
      if (updateError) throw updateError;
    }
  }
  const fileUrl = await signedFileUrl(supabase, doc.storage_path, false);
  const downloadUrl = await signedFileUrl(supabase, doc.storage_path, true);
  return {
    document: publicDocument(doc),
    readable: Boolean(text && text.trim()),
    extracted_text: text,
    file_url: fileUrl,
    download_url: downloadUrl,
    message: text && text.trim()
      ? "Đã lấy đúng tài liệu và trích xuất được văn bản."
      : "Đã lấy đúng tệp gốc. Định dạng này chưa có bộ trích xuất/OCR; dùng file_url để đọc ảnh hoặc tệp gốc bằng model hỗ trợ.",
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);

  try {
    const supabase = adminClient();
    const user = await requireUser(req, supabase);
    if (!user) return json(req, { error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." }, 401);

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      if (form.get("action") !== "upload") return json(req, { error: "Action multipart không hợp lệ." }, 400);
      const file = form.get("file");
      if (!(file instanceof File)) return json(req, { error: "Thiếu tệp tải lên." }, 400);
      if (file.size <= 0 || file.size > MAX_FILE_BYTES) return json(req, { error: "Tệp phải lớn hơn 0 byte và không vượt 50 MiB." }, 413);
      const originalName = safeName(file.name);
      const ext = extension(originalName);
      const allowed = new Set(["pdf","docx","xls","xlsx","ppt","pptx","txt","csv","zip","rar","7z","md","rtf","odt","ods","odp","json","xml","jpg","jpeg","png","gif","webp","heic","heif","bmp","tif","tiff"]);
      if (!allowed.has(ext)) return json(req, { error: "Định dạng tệp chưa được hỗ trợ hoặc chưa an toàn." }, 415);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const checksum = await sha256(bytes);
      const storagePath = user.id + "/" + crypto.randomUUID() + "/" + originalName;
      const { error: uploadError } = await supabase.storage.from("documents").upload(storagePath, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      let text: string | null = null;
      try { text = await extractText(originalName, bytes); } catch (error) {
        console.warn("extraction deferred", error instanceof Error ? error.message : "unknown");
      }
      const { data, error } = await supabase.from("documents").insert({
        owner_id: user.id,
        original_name: originalName,
        extension: ext,
        mime_type: file.type || "application/octet-stream",
        byte_size: file.size,
        storage_path: storagePath,
        project_name: String(form.get("project_name") || "").slice(0, 200),
        importance: ["", "Quan trọng", "Tham khảo", "Lưu trữ"].includes(String(form.get("importance") || "")) ? String(form.get("importance") || "") : "",
        tags: [...new Set(String(form.get("tags") || "").split(",").map(x => x.trim()).filter(x => x && x !== "menu 2").concat(["menu18"]))].slice(0, 20),
        sha256: checksum,
        extracted_text: text,
      }).select("id,document_code,original_name,extension,mime_type,byte_size,project_name,importance,tags,sha256,created_at").single();
      if (error) {
        await supabase.storage.from("documents").remove([storagePath]);
        throw error;
      }
      return json(req, { document: data, text_extracted: Boolean(text && text.trim()) });
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return json(req, { error: "Body không hợp lệ." }, 400);

    if (body.action === "list") {
      const limit = Math.min(100, Math.max(1, Number(body.limit) || 100));
      const offset = Math.max(0, Number(body.offset) || 0);
      const { data, error, count } = await supabase.from("documents")
        .select("id,document_code,original_name,extension,mime_type,byte_size,project_name,importance,tags,sha256,created_at", { count: "exact" })
        .eq("owner_id", user.id).contains("tags", ["menu18"]).order("id", { ascending: true }).range(offset, offset + limit - 1);
      if (error) throw error;
      return json(req, { documents: data || [], count: count || 0, limit, offset });
    }

    if (body.action === "read") {
      const parsed = parseCode(body.document_code);
      if (!parsed) return json(req, { error: "Mã tài liệu phải chính xác, ví dụ 007 hoặc 1000." }, 400);
      const result = await readOne(supabase, user.id, parsed.id);
      if (!result || result.document.document_code !== parsed.code) {
        return json(req, { error: "Không tìm thấy đúng ID " + parsed.code + ". Không tự thay bằng tài liệu khác." }, 404);
      }
      return json(req, result);
    }

    if (body.action === "read_range") {
      const from = parseCode(body.from_code);
      const to = parseCode(body.to_code);
      if (!from || !to || to.id < from.id) return json(req, { error: "Khoảng ID không hợp lệ." }, 400);
      if (to.id - from.id + 1 > MAX_RANGE_ITEMS) return json(req, { error: `Mỗi lần chỉ đọc tối đa ${MAX_RANGE_ITEMS} ID liên tiếp.` }, 413);
      const { data, error } = await supabase.from("documents").select("id")
        .eq("owner_id", user.id).contains("tags", ["menu18"]).gte("id", from.id).lte("id", to.id).order("id", { ascending: true });
      if (error) throw error;
      const found = new Set((data || []).map((row: any) => Number(row.id)));
      const missing_codes: string[] = [];
      for (let id = from.id; id <= to.id; id++) if (!found.has(id)) missing_codes.push(String(id).padStart(3, "0"));
      const results = [];
      for (const id of [...found].sort((a, b) => a - b)) {
        const result = await readOne(supabase, user.id, id);
        if (result) results.push(result);
      }
      return json(req, { from_code: from.code, to_code: to.code, requested_count: to.id - from.id + 1, returned_count: results.length, missing_codes, documents: results });
    }

    if (body.action === "download") {
      const parsed = parseCode(body.document_code);
      if (!parsed) return json(req, { error: "Mã tài liệu không hợp lệ." }, 400);
      const { data: doc, error } = await supabase.from("documents").select("document_code,storage_path")
        .eq("owner_id", user.id).eq("id", parsed.id).contains("tags", ["menu18"]).maybeSingle();
      if (error) throw error;
      if (!doc || doc.document_code !== parsed.code) return json(req, { error: "Không tìm thấy đúng tài liệu." }, 404);
      return json(req, { document_code: parsed.code, download_url: await signedFileUrl(supabase, doc.storage_path, true), expires_in: 60 });
    }

    if (body.action === "delete") {
      const parsed = parseCode(body.document_code);
      if (!parsed) return json(req, { error: "Mã tài liệu không hợp lệ." }, 400);
      const { data: doc, error: lookupError } = await supabase.from("documents").select("id,document_code,storage_path")
        .eq("owner_id", user.id).eq("id", parsed.id).contains("tags", ["menu18"]).maybeSingle();
      if (lookupError) throw lookupError;
      if (!doc || doc.document_code !== parsed.code) return json(req, { error: "Không tìm thấy đúng tài liệu." }, 404);
      const { error: removeError } = await supabase.storage.from("documents").remove([doc.storage_path]);
      if (removeError) throw removeError;
      const { error: deleteError } = await supabase.from("documents").delete().eq("owner_id", user.id).eq("id", parsed.id);
      if (deleteError) throw deleteError;
      return json(req, { deleted: parsed.code });
    }

    return json(req, { error: "Action không được hỗ trợ." }, 400);
  } catch (error) {
    console.error("document-hub error", error);
    return json(req, { error: error instanceof Error ? error.message : "Lỗi máy chủ." }, 500);
  }
});
