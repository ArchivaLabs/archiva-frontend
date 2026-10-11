import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { Link } from "react-router";
import HelpShell from "@/components/help/HelpShell";
import { HELP_SECTIONS, helpArticles } from "@/content/help/articles";

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLocaleLowerCase();
  const matches = useMemo(
    () =>
      !normalized
        ? helpArticles
        : helpArticles.filter((article) =>
            `${article.title} ${article.summary} ${article.body}`
              .toLocaleLowerCase()
              .includes(normalized)
          ),
    [normalized]
  );

  return (
    <HelpShell>
      <div className="overflow-hidden rounded-2xl border border-primary/20 bg-primary px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.16em] uppercase">
            <BookOpen aria-hidden="true" className="size-3.5" />
            Archiva field guide
          </span>
          <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
            Know where everything lives.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
            Clear steps for navigating Archiva, keeping meeting records, working
            with documents, and finding what your organisation has archived.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <label
          htmlFor="help-search"
          className="mb-2 block text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase"
        >
          Search the manual
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “upload”, “tags”, or “sign in”"
            className="w-full rounded-xl border border-border bg-card py-3.5 pr-4 pl-12 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>
        {normalized && (
          <p className="mt-3 text-xs text-muted-foreground" role="status">
            {matches.length} {matches.length === 1 ? "article" : "articles"}{" "}
            found
          </p>
        )}
      </div>

      {!normalized && (
        <Link
          to="/help/get-started"
          className="group mt-9 flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-surface-container-low sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.13em] text-primary uppercase">
              <Sparkles aria-hidden="true" className="size-4" /> Start here
            </span>
            <h2 className="mt-2 font-heading text-xl font-bold text-foreground">
              New to Archiva?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in, open your workspace, and learn where to go first.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary">
            Read the guide
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </span>
        </Link>
      )}

      {HELP_SECTIONS.map((section) => {
        const articles = matches.filter(
          (article) => article.section === section
        );
        if (articles.length === 0) return null;

        return (
          <section key={section} className="mt-12">
            <div className="mb-4 flex items-center gap-4">
              <h2 className="font-heading text-xl font-bold text-foreground">
                {section}
              </h2>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {articles.map((article) => (
                <Link
                  key={article.slug}
                  to={`/help/${article.slug}`}
                  className="group flex min-h-36 flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-surface-container-low"
                >
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {article.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    Read article
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {matches.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            No matching guide pages
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a shorter term, such as “meeting” or “document”.
          </p>
        </div>
      )}
    </HelpShell>
  );
}
