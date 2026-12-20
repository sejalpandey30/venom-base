import type { CompiledSpecies, Reference } from '@/schemas';
import { formatCitation, stripInlineHtml } from './dataset';

export function speciesToMarkdown(s: CompiledSpecies, refs: Record<string, Reference>): string {
  const refLabel = new Map(s.paperRefs.map((p) => [p.refId, p.label]));
  const citeTag = (ids: string[]) =>
    ids.length ? ` [${ids.map((id) => refLabel.get(id) ?? id).join(', ')}]` : '';

  const lines: string[] = [
    `# *${s.scientificName}* (${s.commonNames.join(', ')})`,
    '',
    s.summary,
    '',
    `**Group:** ${s.venomGroup} | **Family:** ${s.taxonomy.family} | **WHO Category:** ${s.taxonomy.whoCategory} | **Regions:** ${s.regions.join(', ')}`,
    `**Venom types:** ${s.primaryVenomTypes.join(', ')} | **Toxin families:** ${s.toxinFamilyIds.join(', ')}`,
    `**Completeness score:** ${s.completeness.score}%`,
    '',
    '## Distribution',
    `${s.distribution.text}${citeTag(s.distribution.refIds)}`,
    '',
    '## Venom Composition',
    ...s.composition.map((c) => `- **${c.population}**: ${c.finding}${citeTag(c.refIds)}`),
  ];

  if (s.quantified.length > 0) {
    lines.push('', '### Quantified Toxin Shares');
    for (const q of s.quantified) {
      const val =
        q.percentage !== undefined
          ? `${q.percentage}%`
          : `${q.minPct ?? '?'}–${q.maxPct ?? '?'}%`;
      lines.push(`- **${q.toxinFamilyId}** (${q.population}, ${q.basis}): ${val}${citeTag([q.refId])}`);
    }
  }

  if (s.genome) {
    lines.push('', '## Genome & Gene Families', `${s.genome.text}${citeTag(s.genome.refIds)}`);
  }

  if (s.clinical) {
    lines.push('', '## Clinical Picture', `${s.clinical.summary}${citeTag(s.clinical.refIds)}`);
    if (s.clinical.symptoms.length) {
      lines.push('', ...s.clinical.symptoms.map((sym) => `- ${sym}`));
    }
  }

  lines.push('', '## Antivenom');
  if (s.antivenom.notes.length) {
    lines.push(...s.antivenom.notes.map((n) => `- ${n.text}${citeTag(n.refIds)}`));
  } else {
    lines.push('- No antivenom notes recorded.');
  }

  lines.push('', '## References');
  for (const p of s.paperRefs) {
    const r = refs[p.refId];
    if (r) {
      lines.push(`- **${p.label}**: ${formatCitation(r)} ${r.canonicalUrl}`);
    }
  }

  lines.push('', '---', '*Research prototype. Verify details against original cited papers. Not medical advice.*');
  return lines.join('\n') + '\n';
}

export function speciesToBibTeX(s: CompiledSpecies, refs: Record<string, Reference>): string {
  const entries: string[] = [];
  for (const p of s.paperRefs) {
    const r = refs[p.refId];
    if (!r || r.type === 'database' || r.type === 'news') continue;
    const key = r.id.replace(/[^a-zA-Z0-9_]/g, '_');
    const fields: string[] = [
      `  title = {${stripInlineHtml(r.title)}}`,
      r.authors.length ? `  author = {${r.authors.join(' and ')}}` : '',
      r.journal ? `  journal = {${r.journal}}` : '',
      r.year ? `  year = {${r.year}}` : '',
      r.volume ? `  volume = {${r.volume}}` : '',
      r.issue ? `  number = {${r.issue}}` : '',
      r.pages ? `  pages = {${r.pages}}` : '',
      r.doi ? `  doi = {${r.doi}}` : '',
      `  url = {${r.canonicalUrl}}`,
    ].filter(Boolean);
    entries.push(`@article{${key},\n${fields.join(',\n')}\n}`);
  }
  return entries.join('\n\n') + '\n';
}

export function triggerDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
