import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { DATASET } from '@/lib/dataset';
import { WorldMap } from '@/components/WorldMap';
import { AppLink } from '@/components/AppLink';
import { Eyebrow, LedgerCell, MeterBar, SectionHeading } from '@/components/atlas';
import { ToneBadge } from '@/components/badges';

const TOOLTIP_STYLE = {
  background: 'var(--color-background-popover)',
  borderColor: 'var(--color-border)',
  borderRadius: 4,
  color: 'var(--color-text-primary)',
  fontSize: 12,
};

export function OverviewPage() {
  const navigate = useNavigate();
  const { stats, species, toxinFamilies, venomTypes, venomGroups, regions, antivenoms } = DATASET;

  const toxinCounts = toxinFamilies
    .map((tf) => ({
      name: tf.shortName,
      fullName: tf.name,
      count: species.filter((s) => s.toxinFamilyIds.includes(tf.id)).length,
    }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count);

  const venomTypeCounts = venomTypes
    .map((vt) => ({
      name: vt.shortLabel,
      fullName: vt.label,
      count: species.filter((s) => s.primaryVenomTypes.includes(vt.id)).length,
    }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count);

  const avStatus = [
    { name: 'Effective', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'yes').length, color: 'var(--color-success)' },
    { name: 'Partial / Regional Gaps', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'partial').length, color: 'var(--color-warning)' },
    { name: 'No Effective AV', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'no').length, color: 'var(--color-error)' },
    { name: 'Unknown', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'unknown').length, color: 'var(--color-border-emphasized)' },
  ].filter((x) => x.value > 0);

  const activeGroups = new Set(species.map((s) => s.venomGroup));
  const lowestCompleteness = [...species]
    .sort((a, b) => a.completeness.score - b.completeness.score)
    .slice(0, 5);
  const missingAntivenomCount = species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'no').length;

  return (
    <div>
      {/* Atlas cover */}
      <section className="atlas-hero">
        <div className="atlas-hero-copy">
          <Eyebrow>Multi-Taxon Architecture · Extensible Schema</Eyebrow>
          <h1 className="atlas-hero-title">Venom &amp; Antivenom Knowledge Dashboard</h1>
          <p className="atlas-hero-lede">
            A structured, literature-linked atlas of medically important venomous species—tracking
            venom composition, toxin families, syndromes, genomes, and regional antivenom gaps.
            Built to expand seamlessly from snakes to spiders, scorpions, cone snails, jellyfish,
            and beyond.
          </p>
          <div className="atlas-hero-actions">
            <Button
              label="Open Explorer"
              variant="primary"
              href="#/explorer"
              endContent={<Icon icon={ArrowRight} size="sm" />}
            />
            <Button label="Add New Species" variant="secondary" href="#/contribute" />
          </div>
        </div>

        <figure className="atlas-plate">
          <span className="atlas-plate-frame">
            <img
              src="/images/plate-engraving.png"
              alt="Antique engraving plate of a hooded cobra beside a coiled viper"
            />
          </span>
          <figcaption>
            <span>Plate I</span>
            <span>Elapidae · Viperidae</span>
          </figcaption>
        </figure>
      </section>

      {/* Collection ledger */}
      <section aria-label="Collection summary">
        <div className="atlas-ledger">
          <LedgerCell label="Species Profiled" value={stats.speciesCount} sub={`${stats.familyCount} families`} />
          <LedgerCell
            label="Verified References"
            value={`${stats.verifiedReferenceCount}/${stats.referenceCount}`}
            sub={`${Math.round((stats.verifiedReferenceCount / Math.max(1, stats.referenceCount)) * 100)}% audited`}
          />
          <LedgerCell label="Regions Mapped" value={stats.regionCount} sub={`${antivenoms.length} antivenoms`} />
          <LedgerCell
            label="Avg Completeness"
            value={`${stats.avgCompleteness}%`}
            sub={`${missingAntivenomCount} w/o effective AV`}
          />
        </div>
      </section>

      <div className="atlas-sections">
        {/* Distribution */}
        <section className="atlas-section">
          <SectionHeading
            index="01"
            title="Global Species Distribution"
            description={`Geographic footprint across ${stats.regionCount} documented regions and countries`}
            action={<AppLink to="/explorer">Browse all species →</AppLink>}
          />
          <WorldMap
            species={species}
            regions={regions}
            onSelectRegion={(label) => navigate(`/explorer?region=${encodeURIComponent(label)}`)}
          />
        </section>

        {/* Prevalence & coverage */}
        <section className="atlas-section">
          <div className="atlas-chart-grid">
            <div>
              <SectionHeading
                index="02"
                title="Toxin Family Prevalence"
                description="Number of documented species expressing each major toxin family"
              />
              <div className="atlas-chart atlas-chart-tall">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={toxinCounts}
                    layout="vertical"
                    margin={{ top: 2, right: 18, bottom: 2, left: 4 }}
                  >
                    <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="2 4" />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={84}
                      interval={0}
                      tick={{
                        fontSize: 11,
                        fill: 'var(--color-text-secondary)',
                        fontFamily: 'var(--font-family-code)',
                      }}
                      axisLine={{ stroke: 'var(--color-border)' }}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--color-background-muted)', fillOpacity: 0.55 }}
                      formatter={(value: number, _name, item) => [
                        `${value} species`,
                        (item?.payload as { fullName?: string } | undefined)?.fullName ?? 'Species',
                      ]}
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{ color: 'var(--color-text-secondary)' }}
                      itemStyle={{ color: 'var(--color-text-primary)' }}
                    />
                    <Bar dataKey="count" fill="var(--color-accent)" radius={[0, 3, 3, 0]} maxBarSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <SectionHeading
                index="03"
                title="Antivenom Coverage"
                description="Documented efficacy status per species"
              />
              <div className="atlas-chart atlas-chart-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={avStatus}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={2}
                      startAngle={90}
                      endAngle={-270}
                      stroke="var(--color-background-surface)"
                      strokeWidth={2}
                    >
                      {avStatus.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name) => [`${value} species`, name]}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={{ color: 'var(--color-text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="atlas-legend">
                {avStatus.map((item) => (
                  <div key={item.name} className="atlas-legend-row">
                    <span className="atlas-legend-item">
                      <span className="atlas-swatch" style={{ background: item.color }} />
                      {item.name}
                    </span>
                    <span className="atlas-legend-value">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Syndromes & curation queue */}
        <section className="atlas-section">
          <div className="atlas-two-col">
            <div>
              <SectionHeading
                index="04"
                title="Venom Syndromes & Types"
                description="Primary clinical/mechanistic classifications represented"
              />
              <div className="atlas-stack-tight">
                {venomTypeCounts.map((vt) => (
                  <MeterBar
                    key={vt.name}
                    label={vt.fullName}
                    count={vt.count}
                    total={stats.speciesCount}
                  />
                ))}
              </div>
            </div>

            <div>
              <SectionHeading
                index="05"
                title="Curation Priority Queue"
                description="Profiles with the lowest auto-computed completeness scores (good targets for clinical/proteomic enrichment)"
              />
              <div className="atlas-queue">
                {lowestCompleteness.map((s, index) => (
                  <div key={s.id} className="atlas-queue-row">
                    <span className="atlas-queue-rank">{String(index + 1).padStart(2, '0')}</span>
                    <div className="atlas-queue-name">
                      <AppLink to={`/species/${s.slug}`} className="atlas-queue-link">
                        {s.scientificName}
                      </AppLink>
                      <span className="atlas-queue-meta">
                        {s.commonNames[0]} · Missing:{' '}
                        {[
                          !s.completeness.clinical && 'clinical',
                          !s.completeness.quantifiedProteome && 'quantified %',
                          !s.completeness.genome && 'genome',
                        ]
                          .filter(Boolean)
                          .join(', ') || 'minor details'}
                      </span>
                    </div>
                    <ToneBadge label={`${s.completeness.score}%`} tone="warning" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Taxa roadmap */}
        <section className="atlas-section">
          <SectionHeading
            index="06"
            title="Venomous Taxa Roadmap"
            description={`Folder structure and Zod schemas are pre-configured for all ${venomGroups.length} taxonomic groups`}
            action={<AppLink to="/contribute">Scaffold a species →</AppLink>}
          />
          <div className="atlas-taxa">
            {venomGroups.map((g) => {
              const count = species.filter((s) => s.venomGroup === g.id).length;
              const active = activeGroups.has(g.id);
              return (
                <div key={g.id} className="atlas-taxon" data-active={active}>
                  <span className="atlas-taxon-name">{g.pluralLabel}</span>
                  <span className="atlas-taxon-status">
                    {count > 0 ? `${count} species active` : 'Schema ready'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
