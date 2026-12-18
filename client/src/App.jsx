import { Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ToastProvider';
import SiteLayout from './layouts/SiteLayout';
import HomePage from './pages/HomePage';
import WorkspacePage from './pages/WorkspacePage';
import ProjectsPage from './pages/ProjectsPage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/workspace" element={<WorkspacePage />} />
      </Routes>
    </ToastProvider>
  );
}
