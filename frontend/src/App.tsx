import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Preloader } from './components/Preloader';
import { Hero } from './components/Hero';
import { Security } from './components/Security';
import { Results } from './components/Results';
import { Footer } from './components/Footer';
import { AppLayout } from './components/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Workflows } from './pages/Workflows';
import { Sanctions } from './pages/Sanctions';
import { Transfers } from './pages/Transfers';
import { VaultPage } from './pages/VaultPage';
import { Risk } from './pages/Risk';
import { Admin } from './pages/Admin';
import { Architecture } from './pages/Architecture';

function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/30 flex justify-center">
      <div className="w-full max-w-[1600px] flex min-h-screen border-x border-grid border-white/15">
        {/* Left Sidebar */}
        <div className="hidden md:block w-12 lg:w-20 border-r border-grid border-white/15 bg-hatch-pattern shrink-0"></div>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          <Hero />
          <Security />
          <Results />
          <Footer />
        </main>

        {/* Right Sidebar */}
        <div className="hidden md:block w-12 lg:w-20 border-l border-grid border-white/15 bg-hatch-pattern shrink-0"></div>
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        {loading && <Preloader onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {!loading && (
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/sanctions" element={<Sanctions />} />
            <Route path="/transfers" element={<Transfers />} />
            <Route path="/vault" element={<VaultPage />} />
            <Route path="/risk" element={<Risk />} />
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
