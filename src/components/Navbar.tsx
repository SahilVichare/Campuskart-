import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const { cartCount, wishlist, user } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const scrollToSection = (sectionId: string) => {
    const wasMobileOpen = mobileOpen;
    setMobileOpen(false);
    if (location.pathname === '/') {
      const doScroll = () => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      if (wasMobileOpen) {
        setTimeout(doScroll, 80);
      } else {
        doScroll();
      }
      return;
    }
    navigate(`/#${sectionId}`);
  };

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const primaryLinks = [
    { label: 'Home', to: '/' },
    { label: 'Discover', to: '/#discover', sectionId: 'discover' },
    { label: 'Categories', to: '/categories' },
    { label: 'Recently Listed', to: '/explore?section=recently-listed' },
    { label: 'Sell', to: '/sell' },
    { label: 'About', to: '/about' },
  ];

  const currentPath = location.pathname + location.search;

  const isLinkActive = (link: (typeof primaryLinks)[number]) => {
    if (link.to === '/categories') {
      return (
        location.pathname === '/categories' ||
        location.pathname.startsWith('/category/')
      );
    }
    if (link.sectionId) {
      return location.pathname === '/' && location.hash === `#${link.sectionId}`;
    }
    if (link.to === '/') {
      return location.pathname === '/' && !location.hash;
    }
    return location.pathname + location.search === link.to;
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-[#200C03] border-b border-[#3A2216]"
      >
        <div className="ck-container h-16 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          {/* Left: Original Brand Logo */}
          <div className="flex items-center justify-self-start shrink-0">
            <Link to="/" className="shrink-0" aria-label="Campus Kart Home">
              <BrandLogo size="md" />
            </Link>
          </div>

          {/* Centre: Minimal Editorial Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-7 xl:gap-9"
          >
            {primaryLinks.map((link) => {
              const active = isLinkActive(link);
              const baseClasses = `relative py-1 text-[13px] tracking-[0.02em] font-medium whitespace-nowrap transition-colors duration-200 ${
                active
                  ? 'text-[#FAF6F0]'
                  : 'text-[#E6DDD1] hover:text-[#FAF6F0]'
              }`;

              if (link.sectionId) {
                return (
                  <a
                    key={link.label}
                    href={link.to}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.sectionId!);
                    }}
                    className={`${baseClasses} cursor-pointer`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#D4B48C]" />
                    )}
                  </a>
                );
              }

              return (
                <Link key={link.label} to={link.to} className={baseClasses}>
                  {link.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#D4B48C]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Wishlist, Cart & Profile Icons (Desktop) */}
          <div className="hidden lg:flex items-center justify-self-end gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className={`p-1.5 transition-colors duration-200 cursor-pointer ${
                searchOpen
                  ? 'text-[#FAF6F0]'
                  : 'text-[#E6DDD1] hover:text-[#FAF6F0]'
              }`}
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className={`relative p-1.5 transition-colors duration-200 ${
                location.pathname === '/wishlist'
                  ? 'text-[#FAF6F0]'
                  : 'text-[#E6DDD1] hover:text-[#FAF6F0]'
              }`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D4B48C] text-[#200C03] text-[10px] font-semibold flex items-center justify-center leading-none">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Cart (${cartCount} items)`}
              className={`relative p-1.5 transition-colors duration-200 ${
                location.pathname === '/cart'
                  ? 'text-[#FAF6F0]'
                  : 'text-[#E6DDD1] hover:text-[#FAF6F0]'
              }`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FAF6F0] text-[#200C03] text-[10px] font-semibold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/dashboard' : '/login'}
              state={user ? undefined : { from: currentPath }}
              aria-label={user ? 'Profile' : 'Login'}
              title={user ? 'Profile' : 'Login'}
              className={`p-1.5 transition-colors duration-200 ${
                location.pathname === '/dashboard' ||
                location.pathname === '/login' ||
                location.pathname === '/signup'
                  ? 'text-[#FAF6F0]'
                  : 'text-[#E6DDD1] hover:text-[#FAF6F0]'
              }`}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Mobile: Menu Icon Only on Right */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 text-[#FAF6F0] hover:text-[#D4B48C] transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Desktop Minimal Search Bar */}
        {searchOpen && (
          <div className="hidden lg:block border-t border-[#3A2216] bg-[#200C03]">
            <div className="max-w-[760px] mx-auto px-6 py-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
                <Search className="w-4 h-4 text-[#C8B9A6] shrink-0" strokeWidth={1.75} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search textbooks, electronics, dorm finds, sports gear..."
                  className="w-full bg-transparent text-sm text-[#FAF6F0] placeholder-[#9D8977] focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-xs tracking-[0.04em] uppercase font-medium text-[#EFE7DC] hover:text-[#FAF6F0] transition-colors shrink-0 cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close Search"
                  className="p-1 text-[#C8B9A6] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Out Navigation Menu */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-black/45"
        />

        <aside
          aria-label="Mobile Navigation"
          className={`absolute top-0 right-0 h-full w-[82%] max-w-[340px] bg-[#200C03] border-l border-[#3A2216] flex flex-col justify-between transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="px-6 pt-5 pb-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-5 border-b border-[#3A2216]">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#C8B9A6] font-medium">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close Navigation Menu"
                className="p-1.5 text-[#FAF6F0] hover:text-[#D4B48C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-5 pb-3 border-b border-[#3A2216] flex items-center gap-2.5"
            >
              <Search className="w-4 h-4 text-[#C8B9A6] shrink-0" strokeWidth={1.75} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Campus Kart..."
                className="w-full bg-transparent text-sm text-[#FAF6F0] placeholder-[#9D8977] focus:outline-none"
              />
            </form>

            <nav className="mt-5 space-y-1">
              {primaryLinks.map((link) => {
                if (link.sectionId) {
                  return (
                    <a
                      key={link.label}
                      href={link.to}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.sectionId!);
                      }}
                      className="block py-2.5 text-[15px] font-medium text-[#FAF6F0] hover:text-[#D4B48C] transition-colors"
                    >
                      {link.label}
                    </a>
                  );
                }
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 text-[15px] font-medium text-[#FAF6F0] hover:text-[#D4B48C] transition-colors"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 pt-5 border-t border-[#3A2216] space-y-1">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2.5 text-sm text-[#EFE7DC] hover:text-[#FAF6F0] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Heart className="w-4 h-4" strokeWidth={1.75} />
                  Wishlist
                </span>
                <span className="text-xs text-[#D4B48C]">{wishlist.length}</span>
              </Link>

              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2.5 text-sm text-[#EFE7DC] hover:text-[#FAF6F0] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
                  Cart
                </span>
                <span className="text-xs text-[#D4B48C]">{cartCount}</span>
              </Link>

              <Link
                to={user ? '/dashboard' : '/login'}
                state={user ? undefined : { from: currentPath }}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 py-2.5 text-sm text-[#EFE7DC] hover:text-[#FAF6F0] transition-colors"
              >
                <User className="w-4 h-4" strokeWidth={1.75} />
                <span>{user ? 'Profile' : 'Login / Sign Up'}</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};
