import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { DATASET, getVenomTypeClass } from '@/lib/dataset';

export function ToxinsPage() {
  const { toxinFamilies, venomTypes, species } = DATASET;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold m-0">Toxin Families &amp; Venom Types</h1>
          <p className="text-sm m-0 mt-1" style={{ color: 'var(--mute)' }}>
            Mechanistic reference linking protein/peptide families and clinical envenoming syndromes directly to profiled species. Includes starter scaffolds for spiders, scorpions, and cone snails.
          </p>
        </div>

        {/* Venom Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {venomTypes.map((vt) => {
            const count = species.filter((s) => s.primaryVenomTypes.includes(vt.id)).length;
            return (
              <div key={vt.id} className="kb-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={getVenomTypeClass(vt.colorToken)}>{vt.label}</span>
                  <Link
                    to={`/explorer?venom=${encodeURIComponent(vt.id)}`}
                    className="text-xs no-underline hover:underline"
                  >
                    {count} species →
                  </Link>
                </div>
                <p className="text-xs m-0 leading-relaxed" style={{ color: 'var(--mute)' }}>
                  {vt.description}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {vt.clinicalHallmarks.map((h) => (
                    <span key={h} className="text-[11px] px-2 py-0.5 rounded border" style={{ borderColor: 'var(--line)' }}>
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold m-0">Toxin Family Encyclopedia ({toxinFamilies.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {toxinFamilies.map((tf) => {
            const matching = species.filter((s) => s.toxinFamilyIds.includes(tf.id));
            return (
              <article key={tf.id} id={tf.id} className="kb-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold m-0">{tf.name}</h3>
                      <span className="kb-tag">{tf.shortName}</span>
                      <span className="kb-tag kb-tag-plain capitalize">{tf.category.replace('_', ' ')}</span>
                    </div>
                    {tf.typicalMassKda && (
                      <div className="text-xs mt-0.5" style={{ color: 'var(--mute)' }}>
                        Typical mass: {tf.typicalMassKda}
                      </div>
                    )}
                  </div>
                  {tf.venomZoneUrl && (
                    <a
                      href={tf.venomZoneUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kb-btn text-xs py-1 px-2 no-underline"
                    >
                      VenomZone <ExternalLink size={11} />
                    </a>
                  )}
                </div>

                <p className="text-sm m-0 leading-relaxed">{tf.mechanism}</p>

                <div className="flex flex-wrap gap-1.5">
                  {tf.primaryEffects.map((e) => (
                    <span key={e} className="kb-tag kb-tag-plain">{e}</span>
                  ))}
                </div>

                <div className="text-xs pt-2 border-t flex flex-wrap items-center gap-1.5" style={{ borderColor: 'var(--line)' }}>
                  <span className="font-semibold" style={{ color: 'var(--mute)' }}>
                    Taxa: {tf.venomGroups.join(', ')} ·
                  </span>
                  {matching.length > 0 ? (
                    matching.slice(0, 8).map((s) => (
                      <Link key={s.id} to={`/species/${s.slug}`} className="italic no-underline hover:underline">
                        {s.scientificName}
                      </Link>
                    ))
                  ) : (
                    <span style={{ color: 'var(--mute)' }}>Ready for future non-snake species</span>
                  )}
                  {matching.length > 8 && (
                    <span style={{ color: 'var(--mute)' }}>+{matching.length - 8} more</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
