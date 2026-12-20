import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { DATASET } from '@/lib/dataset';

export function AntivenomsPage() {
  const { antivenoms, species } = DATASET;
  const speciesMap = new Map(species.map((s) => [s.id, s]));
  const gapSpecies = species.filter((s) => s.antivenom.hasEffectiveAntivenom !== 'yes');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold m-0">Antivenoms &amp; Neutralization Gaps</h1>
        <p className="text-sm m-0 mt-1" style={{ color: 'var(--mute)' }}>
          Catalogue of {antivenoms.length} antivenom products referenced across our literature set, alongside species with documented regional efficacy gaps.
        </p>
      </div>

      {/* Gap Highlight */}
      <section className="kb-card p-5 space-y-3" style={{ borderColor: 'var(--warn)' }}>
        <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--warn)' }}>
          <ShieldAlert size={17} />
          Species with No Effective or Partial/Region-Limited Antivenom ({gapSpecies.length})
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {gapSpecies.map((s) => (
            <Link
              key={s.id}
              to={`/species/${s.slug}`}
              className="rounded-lg border p-3 no-underline hover:opacity-90 transition-opacity"
              style={{
                borderColor: s.antivenom.hasEffectiveAntivenom === 'no' ? 'var(--danger)' : 'var(--line)',
                background: s.antivenom.hasEffectiveAntivenom === 'no' ? 'var(--danger-bg)' : 'var(--surface-alt)',
                color: 'var(--ink)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm italic">{s.scientificName}</span>
                <span className={s.antivenom.hasEffectiveAntivenom === 'no' ? 'kb-tag kb-tag-danger' : 'kb-tag kb-tag-warn'}>
                  {s.antivenom.hasEffectiveAntivenom === 'no' ? 'None' : 'Partial'}
                </span>
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--mute)' }}>
                {s.commonNames[0]} · {s.regions.join(', ')}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Antivenom Table */}
      <section className="kb-card overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[780px]">
          <thead>
            <tr style={{ borderBottom: '2px solid var(--line)', color: 'var(--mute)' }}>
              <th className="text-left p-4 text-xs uppercase tracking-wide">Product &amp; Manufacturer</th>
              <th className="text-left p-4 text-xs uppercase tracking-wide">Format</th>
              <th className="text-left p-4 text-xs uppercase tracking-wide">Regions Served</th>
              <th className="text-left p-4 text-xs uppercase tracking-wide">Immunizing Species (in KB)</th>
              <th className="text-left p-4 text-xs uppercase tracking-wide">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
            {antivenoms.map((av) => (
              <tr key={av.id}>
                <td className="p-4 align-top">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck size={14} style={{ color: 'var(--acc)' }} />
                    {av.name}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--mute)' }}>
                    {av.manufacturer} ({av.country})
                  </div>
                </td>
                <td className="p-4 align-top whitespace-nowrap">
                  <div className="flex flex-col gap-1 items-start">
                    <span className="kb-tag capitalize">{av.valence}</span>
                    <span className="kb-tag kb-tag-plain">{av.antibodyFormat}</span>
                  </div>
                </td>
                <td className="p-4 align-top text-xs">{av.regionsServed.join(', ')}</td>
                <td className="p-4 align-top text-xs space-y-1">
                  {av.immunizingSpeciesIds.map((spId) => {
                    const sp = speciesMap.get(spId);
                    return sp ? (
                      <Link key={spId} to={`/species/${sp.slug}`} className="block italic no-underline hover:underline">
                        {sp.scientificName}
                      </Link>
                    ) : (
                      <span key={spId} className="block">{spId}</span>
                    );
                  })}
                </td>
                <td className="p-4 align-top text-xs max-w-xs" style={{ color: 'var(--mute)' }}>
                  {av.notes ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
