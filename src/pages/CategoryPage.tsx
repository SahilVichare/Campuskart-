import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProductCard } from '../components/ProductCard';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useMarketplace();
  const category = getCategoryBySlug(slug || '');

  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const categoryProducts = useMemo(() => {
    let items = products.filter((p) => p.categorySlug === slug && p.stock > 0);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (conditionFilter !== 'all') {
      items = items.filter((p) => p.condition === conditionFilter);
    }
    if (sortBy === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    }
    return items;
  }, [products, slug, search, conditionFilter, sortBy]);

  if (!category) {
    return (
      <div className="ck-empty-state">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
          Category Not Found
        </h1>
        <p className="text-sm text-[#7C6B5F]">
          That shelf doesn&apos;t exist in the Campus Kart archive.
        </p>
        <Link
          to="/categories"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          Browse All Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="ck-page">
      {/* Breadcrumb */}
      <Link
        to="/categories"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5D52] hover:text-[#3D281D]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to All Categories
      </Link>

      {/* Category Hero Banner */}
      <div
        style={{ backgroundColor: category.bgColor }}
        className="rounded-2xl border border-[#E6DDD0] p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-2 max-w-[640px]">
          <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 border border-[#E6DDD0] text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
            CAMPUS SHELF
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D]">
            {category.name}
          </h1>
          <p className="text-sm text-[#5E4D42] leading-relaxed">{category.shortDescription}</p>
        </div>

        <div className="bg-white/75 border border-[#E6DDD0] rounded-xl px-5 py-3 text-center shrink-0">
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
            {categoryProducts.length}
          </p>
          <p className="text-[11px] text-[#7C6B5F]">Active Finds</p>
        </div>
      </div>

      {/* Category Switcher Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            to={`/category/${c.slug}`}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              c.slug === category.slug
                ? 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]'
                : 'bg-[#FDFBF7] text-[#5E4D42] border-[#E6DDD0] hover:bg-[#F5EFE6]'
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Filter & Sort Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C7A6E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search in ${category.name}...`}
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D] focus:outline-none focus:border-[#3D281D]"
          />
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="all">All Conditions</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Refurbished">Refurbished</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 px-3 rounded-lg bg-[#FDFBF7] border border-[#E2D7C7] text-xs text-[#3D281D]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {categoryProducts.length === 0 ? (
        <div className="card-editorial rounded-2xl p-10 text-center space-y-2">
          <p className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            No items match your search in {category.name}
          </p>
          <p className="text-xs text-[#7C6B5F]">
            Try clearing your search or{' '}
            <Link to="/sell" className="underline font-semibold text-[#3D281D]">
              list your own item
            </Link>
            !
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categoryProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
