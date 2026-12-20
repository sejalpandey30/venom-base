import { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import type { CompiledSpecies, Region } from '@/schemas';

interface WorldMapProps {
  species: CompiledSpecies[];
  regions: Region[];
  highlightRegionLabels?: string[];
  compact?: boolean;
  onSelectRegion?: (label: string) => void;
}

export function WorldMap({
  species,
  regions,
  highlightRegionLabels,
  compact = false,
  onSelectRegion,
}: WorldMapProps) {
  const width = 860;
  const height = compact ? 320 : 410;

  const { countries, pathGen, countsByIso, regionMarkers } = useMemo(() => {
    const topo = worldData as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const projection = geoNaturalEarth1().fitSize([width - 16, height - 16], geo);
    projection.translate([width / 2, height / 2 + 8]);
    const pathGenerator = geoPath(projection);

    const regionMap = new Map(regions.map((r) => [r.label.toLowerCase(), r]));
    const activeSpecies = highlightRegionLabels
      ? species.filter((s) =>
          s.regions.some((r) => highlightRegionLabels.includes(r))
        )
      : species;

    const isoCounts = new Map<string, number>();
    const markerCounts = new Map<string, { region: Region; count: number; names: string[] }>();

    const relevantRegions = highlightRegionLabels ?? Array.from(new Set(activeSpecies.flatMap((s) => s.regions)));

    for (const label of relevantRegions) {
      const reg = regionMap.get(label.toLowerCase());
      if (!reg) continue;
      const matchingSpecies = species.filter((s) => s.regions.includes(label));
      if (!matchingSpecies.length && !highlightRegionLabels) continue;

      for (const code of reg.isoNumericCodes) {
        const prev = isoCounts.get(code) ?? 0;
        isoCounts.set(code, Math.max(prev, matchingSpecies.length));
      }

      if (reg.centroid) {
        const existing = markerCounts.get(reg.id);
        if (!existing) {
          markerCounts.set(reg.id, {
            region: reg,
            count: highlightRegionLabels ? 1 : matchingSpecies.length,
            names: matchingSpecies.map((s) => s.scientificName),
          });
        }
      }
    }

    const projectedMarkers = Array.from(markerCounts.values())
      .map((m) => {
        const coords = m.region.centroid ? projection(m.region.centroid) : null;
        return coords ? { ...m, x: coords[0], y: coords[1] } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return {
      countries: geo.features,
      pathGen: pathGenerator,
      countsByIso: isoCounts,
      regionMarkers: projectedMarkers,
    };
  }, [species, regions, highlightRegionLabels, width, height]);

  const getFill = (iso: string | number | undefined) => {
    const key = String(iso ?? '').padStart(3, '0');
    const count = countsByIso.get(key) ?? 0;
    if (count === 0) return 'var(--surface-alt)';
    if (highlightRegionLabels) return 'var(--acc)';
    if (count >= 5) return '#0b5744';
    if (count >= 3) return '#0f6e56';
    if (count >= 2) return '#3ea081';
    return '#88ceb7';
  };

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Global distribution map of documented venomous species"
      >
        <rect width={width} height={height} fill="transparent" />
        <g>
          {countries.map((f, idx) => {
            const iso = String(f.id ?? idx);
            const d = pathGen(f) ?? '';
            const count = countsByIso.get(iso.padStart(3, '0')) ?? 0;
            return (
              <path
                key={iso}
                d={d}
                fill={getFill(f.id)}
                stroke="var(--line)"
                strokeWidth={0.5}
                className="transition-colors duration-150"
              >
                {count > 0 && (
                  <title>{`${(f.properties as { name?: string })?.name ?? 'Region'}: ${highlightRegionLabels ? 'present' : `${count} documented species`}`}</title>
                )}
              </path>
            );
          })}
        </g>
        {!highlightRegionLabels && (
          <g>
            {regionMarkers.map((m) => (
              <g
                key={m.region.id}
                transform={`translate(${m.x}, ${m.y})`}
                className={onSelectRegion ? 'cursor-pointer' : undefined}
                onClick={() => onSelectRegion?.(m.region.label)}
              >
                <circle
                  r={Math.min(13, 4.5 + m.count * 1.1)}
                  fill="var(--acc)"
                  fillOpacity={0.28}
                  stroke="var(--surface)"
                  strokeWidth={1}
                />
                <circle r={3} fill="var(--acc)" />
                <title>{`${m.region.label}: ${m.count} species (${m.names.slice(0, 4).join(', ')}${m.names.length > 4 ? '…' : ''})`}</title>
              </g>
            ))}
          </g>
        )}
      </svg>
      {!highlightRegionLabels && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mt-2" style={{ color: 'var(--mute)' }}>
          <span>Click any marker to filter the Explorer by that region.</span>
          <div className="flex items-center gap-2">
            <span>Species density:</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#88ceb7' }} />1</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#3ea081' }} />2</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#0f6e56' }} />3–4</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#0b5744' }} />5+</span>
          </div>
        </div>
      )}
    </div>
  );
}
