import getStarted from "@/content/help/get-started.md?raw";
import navigateArchiva from "@/content/help/navigate-archiva.md?raw";
import createMeeting from "@/content/help/create-meeting.md?raw";
import manageMeeting from "@/content/help/manage-meeting.md?raw";
import workWithDocuments from "@/content/help/work-with-documents.md?raw";
import searchArchive from "@/content/help/search-archive.md?raw";
import documentAnalysis from "@/content/help/document-analysis.md?raw";
import troubleshooting from "@/content/help/troubleshooting.md?raw";

export const HELP_SECTIONS = [
  "Start here",
  "Meetings",
  "Documents",
  "Find records",
  "Support",
] as const;

export type HelpSection = (typeof HELP_SECTIONS)[number];

export interface HelpArticle {
  slug: string;
  title: string;
  summary: string;
  section: HelpSection;
  minutes: number;
  verified: string;
  body: string;
}

export const helpArticles: HelpArticle[] = [
  {
    slug: "get-started",
    title: "Sign in and set up your workspace",
    summary:
      "Use Microsoft sign-in and complete first-time organisation setup.",
    section: "Start here",
    minutes: 3,
    verified: "2026-10-10",
    body: getStarted,
  },
  {
    slug: "navigate-archiva",
    title: "Find your way around Archiva",
    summary: "Understand the dashboard, navigation, and mobile menu.",
    section: "Start here",
    minutes: 3,
    verified: "2026-10-10",
    body: navigateArchiva,
  },
  {
    slug: "create-meeting",
    title: "Create a meeting",
    summary: "Record a meeting with a date, time, details, and tags.",
    section: "Meetings",
    minutes: 4,
    verified: "2026-10-10",
    body: createMeeting,
  },
  {
    slug: "manage-meeting",
    title: "View and manage meetings",
    summary:
      "Open a meeting, edit its details, and understand deletion access.",
    section: "Meetings",
    minutes: 4,
    verified: "2026-10-10",
    body: manageMeeting,
  },
  {
    slug: "work-with-documents",
    title: "Upload, preview, and download documents",
    summary: "Keep minutes and supporting files with the right meeting.",
    section: "Documents",
    minutes: 5,
    verified: "2026-10-10",
    body: workWithDocuments,
  },
  {
    slug: "document-analysis",
    title: "Understand document summaries",
    summary: "Read analysis status and know when an Admin can retry it.",
    section: "Documents",
    minutes: 3,
    verified: "2026-10-10",
    body: documentAnalysis,
  },
  {
    slug: "search-archive",
    title: "Search the archive",
    summary: "Find meetings and documents with text, dates, tags, and sorting.",
    section: "Find records",
    minutes: 4,
    verified: "2026-10-10",
    body: searchArchive,
  },
  {
    slug: "troubleshooting",
    title: "Solve common problems",
    summary: "Help for sign-in, uploads, missing records, and analysis delays.",
    section: "Support",
    minutes: 4,
    verified: "2026-10-10",
    body: troubleshooting,
  },
];

export function getHelpArticle(slug: string | undefined) {
  return helpArticles.find((article) => article.slug === slug);
}
