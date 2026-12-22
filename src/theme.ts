import { defineTheme } from '@astryxdesign/core/theme';
import { stoneTheme } from '@astryxdesign/theme-stone/built';

/**
 * "Specimen Atlas" theme — bone-paper surfaces, ink text, one serpent-green
 * accent, a scholarly serif for headings and Latin binomials, a technical
 * sans for UI copy, and a mono face for identifiers and counts.
 */
export const venomTheme = defineTheme({
  name: 'venom-atlas',
  extends: stoneTheme,

  typography: {
    scale: { base: 15, ratio: 1.22 },
    body: {
      family: 'IBM Plex Sans',
      fallbacks: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    heading: {
      family: 'Newsreader',
      fallbacks: 'Georgia, "Times New Roman", serif',
      weight: 'medium',
      weights: { 1: 'medium', 2: 'medium', 3: 'semibold', 4: 'semibold', 5: 'semibold', 6: 'semibold' },
    },
    code: {
      family: 'IBM Plex Mono',
      fallbacks: '"SF Mono", Monaco, Consolas, monospace',
    },
  },

  motion: { fast: 150, medium: 320, slow: 700, ratio: 0.75 },
  radius: { base: 2, multiplier: 1 },

  tokens: {
    // Paper & ink (light) / night & bone (dark)
    '--color-background-body': ['#f2eee2', '#0f1411'],
    '--color-background-surface': ['#faf7ee', '#161d18'],
    '--color-background-card': ['#fdfbf5', '#1a221c'],
    '--color-background-popover': ['#fdfbf5', '#1e2721'],
    '--color-background-muted': ['#e9e3d3', '#222b24'],
    '--color-background-inverted': ['#17211c', '#ede8da'],

    '--color-text-primary': ['#18211c', '#ede9dc'],
    '--color-text-secondary': ['#566055', '#a4ad9f'],
    '--color-text-disabled': ['#a3a392', '#5b665d'],
    '--color-text-accent': ['#1c5b45', '#82d9b4'],

    '--color-icon-primary': ['#18211c', '#ede9dc'],
    '--color-icon-secondary': ['#6c7468', '#8d978a'],
    '--color-icon-accent': ['#1c5b45', '#82d9b4'],
    '--color-icon-disabled': ['#a3a392', '#5b665d'],

    '--color-accent': ['#1c5b45', '#82d9b4'],
    '--color-accent-muted': ['#1c5b4514', '#82d9b41f'],
    '--color-on-accent': ['#fdfbf5', '#0e1a14'],

    '--color-border': ['#d3cab4', '#2c372f'],
    '--color-border-emphasized': ['#8a8873', '#5b6b60'],

    '--color-success': ['#2a6448', '#8fd9b6'],
    '--color-success-muted': ['#dce9d9', '#1e3a2b'],
    '--color-on-success': ['#1b4730', '#d9f2e6'],
    '--color-warning': ['#7a5210', '#ebc571'],
    '--color-warning-muted': ['#f4e4c0', '#3a2d12'],
    '--color-on-warning': ['#5a3c0a', '#f7e6c2'],
    '--color-error': ['#8e2a22', '#f0a197'],
    '--color-error-muted': ['#f5dcd6', '#3e1d19'],
    '--color-on-error': ['#6e1f19', '#fbdcd6'],

    '--color-neutral': ['#18211c0f', '#ede9dc1a'],
    '--color-overlay': ['#18211c80', '#0b100ccc'],
    '--color-overlay-hover': ['#18211c0d', '#ede9dc0d'],
    '--color-overlay-pressed': ['#18211c1a', '#ede9dc1a'],
    '--color-shadow': ['#18211c14', '#00000059'],
    '--color-skeleton': ['#ddd5c2', '#3a463e'],
    '--color-on-dark': '#f8f5ec',
    '--color-on-light': ['#18211c', '#ede9dc'],
  },

  components: {
    // The base preset paints progress fills as pastels; the atlas uses full
    // ink-strength accents so a thin 4px rule reads at a glance.
    'progress-bar-fill': {
      'variant:accent': { backgroundColor: 'var(--color-accent)' },
      'variant:success': { backgroundColor: 'var(--color-success)' },
      'variant:warning': { backgroundColor: 'var(--color-warning)' },
      'variant:error': { backgroundColor: 'var(--color-error)' },
    },
  },
});
