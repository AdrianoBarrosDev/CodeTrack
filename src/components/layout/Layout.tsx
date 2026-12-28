import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ToastContainer } from '../ui/Toast';
import { AddProblemModal } from '../../modals/AddProblemModal';
import { ReviewModal } from '../../modals/ReviewModal';
import { GlobalSearchModal } from '../../modals/GlobalSearchModal';
import { useApp } from '../../contexts/AppContext';

export const Layout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { openSearch } = useApp();

  // Rola automaticamente para o topo ao trocar de rota e fecha menu mobile
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setMobileMenuOpen(false);
  }, [pathname]);

  // Atalho global Cmd+K / Ctrl+K para abrir busca
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSearch]);

  return (
    <div className="flex min-h-screen bg-background-alt text-text-main font-sans">
      {/* Sidebar Desktop */}
      <div className="hidden lg:block w-[236px] shrink-0">
        <Sidebar />
      </div>

      {/* Sidebar Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 w-[236px] h-full bg-surface shadow-modal">
            <Sidebar isMobile />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)} />

        <main className="flex-1 px-4 sm:px-7 py-6 sm:py-7 pb-14 max-w-[1180px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Modals and Toasts */}
      <AddProblemModal />
      <ReviewModal />
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};
