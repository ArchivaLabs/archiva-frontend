import type { FileType } from "@/lib/types";

export const DOCUMENT_MIME_TYPES: Record<FileType, string> = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  TXT: "text/plain",
};

export const DOCUMENT_EXTENSIONS = Object.keys(DOCUMENT_MIME_TYPES).map(
  (type) => `.${type.toLowerCase()}`
);
export const MAX_DOCUMENT_SIZE_MB = 10;

export function getDocumentFileType(name: string): FileType | undefined {
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  if (!DOCUMENT_EXTENSIONS.includes(extension)) return;
  return extension.slice(1).toUpperCase() as FileType;
}

export function validateDocumentUpload(file: File): string | null {
  if (!getDocumentFileType(file.name)) {
    return `Only ${DOCUMENT_EXTENSIONS.join(", ")} files are allowed.`;
  }
  if (file.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
    return `File size must not exceed ${MAX_DOCUMENT_SIZE_MB} MB.`;
  }
  if (file.size === 0) return "File cannot be empty.";
  return null;
}
