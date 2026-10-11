import Markdown from "react-markdown";
import { Link } from "react-router";

export default function HelpArticleContent({ body }: { body: string }) {
  return (
    <Markdown
      skipHtml
      components={{
        h1: ({ children }) => (
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="mt-11 mb-4 border-t border-border pt-9 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mt-7 mb-3 font-heading text-lg font-semibold text-foreground">
            {children}
          </h3>
        ),
        p: ({ children }) => (
          <p className="my-5 text-[15px] leading-8 text-foreground/85 sm:text-base">
            {children}
          </p>
        ),
        ol: ({ children }) => (
          <ol className="my-5 list-decimal space-y-3 pl-6 text-[15px] leading-8 marker:font-semibold marker:text-primary sm:text-base">
            {children}
          </ol>
        ),
        ul: ({ children }) => (
          <ul className="my-5 list-disc space-y-2 pl-6 text-[15px] leading-8 marker:text-primary sm:text-base">
            {children}
          </ul>
        ),
        li: ({ children }) => <li className="pl-1">{children}</li>,
        strong: ({ children }) => (
          <strong className="font-semibold text-foreground">{children}</strong>
        ),
        a: ({ href, children }) =>
          href?.startsWith("/") ? (
            <Link
              to={href}
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              {children}
            </Link>
          ) : (
            <a
              href={href}
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              {children}
            </a>
          ),
        img: ({ src, alt }) => (
          <span className="my-8 block">
            <img
              src={src}
              alt={alt ?? ""}
              loading="lazy"
              className="w-full rounded-xl border border-border bg-card shadow-sm"
            />
            {alt && (
              <span className="mt-2 block text-xs leading-5 text-muted-foreground">
                {alt}
              </span>
            )}
          </span>
        ),
      }}
    >
      {body}
    </Markdown>
  );
}
