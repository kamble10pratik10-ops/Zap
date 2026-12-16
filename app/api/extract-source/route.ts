import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const MAX_SOURCE_BYTES = 4 * 1024 * 1024;
const ALLOWED_AUDIO = new Set([
  "audio/wav", "audio/x-wav", "audio/mpeg", "audio/mp3", "audio/mp4",
  "audio/aac", "audio/ogg", "audio/webm", "audio/flac",
]);

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ success: false, error: "Upload could not be read." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ success: false, error: "Choose a PDF or voice note." }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ success: false, error: "That file is empty." }, { status: 400 });
  if (file.size > MAX_SOURCE_BYTES) return NextResponse.json({ success: false, error: "PDF and audio files must be 4 MB or smaller." }, { status: 413 });

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const extension = file.name.toLowerCase().split(".").pop();
  const mimeByExtension: Record<string, string> = { wav: "audio/wav", mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", webm: "audio/webm", flac: "audio/flac" };
  const mimeType = isPdf ? "application/pdf" : file.type || mimeByExtension[extension || ""] || "";
  if (!isPdf && !ALLOWED_AUDIO.has(mimeType)) return NextResponse.json({ success: false, error: "Use a PDF or supported audio file (WAV, MP3, M4A, AAC, OGG, FLAC, or WebM)." }, { status: 415 });

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) return NextResponse.json({ success: false, error: "Source extraction needs the server AI key. Add GEMINI_API_KEY and try again." }, { status: 503 });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const client = new GoogleGenAI({ apiKey });
    const response = await client.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: [{ role: "user", parts: [
        { text: isPdf
          ? "Extract the readable client request text from this PDF. Preserve wording, spelling, numbers, dates, and order as closely as possible. Do not summarize, interpret, or add content. Mark page boundaries with [Page N]. Return only extracted text."
          : "Transcribe this client voice note verbatim in its original language and script. Preserve wording, names, numbers, and dates. Do not summarize or translate. Use [unclear] only where speech cannot be understood. Return only the transcript." },
        { inlineData: { data: buffer.toString("base64"), mimeType } },
      ] }],
      config: { temperature: 0 },
    });
    const text = response.text?.trim();
    if (!text) return NextResponse.json({ success: false, error: "No readable text was found in that file." }, { status: 422 });
    return NextResponse.json({ success: true, text });
  } catch {
    return NextResponse.json({ success: false, error: "Could not extract that source. Check the file and AI service, then retry." }, { status: 502 });
  }
}
