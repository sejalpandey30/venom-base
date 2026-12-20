import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { SpeciesRecordSchema, VenomGroupIdSchema } from '../src/schemas/index.ts';

const ROOT = path.resolve(import.meta.dirname, '..');

function folderForGroup(group: string): string {
  const map: Record<string, string> = {
    snake: 'snakes',
    spider: 'spiders',
    scorpion: 'scorpions',
    cone_snail: 'cone-snails',
    jellyfish: 'jellyfish',
    cephalopod: 'cephalopods',
    lizard: 'lizards',
    amphibian: 'amphibians',
    hymenoptera: 'hymenoptera',
  };
  return map[group] ?? `${group}s`;
}

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    console.log('\n=== Venom Knowledge Base — Add Species Scaffold ===\n');
    const scientificName = (await rl.question('Scientific name (e.g. Atrax robustus): ')).trim();
    const commonName = (await rl.question('Common name (e.g. Sydney funnel-web spider): ')).trim();
    const groupInput = (await rl.question('Venom group (snake/spider/scorpion/cone_snail/jellyfish/cephalopod/lizard/amphibian/hymenoptera): ')).trim();
    const family = (await rl.question('Taxonomic family (e.g. Atracidae): ')).trim();
    const region = (await rl.question('Primary region(s), comma-separated (e.g. Australia): ')).trim();
    const venomType = (await rl.question('Primary venom type(s), comma-separated (e.g. neurotoxic): ')).trim();
    const toxin = (await rl.question('Toxin family ID(s), comma-separated (e.g. ICK): ')).trim();

    const parsedGroup = VenomGroupIdSchema.safeParse(groupInput);
    if (!parsedGroup.success) {
      throw new Error(`Invalid venom group: "${groupInput}"`);
    }

    const parts = scientificName.split(/\s+/);
    const genus = parts[0] ?? 'Genus';
    const species = parts[1] ?? 'species';
    const slug = scientificName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const id = `${genus[0].toLowerCase()}_${species.toLowerCase()}`.replace(/[^a-z0-9_]/g, '');

    const today = new Date().toISOString().slice(0, 10);
    const record = {
      id,
      slug,
      scientificName,
      commonNames: [commonName || scientificName],
      venomGroup: parsedGroup.data,
      taxonomy: {
        kingdom: 'Animalia',
        phylum: parsedGroup.data === 'snake' || parsedGroup.data === 'lizard' || parsedGroup.data === 'amphibian' ? 'Chordata' : 'Arthropoda',
        class: parsedGroup.data === 'snake' || parsedGroup.data === 'lizard' ? 'Reptilia' : 'Unknown',
        order: parsedGroup.data === 'snake' || parsedGroup.data === 'lizard' ? 'Squamata' : 'Unknown',
        family: family || 'Unknown',
        genus,
        species,
        subspecies: [],
        whoCategory: 'not_applicable' as const,
      },
      regions: region.split(',').map((s) => s.trim()).filter(Boolean),
      primaryVenomTypes: venomType.split(',').map((s) => s.trim()).filter(Boolean),
      toxinFamilyIds: toxin.split(',').map((s) => s.trim()).filter(Boolean),
      summary: `TODO: Summarize medical importance and venom profile of ${scientificName}.`,
      distribution: {
        text: `TODO: Document distribution and studied populations of ${scientificName}.`,
        refIds: [],
      },
      composition: [
        {
          population: 'TBD',
          finding: 'TODO: Add literature-verified venom composition finding.',
          refIds: ['REPLACE_WITH_REF_ID'],
        },
      ],
      quantified: [],
      antivenom: {
        coveredByIds: [],
        notes: [],
        hasEffectiveAntivenom: 'unknown' as const,
      },
      notableToxins: [],
      paperRefs: [{ label: 'S1', refId: 'REPLACE_WITH_REF_ID' }],
      externalLinks: [],
      lastUpdated: today,
    };

    const checked = SpeciesRecordSchema.safeParse(record);
    if (!checked.success) {
      console.error('Generated record had validation errors:', checked.error.format());
      process.exit(1);
    }

    const dir = path.join(ROOT, 'data', 'species', folderForGroup(parsedGroup.data));
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, `${slug}.json`);
    if (fs.existsSync(outPath)) {
      throw new Error(`File already exists: ${outPath}`);
    }
    fs.writeFileSync(outPath, JSON.stringify(checked.data, null, 2) + '\n', 'utf-8');
    console.log(`\nCreated ${outPath}`);
    console.log('Next steps:');
    console.log('  1. Add cited paper(s) to data/references.json and replace REPLACE_WITH_REF_ID.');
    console.log('  2. Fill summary, distribution, composition, clinical, and antivenom sections.');
    console.log('  3. Run `npm run validate && npm run build`.');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
