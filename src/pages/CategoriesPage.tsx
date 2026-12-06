import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useMarketplace } from '../context/MarketplaceContext';

export const CategoriesPage: React.FC = () => {
  const { products } = useMarketplace();

  return (
    <div className="ck-page">
      {/* Back to Home & Page Header */}
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5D52] hover:text-[#3D281D] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DDD0] pb-6">
          <div className="space-y-1.5 max-w-[600px]">
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#3D281D]">
              Categories
            </h1>
            <p className="text-sm text-[#5E4D42] leading-relaxed">
              Explore pre-loved campus finds sorted across nine student-curated shelves at Atharva University, Mumbai.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3D281D] hover:text-[#6E5D52] transition-colors shrink-0"
          >
            Browse All Products
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {CATEGORIES.map((category) => {
          const activeProducts = products.filter(
            (p) => p.categorySlug === category.slug && p.stock > 0
          );
          const count = activeProducts.length;
          const previewImage =
            activeProducts[0]?.images[0] ||
            products.find((p) => p.categorySlug === category.slug)?.images[0] ||
            '';

          return (
            <Link
              key={category.slug}
              to={`/category/${category.slug}`}
              className="group block rounded-2xl overflow-hidden bg-[#FDFBF7] border border-[#E6DDD0] hover:border-[#CBBCA8] transition-colors"
            >
              {/* Category Preview Image */}
              <div
                style={{ backgroundColor: category.bgColor }}
                className="aspect-[16/10] w-full overflow-hidden"
              >
                {previewImage && (
                  <img
                    src={previewImage}
                    alt={category.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              {/* Category Details */}
              <div className="p-5 space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D] group-hover:text-[#5E4D42] transition-colors">
                    {category.name}
                  </h2>
                  <span className="text-xs font-medium text-[#7C6B5F] shrink-0">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] text-[#5E4D42] leading-relaxed line-clamp-2">
                  {category.shortDescription}
                </p>

                <div className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#3D281D] group-hover:gap-2 transition-all">
                  <span>View Shelf</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
