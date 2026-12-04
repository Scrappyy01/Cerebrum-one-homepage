// Maps the citation numbers in a model answer to approved sources. Numbers that don't match an
// excerpt the model was given are ignored, so links can only point at approved information.

import type { Hit } from '../knowledge';
import type { AnswerSource, SourcesPayload } from './protocol';

export const toSource = (h: Hit, i: number): AnswerSource => ({
  n: i + 1,
  id: h.entry.id,
  title: h.entry.title,
  label: h.entry.source.label,
  url: h.entry.source.url,
  status: h.entry.status,
  effectiveDate: h.entry.effectiveDate,
});

export function mapCitations(answer: string, hits: Hit[]): SourcesPayload {
  const all = hits.map(toSource);
  const cited = new Set<number>();
  for (const m of answer.matchAll(/\[(\d+(?:\s*,\s*\d+)*)\]/g)) {
    for (const n of m[1].split(',')) cited.add(Number(n.trim()));
  }
  return { cited: all.filter((s) => cited.has(s.n)), related: all.filter((s) => !cited.has(s.n)).slice(0, 2) };
}
