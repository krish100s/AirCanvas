import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo.jsx';
import Button from '@/components/common/Button.jsx';
import { NAV_LINKS } from '@/constants/content.js';
import { cn } from '@/utils/cn.js';
import {
  getActiveSectionId,
  scrollToSection,
} from '@/utils/scrollToSection.js';

const SECTION_IDS = NAV_LINKS.map((link) => link.sectionId);

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);

      if (location.pathname !== '/') return;
      const nextActive = getActiveSectionId(SECTION_IDS);
      setActiveSection(nextActive);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (event, link) => {
    event.preventDefault();
    const wasMobileOpen = mobileOpen;
    setMobileOpen(false);

    if (location.pathname !== '/') {
      navigate(`/#${link.sectionId}`);
      return;
    }

    const executeScroll = () => {
      const ok = scrollToSection(link.sectionId, {
        behavior: 'smooth',
        updateHash: true,
      });
      if (ok) {
        setActiveSection(link.sectionId);
      }
    };

    // Wait one short frame on mobile so closing the drawer doesn't skew scroll position
    if (wasMobileOpen) {
      requestAnimationFrame(() => setTimeout(executeScroll, 40));
    } else {
      executeScroll();
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'sticky top-0 z-50 w-full border-b transition-colors duration-300',
        scrolled || mobileOpen
          ? 'border-border-subtle bg-obsidian/92 backdrop-blur-md'
          : 'border-transparent bg-obsidian/70 backdrop-blur-sm'
      )}
    >
      <div
        data-nav-bar="true"
        className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >
        <Link
          to="/"
          onClick={(e) => handleNavClick(e, NAV_LINKS[0])}
          aria-label="AirCanvas Home"
          className="rounded-lg transition-transform duration-200 hover:scale-[1.02]"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-border-subtle bg-graphite/65 p-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              location.pathname === '/' && activeSection === link.sectionId;
            return (
              <a
                key={link.sectionId}
                href={link.to}
                onClick={(e) => handleNavClick(e, link)}
                className={cn(
                  'group relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200',
                  isActive
                    ? 'text-soft-white'
                    : 'text-metallic-silver hover:text-soft-white'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-neon-lime/35 bg-obsidian shadow-[0_0_16px_rgba(182,255,59,0.12)]"
                  />
                )}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-1 h-px origin-center scale-x-0 bg-neon-lime/70 transition-transform duration-250 ease-out group-hover:scale-x-100"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-dot"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="h-1.5 w-1.5 rounded-full bg-neon-lime"
                    />
                  )}
                  {link.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <Button
            to="/studio"
            size="sm"
            magnetic
            className="group hidden md:inline-flex"
          >
            Launch Studio
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.5} />
          </Button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-graphite text-soft-white transition-colors hover:border-neon-lime/50 md:hidden cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -60, opacity: 0, scale: 0.8 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.16 }}
                >
                  <X className="h-5 w-5" strokeWidth={2} />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 60, opacity: 0, scale: 0.8 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.16 }}
                >
                  <Menu className="h-5 w-5" strokeWidth={2} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border-subtle bg-obsidian/98 backdrop-blur-md md:hidden"
          >
            <div className="flex flex-col gap-1.5 px-5 py-5">
              {NAV_LINKS.map((link, index) => {
                const isActive =
                  location.pathname === '/' && activeSection === link.sectionId;
                return (
                  <motion.a
                    key={link.sectionId}
                    href={link.to}
                    onClick={(e) => handleNavClick(e, link)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{
                      duration: 0.22,
                      delay: index * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                      isActive
                        ? 'border border-neon-lime/35 bg-graphite text-neon-lime'
                        : 'border border-transparent text-metallic-silver hover:bg-graphite/60 hover:text-soft-white'
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-neon-lime" />
                    )}
                  </motion.a>
                );
              })}

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.22, delay: 0.16 }}
                className="mt-3 border-t border-border-subtle pt-3"
              >
                <Button to="/studio" size="md" className="w-full">
                  Launch Studio
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
                </Button>
              </motion.div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default Navbar;
