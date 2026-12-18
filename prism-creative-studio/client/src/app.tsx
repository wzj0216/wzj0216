import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Skeleton } from '@client/src/components/ui/skeleton';

import Layout from './components/Layout';
import HomePage from './pages/home';
import NotFound from './pages/NotFound/NotFound';

const ImageStudioPage = lazy(() => import('./pages/studio-image'));
const VideoStudioPage = lazy(() => import('./pages/studio-video'));
const ComicListPage = lazy(() => import('./pages/comic-list'));
const ComicDetailPage = lazy(() => import('./pages/comic-detail'));
const MusicStudioPage = lazy(() => import('./pages/studio-music'));
const VoiceoverStudioPage = lazy(() => import('./pages/studio-voiceover'));
const NovelListPage = lazy(() => import('./pages/novel-list'));
const NovelDetailPage = lazy(() => import('./pages/novel-detail'));
const TemplatesPage = lazy(() => import('./pages/templates'));
const MaterialsPage = lazy(() => import('./pages/materials'));
const LibraryPage = lazy(() => import('./pages/library'));
const ProjectsPage = lazy(() => import('./pages/projects'));

const PageFallback = () => (
  <div className="space-y-4 p-2">
    <Skeleton className="h-7 w-40" />
    <Skeleton className="h-4 w-72" />
    <Skeleton className="h-56 w-full rounded-xl" />
  </div>
);

const page = (node: ReactNode) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

const RoutesComponent = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="studio/image" element={page(<ImageStudioPage />)} />
        <Route path="studio/video" element={page(<VideoStudioPage />)} />
        <Route path="studio/comic" element={page(<ComicListPage />)} />
        <Route path="studio/comic/:id" element={page(<ComicDetailPage />)} />
        <Route path="studio/music" element={page(<MusicStudioPage />)} />
        <Route path="studio/voiceover" element={page(<VoiceoverStudioPage />)} />
        <Route path="studio/novel" element={page(<NovelListPage />)} />
        <Route path="studio/novel/:id" element={page(<NovelDetailPage />)} />
        <Route path="templates" element={page(<TemplatesPage />)} />
        <Route path="materials" element={page(<MaterialsPage />)} />
        <Route path="library" element={page(<LibraryPage />)} />
        <Route path="projects" element={page(<ProjectsPage />)} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default RoutesComponent;
