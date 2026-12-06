import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Camera,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Dumbbell,
  GraduationCap,
  Lamp,
  Laptop,
  Search,
  ShoppingBag,
  Tag,
  Watch,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Camera: <Camera className="w-5 h-5" />,
  Laptop: <Laptop className="w-5 h-5" />,
  Disc3: <Disc3 className="w-5 h-5" />,
  BookOpen: <BookOpen className="w-5 h-5" />,
  Lamp: <Lamp className="w-5 h-5" />,
  ShoppingBag: <ShoppingBag className="w-5 h-5" />,
  Watch: <Watch className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  Dumbbell: <Dumbbell className="w-5 h-5" />,
};

const PAGE_SIZE = 12;

export const HomePage: React.FC = () => {
  const { recentlyListedProducts, getCategoryCount } = useMarketplace();

  const [discoverQuery, setDiscoverQuery] = useState('');
  const [discoverCategory, setDiscoverCategory] = useState('all');
  const [discoverSort, setDiscoverSort] = useState<'newest' | 'price-asc' | 'price-desc' | 'rating'>('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const recentCarouselRef = useRef<HTMLDivElement>(null);

  // Discover displays ALL active products from the central catalogue, with search/category/sort
  const discoverProducts = useMemo(() => {
    let list = [...recentlyListedProducts];

    if (discoverQuery.trim()) {
      const q = discoverQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.seller.name.toLowerCase().includes(q) ||
          p.seller.degree.toLowerCase().includes(q) ||
          p.seller.campusLocation.toLowerCase().includes(q)
      );
    }

    if (discoverCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === discoverCategory);
    }

    if (discoverSort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (discoverSort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (discoverSort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [recentlyListedProducts, discoverQuery, discoverCategory, discoverSort]);

  const displayedDiscover = useMemo(
    () => discoverProducts.slice(0, visibleCount),
    [discoverProducts, visibleCount]
  );

  const recentCarouselItems = useMemo(
    () => recentlyListedProducts.slice(0, 12),
    [recentlyListedProducts]
  );

  const scrollCarousel = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next'
  ) => {
    if (!ref.current) return;
    const step = Math.max(300, ref.current.clientWidth * 0.78);
    ref.current.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const clearDiscoverFilters = () => {
    setDiscoverQuery('');
    setDiscoverCategory('all');
    setDiscoverSort('newest');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="ck-container py-8 sm:py-10 space-y-12 sm:space-y-14">
      {/* 1. HERO SECTION – Open, Breathable Editorial Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-10 border-b border-[#E6DDD0]">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#3D281D] leading-[1.08] tracking-tight">
            Little Finds. Big Campus Energy.
          </h1>

          <p className="text-[15px] leading-relaxed text-[#6E5D52] max-w-[490px]">
            A student-run marketplace for affordable pre-owned textbooks, keyboards, scientific
            calculators, film cameras, and dorm essentials — made exclusively for the Atharva
            University student community.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#discover"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] transition-colors"
            >
              <span>Browse Campus Finds</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/sell"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5EFE6] text-[#3D281D] border border-[#DFD4C5] text-sm font-semibold hover:bg-[#EAE0D2] transition-colors"
            >
              <Tag className="w-4 h-4" />
              <span>Sell Your Stuff</span>
            </Link>
          </div>

          {/* 3 Clean Marketplace Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-[#E6DDD0]">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[#3D281D]">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <p className="text-xs font-bold leading-snug">Made for Atharva Students</p>
              </div>
              <p className="text-[11.5px] text-[#7C6B5F] leading-relaxed">
                Exclusively for the Atharva University student community.
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[#3D281D]">
                <Tag className="w-4 h-4 shrink-0" />
                <p className="text-xs font-bold leading-snug">Affordable Campus Finds</p>
              </div>
              <p className="text-[11.5px] text-[#7C6B5F] leading-relaxed">
                Useful pre-loved products at student-friendly prices.
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[#3D281D]">
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <p className="text-xs font-bold leading-snug">Buy &amp; Sell with Ease</p>
              </div>
              <p className="text-[11.5px] text-[#7C6B5F] leading-relaxed">
                List, discover, and shop within your campus community.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Unboxed Collage */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
          <Link
            to="/product/35mm-film-camera"
            className="rounded-xl overflow-hidden border border-[#E6DDD0] bg-[#FDFBF7] group block"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <ProductImage
                src="https://images.unsplash.com/photo-1516724562728-afc824a36e84?auto=format&fit=crop&w=800&q=80"
                alt="35mm Film Camera"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
          </Link>

          <Link
            to="/product/data-science-python-book"
            className="rounded-xl overflow-hidden border border-[#E6DDD0] bg-[#FDFBF7] group block"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <ProductImage
                src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80"
                alt="Data Science Textbooks"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
          </Link>

          <Link
            to="/product/vintage-studio-headphones"
            className="rounded-xl overflow-hidden border border-[#E6DDD0] bg-[#FDFBF7] group block"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <ProductImage
                src="https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=800&q=80"
                alt="Studio Headphones"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
          </Link>

          <Link
            to="/product/retro-digital-watch"
            className="rounded-xl overflow-hidden border border-[#E6DDD0] bg-[#FDFBF7] group block"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <ProductImage
                src="https://images.unsplash.com/photo-1509941943102-10c232535736?auto=format&fit=crop&w=800&q=80"
                alt="Retro Digital Watch"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* 2. DISCOVER – Complete Active Product Catalogue with Integrated Search & Filters */}
      <section id="discover" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif-editorial text-2xl sm:text-[30px] font-bold text-[#3D281D]">
              Discover
            </h2>
            <p className="text-sm text-[#7C6B5F] mt-0.5">
              Explore everything your campus marketplace has to offer.
            </p>
          </div>
          <p className="text-xs font-medium text-[#6E5D52]">
            Showing{' '}
            <span className="font-bold text-[#3D281D]">{displayedDiscover.length}</span> of{' '}
            <span className="font-bold text-[#3D281D]">{discoverProducts.length}</span> active
            listings
          </p>
        </div>

        {/* Integrated Open Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C7A6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={discoverQuery}
              onChange={(e) => {
                setDiscoverQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search for textbooks, keyboards, calculators, headphones and more..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-sm text-[#3D281D] placeholder:text-[#9A8A7E] focus:outline-none focus:border-[#3D281D]"
            />
          </div>
          <select
            value={discoverSort}
            onChange={(e) => setDiscoverSort(e.target.value as typeof discoverSort)}
            className="h-11 px-3.5 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-sm text-[#3D281D] focus:outline-none focus:border-[#3D281D] sm:w-52"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDiscoverCategory('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              discoverCategory === 'all'
                ? 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]'
                : 'bg-[#FDFBF7] text-[#5E4D42] border-[#E6DDD0] hover:bg-[#F5EFE6]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setDiscoverCategory(cat.slug);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                discoverCategory === cat.slug
                  ? 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]'
                  : 'bg-[#FDFBF7] text-[#5E4D42] border-[#E6DDD0] hover:bg-[#F5EFE6]'
              }`}
            >
              {cat.name}
            </button>
          ))}

          {(discoverQuery || discoverCategory !== 'all' || discoverSort !== 'newest') && (
            <button
              type="button"
              onClick={clearDiscoverFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3D281D] underline ml-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          )}
        </div>

        {/* Discover Product Grid */}
        {discoverProducts.length === 0 ? (
          <div className="py-12 text-center border-y border-[#E6DDD0] space-y-2.5">
            <p className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              No matching products found
            </p>
            <p className="text-xs text-[#7C6B5F]">
              Try another keyword or clear your filters to browse the full catalogue.
            </p>
            <button
              type="button"
              onClick={clearDiscoverFilters}
              className="mt-1 px-4 py-2 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {displayedDiscover.map((product) => (
                <ProductCard key={product.id} product={product} variant="espresso" />
              ))}
            </div>

            {visibleCount < discoverProducts.length && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="px-6 py-2.5 rounded-xl bg-[#F5EFE6] border border-[#DFD4C5] text-sm font-semibold text-[#3D281D] hover:bg-[#EAE0D2] transition-colors cursor-pointer"
                >
                  Load More ({discoverProducts.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(discoverProducts.length)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#6E5D52] underline hover:text-[#3D281D] cursor-pointer"
                >
                  Show All
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* 3. BROWSE BY CATEGORY */}
      <section id="browse-by-category" className="scroll-mt-24 pt-2 border-t border-[#E6DDD0]">
        <div className="flex items-end justify-between gap-4 mb-5 pt-6">
          <div>
            <h2 className="font-serif-editorial text-2xl sm:text-[26px] font-bold text-[#3D281D]">
              Browse by Category
            </h2>
            <p className="text-xs sm:text-sm text-[#7C6B5F] mt-0.5">
              Hand-sorted campus essentials across nine student favourites.
            </p>
          </div>
          <Link
            to="/explore"
            className="font-handwritten text-xl text-[#5E4D42] hover:text-[#3D281D] shrink-0"
          >
            pick a shelf →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-3">
          {CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat.slug);
            return (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                style={{ backgroundColor: cat.bgColor }}
                className="group rounded-xl border border-[#E6DDD0] p-3.5 flex flex-col items-center text-center gap-2.5 transition-colors hover:border-[#CBBCA8]"
              >
                <div className="w-10 h-10 rounded-full bg-[#FAF6F0] border border-[#E6DDD0] flex items-center justify-center text-[#3D281D]">
                  {CATEGORY_ICONS[cat.iconName]}
                </div>
                <div>
                  <h3 className="text-[12.5px] font-semibold text-[#3D281D] leading-tight">
                    {cat.name}
                  </h3>
                  <p className="text-[10.5px] text-[#7C6B5F] mt-0.5">
                    {count} {count === 1 ? 'product' : 'products'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. PRE-LOVED, NOT FORGOTTEN – Warm Linen Promotional Band */}
      <section className="bg-[#F3ECE1] border border-[#E6DDD0] rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="font-handwritten text-xl text-[#6E5D52] block">
              second chapters start here
            </span>

            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D] leading-tight">
              Pre-loved, Not Forgotten.
            </h2>

            <p className="text-sm text-[#5E4D42] leading-relaxed max-w-[460px]">
              Every semester, great gear gets left behind in dorm closets. Browse our handpicked
              vintage drop of cameras, studio headphones, and study essentials ready for a second
              life on campus.
            </p>

            <div className="pt-1">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] transition-colors"
              >
                <span>Explore Curated Finds</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 gap-2.5">
            <Link
              to="/product/35mm-film-camera"
              className="aspect-square overflow-hidden rounded-xl border border-[#E6DDD0]"
            >
              <ProductImage
                src="/images/banner-preloved-camera.jpg"
                alt="Pre-loved 35mm Film Camera"
                className="w-full h-full object-cover"
              />
            </Link>
            <Link
              to="/product/engineering-textbook-set"
              className="aspect-square overflow-hidden rounded-xl border border-[#E6DDD0]"
            >
              <ProductImage
                src="/images/banner-preloved-books.jpg"
                alt="Pre-loved College Textbooks"
                className="w-full h-full object-cover"
              />
            </Link>
            <Link
              to="/product/vintage-studio-headphones"
              className="aspect-square overflow-hidden rounded-xl border border-[#E6DDD0]"
            >
              <ProductImage
                src="/images/banner-preloved-headphones.jpg"
                alt="Pre-loved Studio Headphones"
                className="w-full h-full object-cover"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. RECENTLY LISTED */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif-editorial text-2xl sm:text-[28px] font-bold text-[#3D281D]">
              Recently Listed
            </h2>
            <p className="text-xs sm:text-sm text-[#7C6B5F] mt-0.5">
              Freshly posted by fellow students — keyboards, mice, laptop stands, power banks &amp;
              more.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel(recentCarouselRef, 'prev')}
              aria-label="Previous recently listed"
              className="w-9 h-9 rounded-full border border-[#E6DDD0] bg-[#FDFBF7] flex items-center justify-center text-[#3D281D] hover:bg-[#F5EFE6] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(recentCarouselRef, 'next')}
              aria-label="Next recently listed"
              className="w-9 h-9 rounded-full border border-[#E6DDD0] bg-[#FDFBF7] flex items-center justify-center text-[#3D281D] hover:bg-[#F5EFE6] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <Link
              to="/explore?section=recently-listed"
              className="ml-2 text-xs font-semibold text-[#3D281D] underline underline-offset-4 decoration-[#C59B5F]"
            >
              View All
            </Link>
          </div>
        </div>

        <div
          ref={recentCarouselRef}
          className="no-scrollbar flex gap-5 overflow-x-auto snap-x snap-mandatory pb-1 scroll-smooth"
        >
          {recentCarouselItems.map((product) => (
            <div
              key={product.id}
              className="snap-start shrink-0 w-[82%] sm:w-[48%] lg:w-[calc(25%-15px)]"
            >
              <ProductCard product={product} variant="pastel" />
            </div>
          ))}
        </div>
      </section>

      {/* 6. SELL YOUR STUFF IN 30 SECONDS – Open Warm Sand Band */}
      <section className="bg-[#EFE7DC] border border-[#E2D7C7] rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#DFD4C5]">
              <ProductImage
                src="/images/banner-sell-desk.jpg"
                alt="College stationery, electronics, and desk essentials"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#6E5D52]">
              BUY &amp; SELL WITH EASE
            </span>

            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D] leading-tight">
              Sell Your Stuff in 30 Seconds.
            </h2>

            <p className="text-sm text-[#5E4D42] leading-relaxed max-w-[540px]">
              Outgrown last semester&apos;s textbooks, desk lamp, or calculator? Snap a photo,
              describe its condition honestly, and connect with fellow Atharva University students.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-3 border-t border-[#DFD4C5]">
              <div>
                <p className="text-xs font-bold text-[#3D281D]">01. Snap</p>
                <p className="text-[12px] text-[#6E5D52] mt-1">
                  Add product photos and details.
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#3D281D]">02. Match</p>
                <p className="text-[12px] text-[#6E5D52] mt-1">
                  Connect with interested buyers.
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-[#3D281D]">03. Swap</p>
                <p className="text-[12px] text-[#6E5D52] mt-1">
                  Arrange a convenient transaction.
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] transition-colors"
              >
                <span>Post a Campus Find</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WANNA KNOW MORE ABOUT CAMPUS KART? */}
      <section className="space-y-6 pt-2">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <h2 className="font-serif-editorial text-2xl sm:text-[28px] font-bold text-[#3D281D]">
            Wanna Know More About Campus Kart?
          </h2>
          <p className="text-xs sm:text-sm text-[#7C6B5F]">
            Everything you need to know before your next campus find.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to="/how-it-works"
            className="group rounded-xl bg-[#F5EFE6] border border-[#E6DDD0] p-6 flex flex-col justify-between gap-4 hover:border-[#CBBCA8] transition-colors"
          >
            <div className="space-y-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C6B5F]">
                For Buyers
              </span>
              <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
                Find Better. Spend Smarter.
              </h3>
              <p className="text-xs text-[#5E4D42] leading-relaxed">
                Discover affordable essentials, compare conditions and connect directly with student
                sellers.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3D281D] group-hover:underline">
              How Buying Works <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/sell"
            className="group rounded-xl bg-[#F2EBE0] border border-[#E6DDD0] p-6 flex flex-col justify-between gap-4 hover:border-[#CBBCA8] transition-colors"
          >
            <div className="space-y-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C6B5F]">
                For Sellers
              </span>
              <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
                Give Your Finds a New Home.
              </h3>
              <p className="text-xs text-[#5E4D42] leading-relaxed">
                List unused products, reach students and earn from things you no longer need.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3D281D] group-hover:underline">
              How Selling Works <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/how-it-works#condition-guide"
            className="group rounded-xl bg-[#EFE7DC] border border-[#E6DDD0] p-6 flex flex-col justify-between gap-4 hover:border-[#CBBCA8] transition-colors"
          >
            <div className="space-y-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C6B5F]">
                Product Conditions
              </span>
              <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
                Know Before You Buy.
              </h3>
              <p className="text-xs text-[#5E4D42] leading-relaxed">
                Understand product conditions, ratings and what to check before purchasing.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3D281D] group-hover:underline">
              Condition Guide <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
};
