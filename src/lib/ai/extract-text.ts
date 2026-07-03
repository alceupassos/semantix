import * as XLSX from "xlsx";
import { PDFParse } from "pdf-parse";

const MAX_CHARS = 15000;
const TRUNCATION_NOTICE = "\n\n[documento truncado — mostrando os primeiros 15.000 caracteres]";

function truncate(text: string): string {
  if (text.length <= MAX_CHARS) return text;
  return text.slice(0, MAX_CHARS) + TRUNCATION_NOTICE;
}

function extensionOf(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx === -1 ? "" : fileName.slice(idx + 1).toLowerCase();
}

async function extractXlsx(buffer: Buffer): Promise<string> {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const parts: string[] = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    parts.push(`--- Aba: ${sheetName} ---\n${csv}`);
  }
  return parts.join("\n\n");
}

async function extractPdf(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}

/**
 * Extracts plain text from an uploaded chat attachment, by extension.
 * Result is truncated to MAX_CHARS so it never blows up the LLM context.
 */
export async function extractText(
  buffer: Buffer,
  fileName: string,
  _mimeType?: string
): Promise<string> {
  const ext = extensionOf(fileName);

  switch (ext) {
    case "txt":
    case "md":
    case "csv":
      return truncate(buffer.toString("utf8"));
    case "xlsx":
    case "xls":
      return truncate(await extractXlsx(buffer));
    case "pdf":
      return truncate(await extractPdf(buffer));
    default:
      throw new Error("Formato não suportado");
  }
}
