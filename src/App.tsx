import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Toast } from './components/ui/Toast';
import { AboutPage } from './pages/AboutPage';
import { DesignsPage } from './pages/DesignsPage';
import { HomePage } from './pages/HomePage';
import { StudioPage } from './pages/StudioPage';
import { useStudioStore } from './store/useStudioStore';

export const AppRoutes: React.FC = () => {
  const hydrateDesigns = useStudioStore((s) => s.hydrateDesigns);

  useEffect(() => {
    void hydrateDesigns();
  }, [hydrateDesigns]);

  return (
    <div className="flex min-h-screen flex-col bg-[#08080b] text-zinc-100">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/designs" element={<DesignsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
