import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { scrollToSection } from '@/utils/scrollToSection.js';

function AppLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = setTimeout(() => {
        scrollToSection(targetId, { behavior: 'smooth', updateHash: false });
      }, 90);
      return () => clearTimeout(timer);
    }

    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return undefined;
  }, [pathname, hash]);

  return (
    <div className="flex min-h-svh flex-col bg-obsidian text-soft-white">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default AppLayout;
