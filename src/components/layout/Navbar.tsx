import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../i18n';
import { PrefetchLink } from '../ui/PrefetchLink';
import { LanguageSwitcher } from './LanguageSwitcher';

/**
 * Uses rAF-throttling so the scroll handler runs at most once per frame,
 * and keeps the blurred layer in a separate absolutely-positioned div so the
 * backdrop-filter only repaints when the scrolled state actually changes.
 */
function useScrolled(threshold = 20) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > threshold);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [threshold]);

  return scrolled;
}

export function Navbar() {
  const scrolled = useScrolled();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Ana səhifə', path: '/' },
    { name: 'Avtomobillər', path: '/cars' },
    { name: 'Haqqımızda', path: '/about' },
    { name: 'Xidmətlər', path: '/services' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Əlaqə', path: '/contact' },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50',
        scrolled ? 'py-4' : 'py-6'
      )}
    >
      {/* Blurred backdrop is an isolated layer; toggled only when scrolled. */}
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 -z-10 transition-opacity duration-300',
          scrolled
            ? 'opacity-100 bg-background/80 backdrop-blur-md border-b border-border-subtle'
            : 'opacity-0'
        )}
      />
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tighter text-text-main flex items-center gap-2">
            NURAN <span className="text-primary font-medium tracking-normal text-sm border border-primary/30 px-2 py-0.5 rounded-full bg-primary/10">RENT A CAR</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <PrefetchLink
                key={link.name}
                to={link.path}
                className={cn(
                  'relative text-sm font-medium transition-colors hover:text-primary',
                  // Underline grows out of the left edge on hover — a quiet
                  // affordance that costs no extra markup.
                  'after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-[width] after:duration-300 hover:after:w-full',
                  location.pathname === link.path ? 'text-primary' : 'text-text-muted'
                )}
              >
                {t(link.name)}
              </PrefetchLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-6">
            <LanguageSwitcher />
            
            <PrefetchLink
              to="/cars"
              className="bg-primary text-background px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              {t('Rezervasiya et')}
            </PrefetchLink>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="lg:hidden text-text-main p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? t('Menyunu bağla') : t('Menyunu aç')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav.
          `inert` while closed: the panel is only moved off-screen, so without
          it every link would stay in the tab order and in the accessibility
          tree even though nothing of it is visible. */}
      <div
        inert={!mobileMenuOpen}
        className={cn(
          'fixed inset-0 top-[72px] bg-background/95 backdrop-blur-xl z-40 lg:hidden transition-transform duration-300 ease-in-out flex flex-col',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex flex-col p-6 gap-6">
          {navLinks.map((link) => (
            <PrefetchLink
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                'text-lg font-medium transition-colors',
                location.pathname === link.path ? 'text-primary' : 'text-text-main'
              )}
            >
              {t(link.name)}
            </PrefetchLink>
          ))}
          <div className="h-px w-full bg-border-subtle my-4" />
          <PrefetchLink
            to="/cars"
            onClick={() => setMobileMenuOpen(false)}
            className="bg-primary text-background text-center px-6 py-3 rounded-full text-sm font-bold w-full"
          >
            {t('Rezervasiya et')}
          </PrefetchLink>
          
          <LanguageSwitcher variant="mobile" className="mt-4" />
        </div>
      </div>
    </header>
  );
}
