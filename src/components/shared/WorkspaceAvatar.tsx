import { useGuestWorkspace } from "@/lib/guestWorkspaceContext";
import { getAvatarUrl } from "@/lib/avatar";
import { cn } from "@/lib/utils";

export default function WorkspaceAvatar({
  avatarUrl,
  name,
  className,
}: {
  avatarUrl: string | null;
  name: string | null;
  className: string;
}) {
  const guest = useGuestWorkspace();

  if (guest) {
    const initials = name
      ?.split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("");
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-primary/10 text-[10px] font-semibold text-primary",
          className
        )}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={getAvatarUrl(avatarUrl, name)}
      alt={name ?? "User"}
      className={className}
    />
  );
}
