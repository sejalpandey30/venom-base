import { describe, expect, it } from 'vitest';
import { expandQueryTerms, splitHighlightParts } from '@/lib/search';
import { speciesToBibTeX, speciesToMarkdown } from '@/lib/export';
import { DATASET } from '@/lib/dataset';
import { validateAll } from '../scripts/validate-data';

describe('search & highlighting utilities', () => {
  it('expands toxin and common-name synonyms', () => {
    expect(expandQueryTerms('three-finger')).toContain('3ftx');
    expect(expandQueryTerms('phospholipase')).toContain('pla2');
    expect(expandQueryTerms('rattlesnake')).toContain('crotalus');
    expect(expandQueryTerms('cone snail')).toContain('conotoxin');
  });

  it('highlights matches safely without breaking HTML special characters', () => {
    const parts = splitHighlightParts('A < B & C > D PLA2 test', ['pla2', 'amp']);
    expect(parts.some((p) => p.match && p.text === 'PLA2')).toBe(true);
    expect(parts.map((p) => p.text).join('')).toBe('A < B & C > D PLA2 test');
  });
});

describe('dataset integrity & export', () => {
  it('passes full schema and foreign-key validation with zero errors', () => {
    const { issues, speciesCount, refCount } = validateAll();
    const errors = issues.filter((i) => i.level === 'error');
    expect(errors).toEqual([]);
    expect(speciesCount).toBeGreaterThanOrEqual(20);
    expect(refCount).toBeGreaterThanOrEqual(70);
  });

  it('has accurate genome citation for Ophiophagus hannah (Vonk et al. 2013, not S3)', () => {
    const kingCobra = DATASET.species.find((s) => s.id === 'o_hannah');
    expect(kingCobra).toBeDefined();
    expect(kingCobra?.genome?.refIds).toContain('pmid_24297900');
    expect(kingCobra?.genome?.refIds).not.toContain('scielo_ohannah_jvatitd');
  });

  it('exports valid Markdown and BibTeX with inline citation labels', () => {
    const naja = DATASET.species.find((s) => s.id === 'naja_naja')!;
    const md = speciesToMarkdown(naja, DATASET.references);
    expect(md).toContain('# *Naja naja*');
    expect(md).toContain('[S3]');
    expect(md.toLowerCase()).toContain('not medical advice');
    expect(md).not.toContain('<i>');
    expect(md).not.toContain('et al..');

    const bib = speciesToBibTeX(naja, DATASET.references);
    expect(bib).toContain('@article{pmid_31907489');
  });
});
