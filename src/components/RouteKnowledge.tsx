import routesConfig from '../core/routes.json';
import { ExternalIcon } from './Icons';

export interface RouteEntry {
  path: string;
  view: string;
  presetHint: string;
  channel: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  replaces: string;
  capsule: string;
  faqs: Array<{ q: string; a: string }>;
}

export function RouteKnowledge({ route }: { route: RouteEntry }) {
  const showSoverello = route.channel === 'soverello' || route.channel === 'both';
  const showNelvello = route.channel === 'nelvello' || route.channel === 'both';

  return (
    <div className="space-y-6 pt-2">
      {/* Native YouTube Funnel Cards (Zero heavy iframe bloat) */}
      <div className={`grid gap-4 ${showSoverello && showNelvello ? 'md:grid-cols-2' : ''}`}>
        {showSoverello && (
          <div className="zen-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                {routesConfig.channels.soverello.name} · Focus Worlds
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {routesConfig.channels.soverello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.soverello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="zen-pill px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium no-underline shrink-0"
            >
              Open Soverello <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {showNelvello && (
          <div className="zen-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                {routesConfig.channels.nelvello.name} · Sleep &amp; NSDR Worlds
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {routesConfig.channels.nelvello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.nelvello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="zen-pill px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium no-underline shrink-0"
            >
              Open Nelvello <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* GEO Answer Capsule + Evidence FAQs */}
      <section className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
            Replaces Free: {route.replaces}
          </p>
          <p className="text-sm text-[var(--ink-primary)] leading-relaxed">{route.capsule}</p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {route.faqs.map((faq) => (
            <details key={faq.q} className="group py-3">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-medium text-[var(--ink-primary)]">
                <span>{faq.q}</span>
                <span className="text-[var(--ink-muted)] text-base leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
