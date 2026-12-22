import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Download, GitCompare, Maximize2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import type { CompiledSpecies } from '@/schemas';
import {
  DATASET,
  formatCitation,
  getAntivenomMap,
  getRefLabelMap,
  getToxinMap,
  getVenomTypeMap,
  safeHostname,
} from '@/lib/dataset';
import { speciesToBibTeX, speciesToMarkdown, triggerDownload } from '@/lib/export';
import { HighlightText } from '@/components/HighlightText';
import { WorldMap } from '@/components/WorldMap';
import { AppLink } from '@/components/AppLink';
import {
  AntivenomBadge,
  FamilyBadge,
  VenomTypeBadge,
  VerificationMark,
} from '@/components/badges';

interface SpeciesProfileViewProps {
  species: CompiledSpecies;
  highlightTerms?: string[];
  onBack?: () => void;
  showOpenFullLink?: boolean;
  isPageTitle?: boolean;
}

const CHART_TOOLTIP_STYLE = {
  background: 'var(--color-background-popover)',
  borderColor: 'var(--color-border)',
  borderRadius: 4,
  color: 'var(--color-text-primary)',
  fontSize: 12,
};

export function SpeciesProfileView({
  species: s,
  highlightTerms = [],
  onBack,
  showOpenFullLink = false,
  isPageTitle = false,
}: SpeciesProfileViewProps) {
  const [copied, setCopied] = useState(false);
  const [flashRefId, setFlashRefId] = useState<string | null>(null);

  const refLabelMap = useMemo(() => getRefLabelMap(s), [s]);
  const toxinMap = useMemo(() => getToxinMap(), []);
  const venomTypeMap = useMemo(() => getVenomTypeMap(), []);
  const antivenomMap = useMemo(() => getAntivenomMap(), []);

  const jumpToRef = (refId: string) => {
    const label = refLabelMap.get(refId) ?? refId;
    const el = document.getElementById(`ref-${s.id}-${label}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFlashRefId(label);
      setTimeout(() => setFlashRefId(null), 1800);
    }
  };

  const renderCites = (refIds: string[]) => {
    if (!refIds.length) return null;
    return (
      <span className="atlas-cites">
        {refIds.map((id) => {
          const label = refLabelMap.get(id) ?? id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => jumpToRef(id)}
              title={`Jump to reference ${label}`}
              className="atlas-cite"
            >
              {label}
            </button>
          );
        })}
      </span>
    );
  };

  const handleCopyMd = async () => {
    const md = speciesToMarkdown(s, DATASET.references);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      triggerDownload(`${s.slug}.md`, md, 'text/markdown;charset=utf-8');
    }
  };

  const quantifiedChartData = s.quantified.map((q) => ({
    label: `${q.toxinFamilyId} (${q.basis === 'transcriptome' ? 'RNA' : 'Prot'})`,
    population: q.population,
    value:
      q.percentage !== undefined
        ? q.percentage
        : q.minPct !== undefined && q.maxPct !== undefined
          ? (q.minPct + q.maxPct) / 2
          : 0,
    display:
      q.percentage !== undefined
        ? `${q.percentage}%`
        : `${q.minPct ?? '?'}–${q.maxPct ?? '?'}%`,
  }));

  const sections: Array<[string, string]> = [
    ['sec-dist', 'Distribution'],
    ['sec-comp', 'Composition'],
    ...(s.genome ? ([['sec-gen', 'Genome']] as Array<[string, string]>) : []),
    ...(s.clinical ? ([['sec-clin', 'Clinical']] as Array<[string, string]>) : []),
    ['sec-av', 'Antivenom'],
    ['sec-refs', `References (${s.paperRefs.length})`],
  ];

  const completenessFields: Array<[string, boolean]> = [
    ['Taxonomy', s.completeness.taxonomy],
    ['Distribution', s.completeness.distribution],
    ['Composition', s.completeness.composition],
    ['Quantified %', s.completeness.quantifiedProteome],
    ['Clinical', s.completeness.clinical],
    ['Genome', s.completeness.genome],
    ['Antivenom', s.completeness.antivenom],
    ['Refs ≥75%', s.completeness.verifiedRefs],
  ];

  const renderEntryTitle = (id: string, title: ReactNode, note?: ReactNode) => (
    <div className="atlas-entry-title">
      <Heading level={3} id={id} className="atlas-entry-label">
        {title}
      </Heading>
      {note}
    </div>
  );

  return (
    <article className="atlas-profile">
      {onBack && (
        <div className="atlas-only-mobile">
          <Button
            label="All species"
            variant="secondary"
            size="sm"
            icon={<Icon icon="chevronLeft" size="sm" />}
            onClick={onBack}
          />
        </div>
      )}

      {/* Monograph entry header */}
      <header className="atlas-profile-head">
        <div className="atlas-stack-tight">
          <div className="atlas-row">
            <FamilyBadge family={s.taxonomy.family} />
            {s.taxonomy.whoCategory !== 'not_applicable' && (
              <Badge variant="neutral" label={`WHO Cat ${s.taxonomy.whoCategory}`} />
            )}
            <AntivenomBadge status={s.antivenom.hasEffectiveAntivenom} />
          </div>
          <Heading
            level={isPageTitle ? 1 : 2}
            className="atlas-profile-name"
          >
            {s.scientificName}
          </Heading>
          <Text color="secondary" as="p" className="atlas-profile-sub">
            {s.commonNames.join(' · ')}
            {s.taxonomy.ncbiTaxId && (
              <>
                {' '}
                <span className="atlas-mono">· NCBI TaxID {s.taxonomy.ncbiTaxId}</span>
              </>
            )}
          </Text>
        </div>

        <div className="atlas-profile-actions">
          {showOpenFullLink && (
            <Button
              label="Full page"
              variant="secondary"
              size="sm"
              tooltip="Open full page view"
              href={`#/species/${s.slug}`}
              icon={<Icon icon={Maximize2} size="sm" />}
            />
          )}
          <Button
            label="Compare"
            variant="secondary"
            size="sm"
            href={`#/compare?ids=${s.slug}`}
            icon={<Icon icon={GitCompare} size="sm" />}
          />
          <Button
            label={copied ? 'Copied MD' : 'Copy MD'}
            variant="secondary"
            size="sm"
            onClick={handleCopyMd}
            icon={<Icon icon={copied ? 'check' : 'copy'} size="sm" />}
          />
          <Button
            label="BibTeX"
            variant="secondary"
            size="sm"
            tooltip="Export BibTeX citations"
            onClick={() => triggerDownload(`${s.slug}.bib`, speciesToBibTeX(s, DATASET.references))}
            icon={<Icon icon={Download} size="sm" />}
          />
        </div>
      </header>

      {/* Classification tags */}
      <div className="atlas-row">
        {s.primaryVenomTypes.map((vt) => {
          const meta = venomTypeMap.get(vt);
          return (
            <VenomTypeBadge
              key={vt}
              colorToken={meta?.colorToken ?? ''}
              label={meta?.label ?? vt}
            />
          );
        })}
        {s.toxinFamilyIds.map((id) => (
          <AppLink key={id} to={`/toxins#${id}`} className="atlas-tag-link">
            {toxinMap.get(id)?.shortName ?? id}
          </AppLink>
        ))}
        {s.regions.map((r) => (
          <span key={r} className="atlas-plain-tag">
            {r}
          </span>
        ))}
      </div>

      {/* Summary lead */}
      <blockquote className="atlas-profile-lead">
        <HighlightText text={s.summary} terms={highlightTerms} />
      </blockquote>

      {/* Completeness */}
      <div className="atlas-completeness">
        <div className="atlas-completeness-head">
          <span>Profile Completeness</span>
          <span className="atlas-completeness-meta">
            <strong>{s.completeness.score}%</strong> · {s.verifiedRefCount}/{s.totalRefCount}{' '}
            verified refs
          </span>
        </div>
        <ProgressBar label="Profile completeness" value={s.completeness.score} isLabelHidden />
        <div className="atlas-completeness-chips">
          {completenessFields.map(([label, ok]) => (
            <Badge
              key={label}
              variant={ok ? 'green' : 'neutral'}
              label={`${ok ? '✓' : '○'} ${label}`}
            />
          ))}
        </div>
      </div>

      {/* Section jump list */}
      <nav className="atlas-toc" aria-label="Profile sections">
        {sections.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="atlas-toc-btn"
            onClick={() =>
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Distribution */}
      <section className="atlas-entry" id="sec-dist">
        {renderEntryTitle('sec-dist-title', 'Distribution')}
        <p className="atlas-prose">
          <HighlightText text={s.distribution.text} terms={highlightTerms} />
          {renderCites(s.distribution.refIds)}
        </p>
        <div className="atlas-table-card atlas-map-frame">
          <WorldMap
            species={DATASET.species}
            regions={DATASET.regions}
            highlightRegionLabels={s.regions}
            compact
          />
        </div>
      </section>

      {/* Composition */}
      <section className="atlas-entry" id="sec-comp">
        {renderEntryTitle('sec-comp-title', 'Venom Composition')}
        <div className="atlas-table-scroll">
          <Table density="compact" dividers="rows">
            <TableHeader>
              <TableRow isHeaderRow>
                <TableHeaderCell>Population / Scope</TableHeaderCell>
                <TableHeaderCell>Finding</TableHeaderCell>
                <TableHeaderCell>Source</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {s.composition.map((c, idx) => (
                <TableRow key={idx}>
                  <TableCell className="atlas-cell-strong">{c.population}</TableCell>
                  <TableCell>
                    <HighlightText text={c.finding} terms={highlightTerms} />
                  </TableCell>
                  <TableCell>{renderCites(c.refIds)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {quantifiedChartData.length > 0 && (
          <div className="atlas-table-card atlas-chart-frame">
            <Heading level={4} className="atlas-entry-label">
              Quantified Toxin Abundance (reported values from cited studies)
            </Heading>
            <div
              className="atlas-chart"
              style={{ height: Math.max(120, quantifiedChartData.length * 46 + 56) }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={quantifiedChartData}
                  layout="vertical"
                  margin={{ top: 8, right: 24, bottom: 4, left: 8 }}
                >
                  <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="2 4" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={112}
                    tick={{
                      fontSize: 11,
                      fill: 'var(--color-text-primary)',
                      fontFamily: 'var(--font-family-code)',
                    }}
                    axisLine={{ stroke: 'var(--color-border)' }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: number, _name, item) => [
                      `${val}%`,
                      (item?.payload as { display?: string } | undefined)?.display
                        ? `Reported share (${(item?.payload as { display?: string }).display})`
                        : 'Reported share',
                    ]}
                    labelFormatter={(label, payload) => {
                      const population = (
                        payload?.[0]?.payload as { population?: string } | undefined
                      )?.population;
                      return population ? `${label} · ${population}` : String(label);
                    }}
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={{ color: 'var(--color-text-primary)' }}
                    labelStyle={{ color: 'var(--color-text-secondary)' }}
                  />
                  <Bar dataKey="value" fill="var(--color-accent)" radius={[0, 3, 3, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {s.notableToxins.length > 0 && (
          <div className="atlas-row">
            <span className="atlas-entry-label atlas-entry-note">Notable toxins:</span>
            {s.notableToxins.map((nt) => (
              <span key={nt} className="atlas-plain-tag">
                {nt}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Genome */}
      {s.genome && (
        <section className="atlas-entry" id="sec-gen">
          {renderEntryTitle(
            'sec-gen-title',
            'Genome & Gene Families',
            s.genome.assemblyStatus ? (
              <span className="atlas-entry-label atlas-entry-note">
                ({s.genome.assemblyStatus}-level)
              </span>
            ) : undefined
          )}
          <p className="atlas-prose">
            <HighlightText text={s.genome.text} terms={highlightTerms} />
            {renderCites(s.genome.refIds)}
          </p>
        </section>
      )}

      {/* Clinical */}
      {s.clinical && (
        <section className="atlas-entry" id="sec-clin">
          {renderEntryTitle(
            'sec-clin-title',
            'Clinical Picture',
            s.clinical.needsDetail ? <Badge variant="warning" label="Needs expansion" /> : undefined
          )}
          <p className="atlas-prose">
            <HighlightText text={s.clinical.summary} terms={highlightTerms} />
            {renderCites(s.clinical.refIds)}
          </p>
          {s.clinical.symptoms.length > 0 && (
            <ul className="atlas-prose atlas-bullets">
              {s.clinical.symptoms.map((sym) => (
                <li key={sym}>{sym}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Antivenom */}
      <section className="atlas-entry" id="sec-av">
        {renderEntryTitle('sec-av-title', 'Antivenom Coverage & Gaps')}
        {s.antivenom.coveredByIds.length > 0 && (
          <div className="atlas-row">
            {s.antivenom.coveredByIds.map((id) => (
              <AppLink key={id} to="/antivenoms" className="atlas-tag-link">
                {antivenomMap.get(id)?.name ?? id}
              </AppLink>
            ))}
          </div>
        )}
        <div className="atlas-stack-tight">
          {s.antivenom.notes.map((n, idx) => (
            <p
              key={idx}
              className="atlas-note"
              data-tone={n.evidenceType === 'gap' ? 'gap' : undefined}
            >
              <span className="atlas-note-tag">{n.evidenceType.replace('_', ' ')}</span>
              <HighlightText text={n.text} terms={highlightTerms} />
              {renderCites(n.refIds)}
            </p>
          ))}
        </div>
      </section>

      {/* External databases */}
      {s.externalLinks.length > 0 && (
        <section className="atlas-entry">
          {renderEntryTitle('sec-links-title', 'External Databases')}
          <div className="atlas-row">
            {s.externalLinks.map((link) => (
              <Button
                key={link.url}
                label={link.label}
                variant="secondary"
                size="sm"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                endContent={<Icon icon="externalLink" size="sm" />}
              />
            ))}
          </div>
        </section>
      )}

      {/* References */}
      <section className="atlas-entry" id="sec-refs">
        {renderEntryTitle('sec-refs-title', `Cited References (${s.paperRefs.length})`)}
        <ol className="atlas-ref-list">
          {s.paperRefs.map(({ label, refId }) => {
            const ref = DATASET.references[refId];
            if (!ref) return null;
            return (
              <li
                key={label}
                id={`ref-${s.id}-${label}`}
                className="atlas-ref"
                data-flash={flashRefId === label}
              >
                <span className="atlas-ref-label">{label}</span>
                <div className="atlas-ref-body">
                  <a
                    href={ref.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="atlas-ref-citation"
                  >
                    {formatCitation(ref)}
                  </a>
                  <div className="atlas-ref-meta">
                    <VerificationMark status={ref.verification.status} />
                    <span>{safeHostname(ref.canonicalUrl)}</span>
                    {ref.type !== 'journal_article' && (
                      <span className="atlas-plain-tag">{ref.type.replace('_', ' ')}</span>
                    )}
                    {ref.verification.lastVerified && (
                      <span>Checked {ref.verification.lastVerified}</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <p className="atlas-disclaimer">
        Verify details against the original linked papers before citing or relying on them. For
        research and education only — not medical advice.
      </p>
    </article>
  );
}
