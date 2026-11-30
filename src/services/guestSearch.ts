import type { FileType, MeetingDetailDto, SearchResult } from "@/lib/types";
import type { SearchParams } from "@/services/search";

export function searchGuestRecords(
  meetings: MeetingDetailDto[],
  contentByDocument: ReadonlyMap<number, string>,
  { query, filters, page, pageSize = 8, sortBy }: SearchParams
) {
  const term = query.trim().toLowerCase();
  const results: { result: SearchResult; score: number }[] = [];

  function addResult(result: SearchResult, content: string) {
    const titleMatch =
      filters.searchIn.titles && result.title.toLowerCase().includes(term);
    const matchIndex = filters.searchIn.content
      ? content.toLowerCase().indexOf(term)
      : -1;
    if (term && !titleMatch && matchIndex < 0) return;

    const start = term ? Math.max(0, matchIndex - 60) : 0;
    const end = Math.max(start + 240, matchIndex + term.length);

    results.push({
      result: {
        ...result,
        snippet:
          (start ? "…" : "") +
          content.slice(start, end).trim() +
          (content.length > end ? "…" : ""),
      },
      score: Number(titleMatch) * 2 + Number(matchIndex >= 0),
    });
  }

  for (const meeting of meetings) {
    const date = meeting.meetingDate.split("T")[0];
    if (filters.dateFrom && date < filters.dateFrom) continue;
    if (filters.dateTo && date > filters.dateTo) continue;
    if (
      filters.activeTags.length &&
      !filters.activeTags.some((tag) => meeting.tags.includes(tag))
    ) {
      continue;
    }

    const shared = {
      date,
      tags: meeting.tags,
      meetingId: String(meeting.id),
      snippet: "",
    };

    if (filters.searchIn.meetings) {
      addResult(
        {
          ...shared,
          id: String(meeting.id),
          type: "meeting",
          title: meeting.title,
          source: meeting.location ?? "Meeting",
        },
        meeting.description ?? ""
      );
    }

    if (filters.searchIn.documents) {
      for (const doc of meeting.documents) {
        addResult(
          {
            ...shared,
            id: String(doc.id),
            type: "document",
            title: doc.fileName,
            source: meeting.title,
            fileType: doc.fileType as FileType,
          },
          [doc.description, contentByDocument.get(doc.id)]
            .filter(Boolean)
            .join(" ")
        );
      }
    }
  }

  results.sort((a, b) => {
    const byDate = b.result.date.localeCompare(a.result.date);
    if (sortBy === "date_asc") return -byDate;
    if (sortBy === "date_desc") return byDate;
    return b.score - a.score || byDate;
  });

  const start = (page - 1) * pageSize;
  return {
    results: results.slice(start, start + pageSize).map(({ result }) => result),
    total: results.length,
  };
}
