import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo.jsx';
import { NAV_LINKS } from '@/constants/content.js';
import { APP_META } from '@/constants/theme.js';
import { scrollToSection } from '@/utils/scrollToSection.js';

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLinkClick = (event, link) => {
    event.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${link.sectionId}`);
      return;
    }
    scrollToSection(link.sectionId, { behavior: 'smooth', updateHash: true });
  };

  return (
    <footer className="border-t border-border-subtle bg-obsidian">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-10 md:flex-row md:items-start"
        >
          {/* Brand */}
          <div className="max-w-sm">
            <Link
              to="/"
              onClick={(e) => handleLinkClick(e, NAV_LINKS[0])}
              aria-label="AirCanvas Home"
              className="inline-flex rounded-lg transition-transform duration-200 hover:scale-[1.02]"
            >
              <BrandLogo />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-metallic-silver">
              {APP_META.tagline}. A browser-native, touchless drawing space
              designed for expressive hand-gesture creation.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-7 gap-y-3"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.sectionId}
                  href={link.to}
                  onClick={(e) => handleLinkClick(e, link)}
                  className="group relative text-sm text-metallic-silver transition-colors hover:text-soft-white"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-1 left-0 h-px origin-left scale-x-0 bg-neon-lime/75 transition-transform duration-250 ease-out group-hover:scale-x-100"
                  />
                </a>
              ))}
            </nav>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link
                to="/studio"
                className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-graphite px-4 py-1.5 text-sm font-medium text-neon-lime transition-colors hover:border-neon-lime hover:bg-graphite-elevated"
              >
                Launch Studio
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2.25}
                />
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom Copyright Row */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-12 flex flex-col items-center gap-3 border-t border-border-subtle pt-6 text-center text-xs text-metallic-silver sm:flex-row sm:items-center sm:justify-between sm:text-left"
        >
          <p>© {new Date().getFullYear()} {APP_META.name}. All rights reserved.</p>
          <p className="group inline-flex items-center justify-center gap-1 font-mono text-[11px] tracking-wide text-metallic-silver/70 transition-colors duration-200 hover:text-metallic-silver">
            <span>Made with</span>
            <span
              aria-label="love"
              className="text-neon-lime/80 transition-transform duration-200 group-hover:scale-110 group-hover:text-neon-lime"
            >
              ♥
            </span>
            <span>by</span>
            <span className="font-medium text-neon-lime/85 transition-colors duration-200 group-hover:text-neon-lime">
              Krish Soni
            </span>
          </p>
          <p className="font-mono text-[11px] text-metallic-silver/80">
            Local-first vision · Zero cloud storage
          </p>
        </motion.div>
      </div>
    </footer>
  );
}

export default Footer;
