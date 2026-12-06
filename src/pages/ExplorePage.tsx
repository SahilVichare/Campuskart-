import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';
import type { ProductCondition } from '../types/marketplace';

export const ExplorePage: React.FC = () => {
  const { products, recentlyListedProducts } = useMarketplace();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const initialCat = searchParams.get('category') || 'all';
  const initialCond = searchParams.get('condition') || 'all';
  const initialTag = searchParams.get('tag') || '';
  const initialSection = searchParams.get('section') || 'all';
  const initialDegree = searchParams.get('degree') || 'all';

  const [query, setQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedCondition, setSelectedCondition] = useState(initialCond);
  const [selectedDegree, setSelectedDegree] = useState(initialDegree);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under-500' | '500-2000' | 'above-2000'>(
    initialTag === 'Under ₹500' ? 'under-500' : 'all'
  );
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [activeTag, setActiveTag] = useState(initialTag);
  const [sectionFilter, setSectionFilter] = useState(initialSection);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
    setSelectedCondition(searchParams.get('condition') || 'all');
    setActiveTag(searchParams.get('tag') || '');
    setSectionFilter(searchParams.get('section') || 'all');
    setSelectedDegree(searchParams.get('degree') || 'all');
  }, [searchParams]);

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let list =
      sectionFilter === 'recently-listed'
        ? [...recentlyListedProducts]
        : [...recentlyListedProducts];

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.seller.college.toLowerCase().includes(q) ||
          p.seller.campusLocation.toLowerCase().includes(q) ||
          p.pickupOptions.some((o) => o.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    if (selectedCondition !== 'all') {
      list = list.filter((p) => p.condition === (selectedCondition as ProductCondition));
    }

    if (selectedDegree !== 'all') {
      list = list.filter((p) =>
        p.recommendedDegrees?.some((d) => d.toLowerCase() === selectedDegree.toLowerCase())
      );
    }

    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.brand === selectedBrand);
    }

    if (activeTag) {
      if (activeTag === 'Under ₹500') {
        list = list.filter((p) => p.price <= 500);
      } else {
        list = list.filter(
          (p) =>
            p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase()) ||
            p.condition.toLowerCase() === activeTag.toLowerCase()
        );
      }
    }

    if (priceRange === 'under-500') {
      list = list.filter((p) => p.price <= 500);
    } else if (priceRange === '500-2000') {
      list = list.filter((p) => p.price > 500 && p.price <= 2000);
    } else if (priceRange === 'above-2000') {
      list = list.filter((p) => p.price > 2000);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    recentlyListedProducts,
    query,
    selectedCategory,
    selectedCondition,
    selectedDegree,
    selectedBrand,
    priceRange,
    sortBy,
    activeTag,
    sectionFilter,
  ]);

  const recentlyGrouped = useMemo(() => {
    if (sectionFilter !== 'recently-listed' || sortBy !== 'featured') return null;
    const newest = filteredProducts.slice(0, 8);
    const earlier = filteredProducts.slice(8, 24);
    const older = filteredProducts.slice(24);
    return { newest, earlier, older };
  }, [filteredProducts, sectionFilter, sortBy]);

  const clearAllFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedCondition('all');
    setSelectedDegree('all');
    setSelectedBrand('all');
    setPriceRange('all');
    setSortBy('featured');
    setActiveTag('');
    setSectionFilter('all');
    setSearchParams({});
  };

  return (
    <div className="ck-page-compact">
      {/* Page Header */}
      <div className="border-b border-[#E6DDD0] pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D]">
              {sectionFilter === 'recently-listed'
                ? 'Recently Listed'
                : 'Discover'}
            </h1>
            <p className="text-sm text-[#7C6B5F] mt-1">
              {sectionFilter === 'recently-listed'
                ? 'All active student listings sorted newest first — from newest arrivals to our earlier collection.'
                : 'Explore everything your campus marketplace has to offer.'}
            </p>
          </div>
          <p className="text-xs font-medium text-[#5E4D42]">
            Showing <span className="font-bold text-[#3D281D]">{filteredProducts.length}</span> of{' '}
            {products.length} listings
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#8C7A6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for textbooks, keyboards, calculators, headphones and more..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-sm text-[#3D281D] focus:outline-none focus:border-[#3D281D]"
            />
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#7C6B5F] shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full h-11 px-3 rounded-xl bg-[#FDFBF7] border border-[#E2D7C7] text-sm text-[#3D281D] focus:outline-none focus:border-[#3D281D]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 pt-4 border-t border-[#E6DDD0] grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="all">All Conditions</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Refurbished">Refurbished</option>
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="all">Any Price (₹)</option>
            <option value="under-500">Under ₹500</option>
            <option value="500-2000">₹500 – ₹2,000</option>
            <option value="above-2000">Above ₹2,000</option>
          </select>

          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {(query ||
          selectedCategory !== 'all' ||
          selectedCondition !== 'all' ||
          selectedDegree !== 'all' ||
          selectedBrand !== 'all' ||
          priceRange !== 'all' ||
          activeTag ||
          sectionFilter !== 'all') && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeTag && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F2EBE0] text-xs text-[#3D281D]">
                Tag: {activeTag}
                <button type="button" onClick={() => setActiveTag('')}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {sectionFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFE7DC] text-xs text-[#3D281D]">
                Section: {sectionFilter.replace(/-/g, ' ')}
                <button type="button" onClick={() => setSectionFilter('all')}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3D281D] underline ml-auto cursor-pointer"
            >
              <Filter className="w-3 h-3" />
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="card-editorial rounded-2xl p-12 text-center space-y-3">
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
            {sectionFilter === 'trending'
              ? 'No trending products yet'
              : 'No campus finds matched your filters'}
          </p>
          <p className="text-sm text-[#7C6B5F]">
            {sectionFilter === 'trending'
              ? 'Products appear here automatically as students add items to their cart and place orders.'
              : 'Try clearing a filter or searching for "keyboard" or "calculator".'}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold cursor-pointer"
          >
            Show All Campus Finds
          </button>
        </div>
      ) : recentlyGrouped ? (
        <div className="space-y-10">
          {recentlyGrouped.newest.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                  Newest Arrivals
                </h2>
                <span className="text-xs text-[#7C6B5F]">
                  {recentlyGrouped.newest.length} listings
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recentlyGrouped.newest.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {recentlyGrouped.earlier.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                  Earlier Listings
                </h2>
                <span className="text-xs text-[#7C6B5F]">
                  {recentlyGrouped.earlier.length} listings
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recentlyGrouped.earlier.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {recentlyGrouped.older.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                  Older Collection
                </h2>
                <span className="text-xs text-[#7C6B5F]">
                  {recentlyGrouped.older.length} listings
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recentlyGrouped.older.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
