import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import { useDocumentBlob } from "@/hooks/useDocumentBlob";
import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";
import ViewerSkeleton from "./ViewerSkeleton";
import UnsupportedViewer from "./UnsupportedViewer";

export default function DocxViewer({
  documentId,
  blobUrl,
  fileName,
}: {
  documentId: number;
  blobUrl: string;
  fileName: string;
}) {
  const { data, isLoading, isError } = useDocumentBlob(documentId);
  const isGuest = Boolean(useGuestWorkspace());
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!data || !container) return;
    const target = isGuest ? document.createElement("div") : container;
    let cancelled = false;
    setRenderError(false);

    renderAsync(data, target, undefined, {
      className: "docx-viewer",
      ignoreWidth: true,
      ignoreHeight: true,
      renderAltChunks: !isGuest,
      useBase64URL: isGuest,
    })
      .then(() => {
        if (!isGuest || cancelled) return;
        // Keep external document links inert within the guest workspace.
        target.querySelectorAll("a[href]").forEach((link) => {
          link.removeAttribute("href");
        });
        container.replaceChildren(...target.childNodes);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setRenderError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [data, isGuest]);

  if (isLoading) return <ViewerSkeleton />;
  if (isError || !data)
    return <UnsupportedViewer fileName={fileName} blobUrl={blobUrl} />;

  return (
    <div className="flex-1 overflow-auto bg-surface-container-lowest px-6 py-6">
      {renderError ? (
        <UnsupportedViewer fileName={fileName} blobUrl={blobUrl} />
      ) : (
        <div
          ref={containerRef}
          className="mx-auto max-w-3xl bg-white p-8 text-black shadow-lg"
        />
      )}
    </div>
  );
}
