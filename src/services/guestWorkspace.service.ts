import seed from "@/data/guest/workspace.json";
import senateMinutes from "@/data/guest/senate-minutes.pdf?url&inline";
import libraryHours from "@/data/guest/library-hours.docx?url&inline";
import archiveActions from "@/data/guest/archive-actions.txt?url&inline";
import {
  DOCUMENT_MIME_TYPES,
  getDocumentFileType,
  validateDocumentUpload,
} from "@/lib/documentUpload";
import { localDate } from "@/lib/meetingValidation";
import type {
  CreateMeetingPayload,
  DocumentDetailDto,
  DocumentDto,
  MeetingDetailDto,
  UpdateMeetingPayload,
  UploadDocumentPayload,
} from "@/lib/types";
import type { GetMeetingsParams } from "@/services/meetings.service";
import type { SearchParams } from "@/services/search";
import { searchGuestRecords } from "@/services/guestSearch";

export const GUEST_DISPLAY_NAME = "Guest";
export const GUEST_ORGANIZATION_NAME = seed.organizationName;
export const GUEST_ANALYSIS_MESSAGE =
  "Automated analysis is unavailable for uploads in the guest workspace.";

const sampleAssets = {
  PDF: senateMinutes,
  DOCX: libraryHours,
  TXT: archiveActions,
};

function sampleBytes(dataUrl: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(dataUrl.split(",")[1]), (char) =>
    char.charCodeAt(0)
  );
}

export function createGuestWorkspaceService() {
  const meetings = new Map<number, MeetingDetailDto>();
  const documents = new Map<number, { meetingId: number; doc: DocumentDto }>();
  const uploadedFiles = new Map<number, Blob>();
  const contentByDocument = new Map<number, string>();
  const searchListeners = new Set<() => void>();
  let searchRevision = 0;
  let active = true;

  function notifySearchChanged() {
    searchRevision += 1;
    searchListeners.forEach((listener) => listener());
  }

  for (const entry of seed.meetings) {
    const date = new Date();
    date.setDate(date.getDate() + entry.dateOffset);
    const meetingDate = localDate(date);
    const created = date.toISOString();
    const meeting: MeetingDetailDto = {
      id: entry.id,
      title: entry.title,
      description: entry.description,
      meetingDate,
      meetingTime: entry.meetingTime,
      location: entry.location,
      tags: [...entry.tags],
      createdBy: entry.createdBy,
      createdByAvatar: null,
      createdById: null,
      created,
      canDelete: true,
      documents: entry.documents.map((sample) => {
        const blobUrl =
          sampleAssets[sample.fileType as keyof typeof sampleAssets];
        const doc: DocumentDto = {
          id: sample.id,
          fileName: sample.fileName,
          fileType: sample.fileType,
          fileSizeInBytes: sampleBytes(blobUrl).byteLength,
          blobUrl,
          description: sample.description,
          uploadedBy: entry.createdBy,
          created,
          analysisStatus: "Completed",
          summary: sample.summary,
          analysisCompletedAt: created,
        };
        documents.set(doc.id, { meetingId: entry.id, doc });
        contentByDocument.set(doc.id, sample.excerpt);
        return doc;
      }),
    };
    meetings.set(meeting.id, meeting);
  }

  let nextMeetingId = Math.max(0, ...meetings.keys()) + 1;
  let nextDocumentId = Math.max(0, ...documents.keys()) + 1;

  function assertActive() {
    if (!active) throw new Error("The guest workspace is closed.");
  }

  function getMeeting(id: number) {
    assertActive();
    const meeting = meetings.get(id);
    if (!meeting) throw new Error("Meeting unavailable.");
    return meeting;
  }

  function getDocumentRecord(id: number) {
    assertActive();
    const record = documents.get(id);
    if (!record) throw new Error("Document unavailable.");
    return record;
  }

  function removeDocument(doc: DocumentDto) {
    if (uploadedFiles.delete(doc.id)) URL.revokeObjectURL(doc.blobUrl);
    contentByDocument.delete(doc.id);
    documents.delete(doc.id);
  }

  return {
    isActive: () => active,
    getSearchRevision: () => searchRevision,
    subscribeSearchChanges(listener: () => void) {
      searchListeners.add(listener);
      return () => searchListeners.delete(listener);
    },
    activate() {
      active = true;
    },
    deactivate() {
      active = false;
    },
    dispose() {
      for (const id of uploadedFiles.keys()) {
        const record = documents.get(id);
        if (record) removeDocument(record.doc);
      }
      meetings.clear();
      documents.clear();
      contentByDocument.clear();
    },
    meetings: {
      async getMeetings({ page = 1, pageSize = 10 }: GetMeetingsParams = {}) {
        assertActive();
        const list = [...meetings.values()]
          .sort((a, b) => b.created.localeCompare(a.created) || b.id - a.id)
          .map(({ documents, ...meeting }) => ({
            ...meeting,
            documentCount: documents.length,
          }));
        const totalPages = Math.ceil(list.length / pageSize);
        const start = (page - 1) * pageSize;
        return {
          meetings: list.slice(start, start + pageSize),
          totalCount: list.length,
          page,
          pageSize,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        };
      },
      async getMeetingById(id: number) {
        return getMeeting(id);
      },
      async createMeeting({
        title,
        description,
        meetingDate,
        meetingTime,
        location,
        tags,
      }: CreateMeetingPayload) {
        assertActive();
        const id = nextMeetingId++;
        meetings.set(id, {
          id,
          title,
          description,
          meetingDate,
          meetingTime,
          location,
          tags: [...tags],
          documents: [],
          createdBy: GUEST_DISPLAY_NAME,
          createdById: null,
          createdByAvatar: null,
          created: new Date().toISOString(),
          canDelete: true,
        });
        notifySearchChanged();
        return {
          id,
          title,
          description,
          meetingDate,
          meetingTime,
          organizationId: 0,
          tags,
        };
      },
      async updateMeeting(id: number, payload: UpdateMeetingPayload) {
        const updated = {
          ...getMeeting(id),
          ...payload,
          tags: [...payload.tags],
        };
        meetings.set(id, updated);
        notifySearchChanged();
        return updated;
      },
      async deleteMeeting(id: number) {
        assertActive();
        const meeting = meetings.get(id);
        if (!meeting) return;
        meeting.documents.forEach(removeDocument);
        meetings.delete(id);
        notifySearchChanged();
      },
    },
    documents: {
      async getDocument(
        id: number,
        signal?: AbortSignal
      ): Promise<DocumentDetailDto> {
        signal?.throwIfAborted();
        const { meetingId, doc } = getDocumentRecord(id);
        const meeting = getMeeting(meetingId);
        return {
          ...doc,
          meetingId,
          meetingTitle: meeting.title,
          meetingDate: meeting.meetingDate,
          tags: meeting.tags,
          analysisStatus: doc.analysisStatus ?? "UnavailableInGuest",
          analysisErrorCode: null,
          summary: doc.summary ?? null,
          billableUnitCount: 0,
          summaryInputCharacters: 0,
          analysisCompletedAt: doc.analysisCompletedAt ?? null,
        };
      },
      async downloadContent(
        id: number,
        signal: AbortSignal
      ): Promise<ArrayBuffer> {
        signal.throwIfAborted();
        const { doc } = getDocumentRecord(id);
        const uploaded = uploadedFiles.get(id);
        const data = uploaded
          ? await uploaded.arrayBuffer()
          : sampleBytes(doc.blobUrl).buffer;
        signal.throwIfAborted();
        assertActive();
        return data;
      },
      async uploadDocument({
        meetingId,
        file,
        description,
      }: UploadDocumentPayload) {
        const error = validateDocumentUpload(file);
        const fileType = getDocumentFileType(file.name);
        if (error || !fileType)
          throw new Error(error ?? "Unsupported file type.");

        const content = fileType === "TXT" ? await file.text() : "";
        // Resolve the meeting after reading the file in case it was edited,
        // deleted, or reset while the read was pending.
        const meeting = getMeeting(meetingId);
        const blob = new Blob([file], { type: DOCUMENT_MIME_TYPES[fileType] });
        const doc: DocumentDto = {
          id: nextDocumentId++,
          fileName: file.name,
          fileType,
          fileSizeInBytes: file.size,
          blobUrl: URL.createObjectURL(blob),
          description: description?.trim() || null,
          uploadedBy: GUEST_DISPLAY_NAME,
          created: new Date().toISOString(),
          analysisStatus: "UnavailableInGuest",
        };
        uploadedFiles.set(doc.id, blob);
        documents.set(doc.id, { meetingId, doc });
        contentByDocument.set(doc.id, content);
        meetings.set(meetingId, {
          ...meeting,
          documents: [...meeting.documents, doc],
        });
        notifySearchChanged();
        return doc;
      },
      async retryAnalysis(): Promise<void> {
        throw new Error(GUEST_ANALYSIS_MESSAGE);
      },
    },
    dashboard: {
      async getStats() {
        assertActive();
        const since = new Date();
        since.setDate(since.getDate() - 7);
        return {
          meetingCount: meetings.size,
          documentCount: documents.size,
          meetingsAddedThisWeek: [...meetings.values()].filter(
            (meeting) => new Date(meeting.created) >= since
          ).length,
        };
      },
    },
    search: {
      async searchRecords(params: SearchParams) {
        assertActive();
        return searchGuestRecords(
          [...meetings.values()],
          contentByDocument,
          params
        );
      },
      async getFilterOptions() {
        assertActive();
        const tags = new Set(
          [...meetings.values()].flatMap((meeting) => meeting.tags)
        );
        return { tags: [...tags].sort((a, b) => a.localeCompare(b)) };
      },
    },
  };
}
