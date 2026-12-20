import { useMemo, useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { DATASET } from '@/lib/dataset';
import { SpeciesRecordSchema } from '@/schemas';
import { triggerDownload } from '@/lib/export';

export function ContributePage() {
  const [scientificName, setScientificName] = useState('');
  const [commonName, setCommonName] = useState('');
  const [venomGroup, setVenomGroup] = useState('spider');
  const [family, setFamily] = useState('');
  const [regions, setRegions] = useState('');
  const [venomTypes, setVenomTypes] = useState('neurotoxic');
  const [toxins, setToxins] = useState('ICK');
  const [summary, setSummary] = useState('');
  const [distribution, setDistribution] = useState('');
  const [compPop, setCompPop] = useState('');
  const [compFinding, setCompFinding] = useState('');
  const [refId, setRefId] = useState('ref_new_study');
  const [avStatus, setAvStatus] = useState<'yes' | 'partial' | 'no' | 'unknown'>('unknown');
  const [copied, setCopied] = useState(false);

  const generated = useMemo(() => {
    const cleanSci = scientificName.trim() || 'Genus species';
    const parts = cleanSci.split(/\s+/);
    const genus = parts[0] || 'Genus';
    const species = parts[1] || 'species';
    const slug = cleanSci.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'genus-species';
    const id = `${genus[0]?.toLowerCase() ?? 'g'}_${species.toLowerCase()}`.replace(/[^a-z0-9_]/g, '');

    const record = {
      id,
      slug,
      scientificName: cleanSci,
      commonNames: [commonName.trim() || 'Common name'],
      venomGroup,
      taxonomy: {
        kingdom: 'Animalia',
        phylum: ['snake', 'lizard', 'amphibian', 'fish'].includes(venomGroup) ? 'Chordata' : 'Arthropoda',
        class: ['snake', 'lizard'].includes(venomGroup) ? 'Reptilia' : venomGroup === 'spider' || venomGroup === 'scorpion' ? 'Arachnida' : 'Unknown',
        order: ['snake', 'lizard'].includes(venomGroup) ? 'Squamata' : 'Unknown',
        family: family.trim() || 'FamilyName',
        genus,
        species,
        subspecies: [],
        whoCategory: 'not_applicable' as const,
      },
      regions: regions.split(',').map((s) => s.trim()).filter(Boolean).length
        ? regions.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Region'],
      primaryVenomTypes: venomTypes.split(',').map((s) => s.trim()).filter(Boolean),
      toxinFamilyIds: toxins.split(',').map((s) => s.trim()).filter(Boolean),
      summary: summary.trim() || `Concise overview of medical importance and venom profile for ${cleanSci}.`,
      distribution: {
        text: distribution.trim() || `Known geographic range of ${cleanSci}.`,
        refIds: refId.trim() ? [refId.trim()] : [],
      },
      composition: [
        {
          population: compPop.trim() || 'Primary study',
          finding: compFinding.trim() || 'Key proteomic or transcriptomic finding paraphrased from cited paper.',
          refIds: refId.trim() ? [refId.trim()] : ['ref_id'],
        },
      ],
      quantified: [],
      antivenom: {
        coveredByIds: [],
        notes: [],
        hasEffectiveAntivenom: avStatus,
      },
      notableToxins: [],
      paperRefs: [{ label: 'S1', refId: refId.trim() || 'ref_id' }],
      externalLinks: [],
      lastUpdated: new Date().toISOString().slice(0, 10),
    };

    const validation = SpeciesRecordSchema.safeParse(record);
    const groupMeta = DATASET.venomGroups.find((g) => g.id === venomGroup);
    const filePath = `data/species/${groupMeta?.folder ?? venomGroup}/${slug}.json`;
    return { json: JSON.stringify(record, null, 2), validation, filePath, slug };
  }, [scientificName, commonName, venomGroup, family, regions, venomTypes, toxins, summary, distribution, compPop, compFinding, refId, avStatus]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated.json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      triggerDownload(`${generated.slug}.json`, generated.json, 'application/json');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold m-0">Add a New Species (Extensible Studio)</h1>
        <p className="text-sm m-0 mt-1" style={{ color: 'var(--mute)' }}>
          Build a schema-validated JSON record for any venomous taxon (snakes, spiders, scorpions, cone snails, jellyfish, cephalopods, lizards, amphibians, or insects). Drop the file into the suggested repository folder and run <code>npm run validate &amp;&amp; npm run build</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Form */}
        <form className="kb-card p-5 space-y-3.5" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Scientific name
              <input value={scientificName} onChange={(e) => setScientificName(e.target.value)} placeholder="e.g. Atrax robustus" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
            <label className="block text-xs font-semibold">
              Common name
              <input value={commonName} onChange={(e) => setCommonName(e.target.value)} placeholder="e.g. Sydney funnel-web spider" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Venom taxon group
              <select value={venomGroup} onChange={(e) => setVenomGroup(e.target.value)} className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal">
                {DATASET.venomGroups.map((g) => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold">
              Taxonomic family
              <input value={family} onChange={(e) => setFamily(e.target.value)} placeholder="e.g. Atracidae" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Regions (comma-separated)
              <input value={regions} onChange={(e) => setRegions(e.target.value)} placeholder="e.g. Australia" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
            <label className="block text-xs font-semibold">
              Antivenom status
              <select value={avStatus} onChange={(e) => setAvStatus(e.target.value as typeof avStatus)} className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal">
                <option value="yes">Effective AV available</option>
                <option value="partial">Partial / regional gaps</option>
                <option value="no">No effective AV</option>
                <option value="unknown">Unknown / not documented</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Venom types (IDs, comma-separated)
              <input value={venomTypes} onChange={(e) => setVenomTypes(e.target.value)} placeholder="neurotoxic, cytotoxic" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
            <label className="block text-xs font-semibold">
              Toxin families (IDs, comma-separated)
              <input value={toxins} onChange={(e) => setToxins(e.target.value)} placeholder="ICK, PLA2, Conotoxin" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
          </div>

          <label className="block text-xs font-semibold">
            Summary
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} placeholder="Medical importance and dominant venom effects..." className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
          </label>

          <label className="block text-xs font-semibold">
            Distribution
            <textarea value={distribution} onChange={(e) => setDistribution(e.target.value)} rows={2} placeholder="Geographic range and studied populations..." className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Composition population
              <input value={compPop} onChange={(e) => setCompPop(e.target.value)} placeholder="e.g. Eastern Australia" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
            <label className="block text-xs font-semibold">
              Reference ID (in references.json)
              <input value={refId} onChange={(e) => setRefId(e.target.value)} placeholder="e.g. pmid_12345678" className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
            </label>
          </div>

          <label className="block text-xs font-semibold">
            Composition finding
            <textarea value={compFinding} onChange={(e) => setCompFinding(e.target.value)} rows={2} placeholder="Key proteomic/transcriptomic finding..." className="kb-input w-full mt-1 px-3 py-2 text-sm font-normal" />
          </label>
        </form>

        {/* Live Output */}
        <div className="space-y-4">
          <div className="kb-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono" style={{ color: 'var(--mute)' }}>
                Target path: <strong style={{ color: 'var(--ink)' }}>{generated.filePath}</strong>
              </div>
              <span className={generated.validation.success ? 'kb-tag' : 'kb-tag kb-tag-danger'}>
                {generated.validation.success ? '✓ Zod Schema Valid' : '✗ Schema Error'}
              </span>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={handleCopy} className="kb-btn kb-btn-primary text-xs">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied JSON' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={() => triggerDownload(`${generated.slug}.json`, generated.json, 'application/json')}
                className="kb-btn text-xs"
              >
                <Download size={13} /> Download .json
              </button>
            </div>

            <pre
              className="text-xs p-3.5 rounded-lg overflow-x-auto max-h-96 m-0 border"
              style={{ background: 'var(--surface-alt)', borderColor: 'var(--line)' }}
            >
              {generated.json}
            </pre>
          </div>

          <div className="kb-card p-4 space-y-2 text-xs">
            <div className="font-bold flex items-center gap-1.5">
              <Terminal size={14} style={{ color: 'var(--acc)' }} />
              CLI Workflow for Adding Species
            </div>
            <pre
              className="p-3 rounded-lg overflow-x-auto m-0 border"
              style={{ background: 'var(--surface-alt)', borderColor: 'var(--line)' }}
            >{`npm run add:species   # Interactive JSON scaffold
npm run verify:refs   # Verify new refs via PubMed/Europe PMC/Crossref
npm run validate      # Zod + foreign-key + completeness check
npm run build         # Rebuild dataset index & production app`}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
