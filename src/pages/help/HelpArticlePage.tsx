import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router";
import HelpArticleContent from "@/components/help/HelpArticleContent";
import HelpShell from "@/components/help/HelpShell";
import { getHelpArticle, helpArticles } from "@/content/help/articles";

export default function HelpArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = getHelpArticle(slug);

  if (!article) {
    return (
      <HelpShell>
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12">
          <p className="mb-3 text-xs font-bold tracking-[0.16em] text-primary uppercase">
            Page unavailable
          </p>
          <h1 className="font-heading text-3xl font-bold">Guide not found</h1>
          <p className="mt-3 text-muted-foreground">
            This manual page may have moved. Browse all topics to find the
            current instructions.
          </p>
          <Link
            to="/help"
            className="mt-7 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Browse all topics
          </Link>
        </div>
      </HelpShell>
    );
  }

  const index = helpArticles.findIndex((item) => item.slug === article.slug);
  const previous = helpArticles[index - 1];
  const next = helpArticles[index + 1];

  return (
    <HelpShell activeSlug={article.slug}>
      <article className="mx-auto max-w-3xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 text-sm text-muted-foreground"
        >
          <Link to="/help" className="hover:text-primary">
            User manual
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-foreground">{article.section}</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
            {article.section}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 aria-hidden="true" className="size-3.5" />
            {article.minutes} min read
          </span>
        </div>

        <HelpArticleContent body={article.body} />

        <div className="mt-12 border-t border-border pt-5 text-xs text-muted-foreground">
          Reviewed against the Archiva frontend: {article.verified}
        </div>

        <nav
          aria-label="Adjacent manual topics"
          className="mt-8 grid gap-3 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              to={`/help/${previous.slug}`}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-surface-container-low"
            >
              <span className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                <ArrowLeft aria-hidden="true" className="size-4" /> Previous
              </span>
              <span className="font-semibold text-foreground">
                {previous.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {next && (
            <Link
              to={`/help/${next.slug}`}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-surface-container-low"
            >
              <span className="mb-2 flex items-center justify-end gap-2 text-xs text-muted-foreground">
                Next <ArrowRight aria-hidden="true" className="size-4" />
              </span>
              <span className="block text-right font-semibold text-foreground">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      </article>
    </HelpShell>
  );
}
