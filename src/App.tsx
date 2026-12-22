import { HashRouter, Route, Routes } from 'react-router-dom';
import { AtlasProviders } from '@/providers';
import { Layout } from '@/components/Layout';
import { OverviewPage } from '@/pages/OverviewPage';
import { ExplorerPage } from '@/pages/ExplorerPage';
import { SpeciesDetailPage } from '@/pages/SpeciesDetailPage';
import { ComparePage } from '@/pages/ComparePage';
import { ToxinsPage } from '@/pages/ToxinsPage';
import { AntivenomsPage } from '@/pages/AntivenomsPage';
import { SourcesPage } from '@/pages/SourcesPage';
import { ContributePage } from '@/pages/ContributePage';

export default function App() {
  return (
    <AtlasProviders>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<OverviewPage />} />
            <Route path="explorer" element={<ExplorerPage />} />
            <Route path="species/:slug" element={<SpeciesDetailPage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="toxins" element={<ToxinsPage />} />
            <Route path="antivenoms" element={<AntivenomsPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="contribute" element={<ContributePage />} />
          </Route>
        </Routes>
      </HashRouter>
    </AtlasProviders>
  );
}
