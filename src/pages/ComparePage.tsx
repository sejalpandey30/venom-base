import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import {
  DATASET,
  getAntivenomMap,
  getFamilyClass,
  getToxinMap,
  getVenomTypeClass,
  getVenomTypeMap,
} from '@/lib/dataset';

export function ComparePage() {
  const [params, setParams] = useSearchParams();
  const initialIds = (params.get('ids') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((slug) => DATASET.species.some((sp) => sp.slug === slug))
    .slice(0, 4);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    initialIds.length >= 1 ? initialIds : ['naja-naja', 'b-caeruleus', 'd-russelii']
  );
  const [picker, setPicker] = useState('');

  const toxinMap = useMemo(() => getToxinMap(), []);
  const venomTypeMap = useMemo(() => getVenomTypeMap(), []);
  const antivenomMap = useMemo(() => getAntivenomMap(), []);

  const compared = useMemo(
    () =>
      selectedSlugs
        .map((slug) => DATASET.species.find((s) => s.slug === slug))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [selectedSlugs]
  );

  const updateSlugs = (next: string[]) => {
    setSelectedSlugs(next);
    setParams(next.length ? { ids: next.join(',') } : {}, { replace: true });
  };

  const addSpecies = () => {
    if (!picker || selectedSlugs.includes(picker) || selectedSlugs.length >= 4) return;
    updateSlugs([...selectedSlugs, picker]);
    setPicker('');
  };

  const allToxins = useMemo(() => {
    const ids = new Set<string>();
    compared.forEach((s) => s.toxinFamilyIds.forEach((id) => ids.add(id)));
    return Array.from(ids);
  }, [compared]);

  return (
    <div className="space-y-6">
      <section className="kb-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold m-0">Side-by-Side Species Comparison</h1>
            <p className="text-sm m-0 mt-1" style={{ color: 'var(--mute)' }}>
              Compare up to 4 venomous species across toxin families, venom types, regions, completeness, and antivenom coverage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={picker}
              onChange={(e) => setPicker(e.target.value)}
              className="kb-input text-xs py-1.5 px-2.5"
              aria-label="Choose species to add"
              disabled={selectedSlugs.length >= 4}
            >
              <option value="">Add species ({selectedSlugs.length}/4)…</option>
              {DATASET.species
                .filter((s) => !selectedSlugs.includes(s.slug))
                .map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.scientificName} ({s.commonNames[0]})
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={addSpecies}
              disabled={!picker || selectedSlugs.length >= 4}
              className="kb-btn kb-btn-primary text-xs disabled:opacity-50"
            >
              <Plus size={13} /> Add
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {compared.map((s) => (
            <span
              key={s.slug}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
              style={{ background: 'var(--acc2)', color: 'var(--acc)' }}
            >
              <i>{s.scientificName}</i>
              <button
                type="button"
                onClick={() => updateSlugs(selectedSlugs.filter((x) => x !== s.slug))}
                className="border-0 bg-transparent p-0 cursor-pointer inline-flex"
                style={{ color: 'var(--acc)' }}
                aria-label={`Remove ${s.scientificName}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      </section>

      {compared.length === 0 ? (
        <div className="kb-card p-10 text-center text-sm" style={{ color: 'var(--mute)' }}>
          Select at least one species above to begin comparing profiles.
        </div>
      ) : (
        <section className="kb-card overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr style={{ borderBottom: '2px solid var(--line)' }}>
                <th className="text-left p-4 w-44 text-xs uppercase tracking-wide" style={{ color: 'var(--mute)' }}>
                  Attribute
                </th>
                {compared.map((s) => (
                  <th key={s.id} className="text-left p-4 align-top">
                    <Link
                      to={`/species/${s.slug}`}
                      className="text-base font-bold italic no-underline hover:underline block"
                      style={{ color: 'var(--ink)' }}
                    >
                      {s.scientificName}
                    </Link>
                    <span className="text-xs font-normal" style={{ color: 'var(--mute)' }}>
                      {s.commonNames[0]}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Family &amp; WHO Cat</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      <span className={getFamilyClass(s.taxonomy.family)}>{s.taxonomy.family}</span>
                      <span className="kb-tag kb-tag-plain">Cat {s.taxonomy.whoCategory}</span>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Venom Types</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {s.primaryVenomTypes.map((vt) => (
                        <span key={vt} className={getVenomTypeClass(venomTypeMap.get(vt)?.colorToken ?? '')}>
                          {venomTypeMap.get(vt)?.shortLabel ?? vt}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Regions</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4 text-xs">{s.regions.join(', ')}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Antivenom Status</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4 text-xs space-y-1">
                    <span
                      className={
                        s.antivenom.hasEffectiveAntivenom === 'yes'
                          ? 'kb-tag'
                          : s.antivenom.hasEffectiveAntivenom === 'no'
                          ? 'kb-tag kb-tag-danger'
                          : 'kb-tag kb-tag-warn'
                      }
                    >
                      {s.antivenom.hasEffectiveAntivenom === 'yes'
                        ? 'Effective'
                        : s.antivenom.hasEffectiveAntivenom === 'no'
                        ? 'No effective AV'
                        : 'Partial / gaps'}
                    </span>
                    <div style={{ color: 'var(--mute)' }}>
                      {s.antivenom.coveredByIds.length
                        ? s.antivenom.coveredByIds.map((id) => antivenomMap.get(id)?.name ?? id).join('; ')
                        : 'None listed'}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Completeness / Refs</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4 text-xs">
                    <strong>{s.completeness.score}%</strong> · {s.verifiedRefCount}/{s.totalRefCount} verified
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-semibold" style={{ color: 'var(--mute)' }}>Genome</td>
                {compared.map((s) => (
                  <td key={s.id} className="p-4 text-xs">
                    {s.genome ? `${s.genome.assemblyStatus ?? 'Available'}` : 'Not yet documented'}
                  </td>
                ))}
              </tr>
              {/* Toxin presence matrix */}
              <tr style={{ background: 'var(--surface-alt)' }}>
                <td colSpan={compared.length + 1} className="px-4 py-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--mute)' }}>
                  Toxin Family Matrix
                </td>
              </tr>
              {allToxins.map((tfId) => {
                const tf = toxinMap.get(tfId);
                return (
                  <tr key={tfId}>
                    <td className="p-3.5 text-xs font-semibold">
                      {tf?.shortName ?? tfId}
                      <span className="block font-normal text-[11px]" style={{ color: 'var(--mute)' }}>
                        {tf?.name}
                      </span>
                    </td>
                    {compared.map((s) => {
                      const has = s.toxinFamilyIds.includes(tfId);
                      const quant = s.quantified.find((q) => q.toxinFamilyId === tfId);
                      const qText = quant
                        ? quant.percentage !== undefined
                          ? `${quant.percentage}%`
                          : `${quant.minPct ?? '?'}–${quant.maxPct ?? '?'}%`
                        : null;
                      return (
                        <td key={s.id} className="p-3.5 text-xs">
                          {has ? (
                            <span className="kb-tag">
                              ✓ Present{qText ? ` (${qText})` : ''}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--mute)' }}>—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
