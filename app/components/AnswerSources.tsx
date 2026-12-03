import type { SourcesPayload } from '@/lib/assistant/protocol';

// Sources under an assistant answer. Links come from the approved knowledge collection (mapped on the
// server), so they always point at published project information on this website.

export default function AnswerSources({ sources, onNavigate }: { sources?: SourcesPayload | null; onNavigate?: () => void }) {
  if (!sources || (!sources.cited.length && !sources.related.length)) return null;
  const list = sources.cited.length ? sources.cited : sources.related;
  return (
    <div className="mt-2 text-xs text-white/60">
      <p>{sources.cited.length ? 'Sources:' : 'Related published information:'}</p>
      <ul className="mt-1 space-y-0.5">
        {list.map((s) => (
          <li key={s.id}>
            <a href={s.url} onClick={onNavigate} className="text-brand-accent-light underline-offset-2 hover:underline">
              {sources.cited.length ? `[${s.n}] ` : ''}
              {s.label}
            </a>
            {s.title && !s.label.includes(s.title) && <span className="text-white/45"> · {s.title}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
