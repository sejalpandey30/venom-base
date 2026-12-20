import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { ArrowRight, BookOpenCheck, Dna, Globe2, ShieldAlert } from 'lucide-react';
import { DATASET } from '@/lib/dataset';
import { WorldMap } from '@/components/WorldMap';
import { useNavigate } from 'react-router-dom';

const BAR_COLORS = ['#0f6e56', '#2b5cb0', '#9a4a12', '#6b3ea8', '#0d6e78', '#b85c24', '#3f6f8f', '#5a8f3d'];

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
    { name: 'Effective', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'yes').length, color: '#0f6e56' },
    { name: 'Partial / Regional Gaps', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'partial').length, color: '#d48a1c' },
    { name: 'No Effective AV', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'no').length, color: '#b4232c' },
    { name: 'Unknown', value: species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'unknown').length, color: '#6b7280' },
  ].filter((x) => x.value > 0);

  const activeGroups = new Set(species.map((s) => s.venomGroup));
  const lowestCompleteness = [...species]
    .sort((a, b) => a.completeness.score - b.completeness.score)
    .slice(0, 5);

  const kpis = [
    { label: 'Species Profiled', value: stats.speciesCount, sub: `${stats.familyCount} families`, icon: Dna },
    { label: 'Verified References', value: `${stats.verifiedReferenceCount}/${stats.referenceCount}`, sub: `${Math.round((stats.verifiedReferenceCount / Math.max(1, stats.referenceCount)) * 100)}% audited`, icon: BookOpenCheck },
    { label: 'Regions Mapped', value: stats.regionCount, sub: `${antivenoms.length} antivenoms`, icon: Globe2 },
    { label: 'Avg Completeness', value: `${stats.avgCompleteness}%`, sub: `${species.filter((s) => s.antivenom.hasEffectiveAntivenom === 'no').length} w/o effective AV`, icon: ShieldAlert },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="kb-card p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="kb-tag mb-2">Multi-Taxon Architecture · Extensible Schema</span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight m-0 mt-1">
              Venom &amp; Antivenom Knowledge Dashboard
            </h1>
            <p className="text-sm sm:text-base mt-2 mb-0" style={{ color: 'var(--mute)' }}>
              A structured, literature-linked atlas of medically important venomous species—tracking venom composition, toxin families, syndromes, genomes, and regional antivenom gaps. Built to expand seamlessly from snakes to spiders, scorpions, cone snails, jellyfish, and beyond.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link to="/explorer" className="kb-btn kb-btn-primary no-underline">
              Open Explorer <ArrowRight size={14} />
            </Link>
            <Link to="/contribute" className="kb-btn no-underline">
              Add New Species
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="kb-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mute)' }}>
                {label}
              </span>
              <Icon size={16} style={{ color: 'var(--acc)' }} />
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight" style={{ color: 'var(--acc)' }}>
              {value}
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--mute)' }}>
              {sub}
            </div>
          </div>
        ))}
      </section>

      {/* Global Distribution Map */}
      <section className="kb-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-bold m-0">Global Species Distribution</h2>
            <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--mute)' }}>
              Geographic footprint across {stats.regionCount} documented regions and countries
            </p>
          </div>
          <Link to="/explorer" className="text-xs font-medium no-underline hover:underline">
            Browse all species →
          </Link>
        </div>
        <WorldMap
          species={species}
          regions={regions}
          onSelectRegion={(label) => navigate(`/explorer?region=${encodeURIComponent(label)}`)}
        />
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Toxin Families Bar Chart */}
        <div className="kb-card p-5 lg:col-span-2">
          <h2 className="text-base font-bold m-0">Toxin Family Prevalence</h2>
          <p className="text-xs m-0 mt-0.5 mb-4" style={{ color: 'var(--mute)' }}>
            Number of documented species expressing each major toxin family
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={toxinCounts} margin={{ top: 4, right: 12, bottom: 8, left: -16 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--mute)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--mute)' }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    borderColor: 'var(--line)',
                    borderRadius: 8,
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {toxinCounts.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Antivenom Coverage Pie */}
        <div className="kb-card p-5">
          <h2 className="text-base font-bold m-0">Antivenom Coverage</h2>
          <p className="text-xs m-0 mt-0.5 mb-2" style={{ color: 'var(--mute)' }}>
            Documented efficacy status per species
          </p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={avStatus}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={46}
                  outerRadius={74}
                  paddingAngle={2}
                >
                  {avStatus.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    borderColor: 'var(--line)',
                    borderRadius: 8,
                    color: 'var(--ink)',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {avStatus.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  {item.name}
                </span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Venom Types & Data Readiness */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="kb-card p-5">
          <h2 className="text-base font-bold m-0">Venom Syndromes &amp; Types</h2>
          <p className="text-xs m-0 mt-0.5 mb-4" style={{ color: 'var(--mute)' }}>
            Primary clinical/mechanistic classifications represented
          </p>
          <div className="space-y-2.5">
            {venomTypeCounts.map((vt) => (
              <div key={vt.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">{vt.fullName}</span>
                  <span style={{ color: 'var(--mute)' }}>{vt.count} species</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-alt)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((vt.count / stats.speciesCount) * 100)}%`,
                      background: 'var(--acc)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="kb-card p-5">
          <h2 className="text-base font-bold m-0">Curation Priority Queue</h2>
          <p className="text-xs m-0 mt-0.5 mb-4" style={{ color: 'var(--mute)' }}>
            Profiles with the lowest auto-computed completeness scores (good targets for clinical/proteomic enrichment)
          </p>
          <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
            {lowestCompleteness.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <Link
                    to={`/species/${s.slug}`}
                    className="font-semibold text-sm italic no-underline hover:underline"
                    style={{ color: 'var(--ink)' }}
                  >
                    {s.scientificName}
                  </Link>
                  <div className="text-xs" style={{ color: 'var(--mute)' }}>
                    {s.commonNames[0]} · Missing:{' '}
                    {[
                      !s.completeness.clinical && 'clinical',
                      !s.completeness.quantifiedProteome && 'quantified %',
                      !s.completeness.genome && 'genome',
                    ]
                      .filter(Boolean)
                      .join(', ') || 'minor details'}
                  </div>
                </div>
                <span className="kb-tag kb-tag-warn">{s.completeness.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-Taxon Expansion Slots */}
      <section className="kb-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold m-0">Venomous Taxa Roadmap</h2>
            <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--mute)' }}>
              Folder structure and Zod schemas are pre-configured for all {venomGroups.length} taxonomic groups
            </p>
          </div>
          <Link to="/contribute" className="text-xs font-medium no-underline hover:underline">
            Scaffold a species →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {venomGroups.map((g) => {
            const count = species.filter((s) => s.venomGroup === g.id).length;
            const active = activeGroups.has(g.id);
            return (
              <div
                key={g.id}
                className="rounded-lg border p-3"
                style={{
                  borderColor: active ? 'var(--acc)' : 'var(--line)',
                  background: active ? 'var(--acc2)' : 'transparent',
                }}
              >
                <div className="text-sm font-semibold">{g.pluralLabel}</div>
                <div className="text-xs mt-0.5" style={{ color: active ? 'var(--acc)' : 'var(--mute)' }}>
                  {count > 0 ? `${count} species active` : 'Schema ready'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
