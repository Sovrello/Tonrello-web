export interface RouteEntry {
  path: string;
  view: string;
  presetHint: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  capsule: string;
  faqs: Array<{ q: string; a: string }>;
}

export function RouteKnowledge({ route }: { route: RouteEntry }) {
  return (
    <section className="space-y-4 pt-6 px-1">
      <div className="space-y-1.5">
        <p className="ui-eyebrow text-[var(--md-primary)]">About This Tool</p>
        <p className="text-sm text-[var(--md-muted)] leading-relaxed">{route.capsule}</p>
      </div>

      <div className="divide-y divide-[var(--md-hairline)] border-t border-[var(--md-hairline)]">
        {route.faqs.map((faq) => (
          <details key={faq.q} className="group py-3.5">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-medium text-[var(--md-ink)]">
              <span>{faq.q}</span>
              <span className="text-[var(--md-muted)] text-base leading-none group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="mt-2.5 text-xs sm:text-sm text-[var(--md-muted)] leading-relaxed">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
