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
    <div className="space-y-4">
      <div className={`grid gap-4 ${showSoverello && showNelvello ? 'md:grid-cols-2' : ''}`}>
        {showSoverello && (
          <div className="m3-card-tonal p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--md-ink)]">
                {routesConfig.channels.soverello.name} · Focus Worlds
              </p>
              <p className="text-xs text-[var(--md-muted)]">
                {routesConfig.channels.soverello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.soverello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-btn m3-btn-tonal shrink-0 text-xs"
            >
              Open Soverello <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {showNelvello && (
          <div className="m3-card-tonal p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--md-ink)]">
                {routesConfig.channels.nelvello.name} · Sleep &amp; NSDR Worlds
              </p>
              <p className="text-xs text-[var(--md-muted)]">
                {routesConfig.channels.nelvello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.nelvello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-btn m3-btn-tonal shrink-0 text-xs"
            >
              Open Nelvello <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      <section className="m3-card p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <p className="m3-eyebrow">Replaces Free: {route.replaces}</p>
          <p className="text-sm text-[var(--md-ink)] leading-relaxed">{route.capsule}</p>
        </div>

        <div className="divide-y divide-[var(--md-outline)] border-t border-[var(--md-outline)]">
          {route.faqs.map((faq) => (
            <details key={faq.q} className="group py-3">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-medium text-[var(--md-ink)]">
                <span>{faq.q}</span>
                <span className="text-[var(--md-muted)] text-base leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2 text-xs sm:text-sm text-[var(--md-muted)] leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
