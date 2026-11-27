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
    <div className="space-y-8 pt-6">
      <div className={`grid gap-3 ${showSoverello && showNelvello ? 'md:grid-cols-2' : ''}`}>
        {showSoverello && (
          <div className="ui-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[var(--md-ink)]">
                {routesConfig.channels.soverello.name} · Focus Playlists
              </p>
              <p className="text-xs text-[var(--md-muted)]">
                {routesConfig.channels.soverello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.soverello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn ui-btn-tonal shrink-0 text-xs"
            >
              Open <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {showNelvello && (
          <div className="ui-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[var(--md-ink)]">
                {routesConfig.channels.nelvello.name} · Sleep Worlds
              </p>
              <p className="text-xs text-[var(--md-muted)]">
                {routesConfig.channels.nelvello.tagline}
              </p>
            </div>
            <a
              href={routesConfig.channels.nelvello.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn ui-btn-tonal shrink-0 text-xs"
            >
              Open <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      <section className="space-y-4 px-1">
        <div className="space-y-1.5">
          <p className="ui-eyebrow text-[var(--md-primary)]">Replaces Free · {route.replaces}</p>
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
    </div>
  );
}
