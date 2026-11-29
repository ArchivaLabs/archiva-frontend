import { lazy, Suspense } from "react";
import type { DocumentDto } from "@/lib/types";
import TextViewer from "./viewers/TextViewer";
import UnsupportedViewer from "./viewers/UnsupportedViewer";
import ViewerSkeleton from "./viewers/ViewerSkeleton";

const PdfViewer = lazy(() => import("./viewers/PdfViewer"));
const DocxViewer = lazy(() => import("./viewers/DocxViewer"));
const XlsxViewer = lazy(() => import("./viewers/XlsxViewer"));

export default function DocumentViewer({ doc }: { doc: DocumentDto }) {
  const fileType = doc.fileType.toUpperCase();

  switch (fileType) {
    case "PDF":
      return (
        <Suspense fallback={<ViewerSkeleton />}>
          <PdfViewer
            documentId={doc.id}
            blobUrl={doc.blobUrl}
            fileName={doc.fileName}
          />
        </Suspense>
      );
    case "DOCX":
      return (
        <Suspense fallback={<ViewerSkeleton />}>
          <DocxViewer
            documentId={doc.id}
            blobUrl={doc.blobUrl}
            fileName={doc.fileName}
          />
        </Suspense>
      );
    case "XLSX":
      return (
        <Suspense fallback={<ViewerSkeleton />}>
          <XlsxViewer
            documentId={doc.id}
            blobUrl={doc.blobUrl}
            fileName={doc.fileName}
          />
        </Suspense>
      );
    case "TXT":
      return (
        <TextViewer
          documentId={doc.id}
          blobUrl={doc.blobUrl}
          fileName={doc.fileName}
        />
      );
    default:
      return (
        <UnsupportedViewer
          fileName={doc.fileName}
          blobUrl={doc.blobUrl}
          message={`Files of type ${doc.fileType} can't be previewed in the browser.`}
        />
      );
  }
}
