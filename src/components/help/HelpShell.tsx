import { ArrowLeft, ArrowUpRight, BookOpen, LogIn } from "lucide-react";
import { Link } from "react-router";
import { useLocation } from "react-router";
import { useEffect, useRef } from "react";
import Logo from "@/components/shared/Logo";
import { HELP_SECTIONS, helpArticles } from "@/content/help/articles";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

interface HelpShellProps {
  children: React.ReactNode;
  activeSlug?: string;
}

function TopicLinks({
  activeSlug,
  onNavigate,
}: {
  activeSlug?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="User manual topics" className="space-y-7">
      {HELP_SECTIONS.map((section) => (
        <div key={section}>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            {section}
          </p>
          <div className="space-y-0.5">
            {helpArticles
              .filter((article) => article.section === section)
              .map((article) => (
                <Link
                  key={article.slug}
                  to={`/help/${article.slug}`}
                  onClick={onNavigate}
                  aria-current={
                    activeSlug === article.slug ? "page" : undefined
                  }
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm leading-5 transition-colors",
                    activeSlug === article.slug
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-muted-foreground hover:bg-surface-container hover:text-foreground"
                  )}
                >
                  {article.title}
                </Link>
              ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export default function HelpShell({ children, activeSlug }: HelpShellProps) {
  const { pathname } = useLocation();
  const mobileTopicsRef = useRef<HTMLDetailsElement>(null);
  const userId = useAuthStore((state) => state.userId);
  const status = useAuthStore((state) => state.status);
  const destination = userId
    ? status === "new"
      ? "/onboarding"
      : "/dashboard"
    : "/login";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <Logo />
            <span className="hidden h-6 w-px bg-border sm:block" />
            <Link
              to="/help"
              className="hidden items-center gap-2 text-sm font-semibold text-foreground hover:text-primary sm:inline-flex"
            >
              <BookOpen aria-hidden="true" className="size-4" />
              User manual
            </Link>
          </div>
          <Link
            to={destination}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary sm:text-sm"
          >
            {userId ? (
              <ArrowUpRight aria-hidden="true" className="size-4" />
            ) : (
              <LogIn aria-hidden="true" className="size-4" />
            )}
            {userId ? "Open Archiva" : "Sign in"}
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-12">
        <aside className="hidden border-r border-border pr-5 lg:block">
          <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-8">
            <Link
              to="/help"
              className="mb-8 inline-flex items-center gap-2 px-3 text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              All topics
            </Link>
            <TopicLinks activeSlug={activeSlug} />
          </div>
        </aside>

        <div className="min-w-0">
          <details
            ref={mobileTopicsRef}
            className="mb-7 rounded-xl border border-border bg-card p-4 lg:hidden"
          >
            <summary className="cursor-pointer text-sm font-semibold text-foreground">
              Browse manual topics
            </summary>
            <div className="mt-5 border-t border-border pt-5">
              <TopicLinks
                activeSlug={activeSlug}
                onNavigate={() => {
                  if (mobileTopicsRef.current)
                    mobileTopicsRef.current.open = false;
                }}
              />
            </div>
          </details>
          {children}
        </div>
      </div>

      <footer className="border-t border-border bg-surface-container-low px-4 py-8 text-center text-xs text-muted-foreground">
        Archiva user manual · Instructions reflect the current interface
      </footer>
    </div>
  );
}
