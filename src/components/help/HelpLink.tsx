import { CircleHelp } from "lucide-react";
import { Link } from "react-router";

import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";

export default function HelpLink({
  slug,
  label,
}: {
  slug: string;
  label: string;
}) {
  const guest = useGuestWorkspace();
  if (guest) return null;

  return (
    <Link
      to={`/help/${slug}`}
      className="inline-flex w-fit items-center gap-1.5 rounded-md text-xs font-semibold text-primary transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <CircleHelp aria-hidden="true" className="size-4" />
      {label}
    </Link>
  );
}
