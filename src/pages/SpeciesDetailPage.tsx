import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getSpeciesBySlug } from '@/lib/dataset';
import { SpeciesProfileView } from '@/components/SpeciesProfileView';

export function SpeciesDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const species = slug ? getSpeciesBySlug(slug) : undefined;

  if (!species) {
    return (
      <div className="kb-card p-10 text-center space-y-3">
        <h1 className="text-xl font-bold m-0">Species not found</h1>
        <p className="text-sm m-0" style={{ color: 'var(--mute)' }}>
          No profile matches <code>{slug}</code>.
        </p>
        <Link to="/explorer" className="kb-btn kb-btn-primary no-underline">
          <ArrowLeft size={14} /> Return to Explorer
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/explorer" className="kb-btn no-underline">
          <ArrowLeft size={14} /> Back to Explorer
        </Link>
        <span className="text-xs" style={{ color: 'var(--mute)' }}>
          Last updated: {species.lastUpdated}
        </span>
      </div>
      <SpeciesProfileView species={species} />
    </div>
  );
}
