import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ImagePlus, Sparkles, Upload, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { CAMPUS_COLLEGE } from '../data/colleges';
import { ALL_DEGREES } from '../data/degrees';
import { CAMPUS_PICKUP_ZONES } from '../data/pickupZones';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePersistentForm } from '../hooks/usePersistentForm';
import type { CategorySlug, Product, ProductCondition } from '../types/marketplace';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';
import { BrandLogo } from '../components/BrandLogo';

const DEFAULT_SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=900&q=80',
];

const PROHIBITED_CLOTHING_TERMS = [
  'shirt',
  't-shirt',
  'tshirt',
  'jeans',
  'trouser',
  'dress',
  'jacket',
  'hoodie',
  'kurti',
  'garment',
  'clothing',
];

export const SellProductPage: React.FC = () => {
  const { addProduct, uploadProductImages, user, showToast } = useMarketplace();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const {
    values: form,
    setField,
    setAllFields,
    clearDraft,
    restoredFromDraft,
  } = usePersistentForm(
    'sell_product',
    {
      name: '',
      categorySlug: 'electronics-tech' as CategorySlug,
      brand: '',
      description: '',
      price: '',
      originalPrice: '',
      stock: '1',
      condition: 'Good' as ProductCondition,
      usageDuration: '',
      defects: '',
      specModel: '',
      specAccessories: '',
      campusLocation: CAMPUS_PICKUP_ZONES[0],
      recommendedDegree: ALL_DEGREES[0],
      sellerDegree: user?.degree || ALL_DEGREES[0],
      images: DEFAULT_SAMPLE_PHOTOS,
      uploadedFileNames: [] as string[],
    },
    user?.id
  );

  const [newImageUrl, setNewImageUrl] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const urls = await uploadProductImages(files);
      setAllFields((prev) => ({
        ...prev,
        uploadedFileNames: files.map((f) => f.name),
        images: [...urls, ...prev.images].slice(0, 4),
      }));
      showToast(`${urls.length} photo(s) uploaded!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload images.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setAllFields((prev) => ({
      ...prev,
      images: [newImageUrl.trim(), ...prev.images].slice(0, 4),
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setAllFields((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const buildProduct = (): Product => {
    const slugId =
      form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 900);

    const numericStock = Math.max(1, Number(form.stock) || 1);

    return {
      id: slugId,
      name: form.name.trim(),
      categorySlug: form.categorySlug,
      brand: form.brand.trim() || 'Generic',
      price: Number(form.price) || 299,
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      condition: form.condition,
      stock: numericStock,
      rating: 4.8,
      images: form.images.length > 0 ? form.images : DEFAULT_SAMPLE_PHOTOS,
      description: form.description.trim(),
      usageDuration: form.usageDuration.trim() || '1 semester',
      defects: form.defects.trim() || 'None reported by seller.',
      functionalStatus: 'Tested by seller prior to listing.',
      accessoriesIncluded: form.specAccessories.trim() || 'Item as pictured.',
      specifications: {
        Brand: form.brand.trim() || 'Standard',
        Model: form.specModel.trim() || 'Student Edition',
        'Included Accessories': form.specAccessories.trim() || 'Standard items',
      },
      seller: {
        id: user?.id || 'seller-student',
        name: user?.name || 'Student Seller',
        degree: form.sellerDegree,
        college: CAMPUS_COLLEGE,
        campusLocation: form.campusLocation,
        rating: 4.9,
        memberSince: '2026',
        studentVerified: Boolean(user?.studentVerified),
      },
      availability: 'Available',
      sectionTag: 'recently-listed',
      listedTimeAgo: 'Just now',
      createdAt: new Date().toISOString(),
      salesCount: 0,
      cartAddCount: 0,
      pickupOptions: [form.campusLocation, 'College Gate'],
      tags: [Number(form.price) <= 500 ? 'Under ₹500' : 'Campus Find', form.condition],
      recommendedDegrees: [form.recommendedDegree],
    };
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const combinedText = `${form.name} ${form.description}`.toLowerCase();
    const matchedProhibited = PROHIBITED_CLOTHING_TERMS.find((term) =>
      new RegExp(`\\b${term}s?\\b`, 'i').test(combinedText)
    );
    if (matchedProhibited) {
      showToast(
        'Clothing and garments are not allowed. Footwear, jewellery, and other items are permitted.'
      );
      return;
    }

    const draftProduct = buildProduct();
    setPublishing(true);
    try {
      const created = await addProduct({
        ...draftProduct,
        campusLocation: form.campusLocation,
      });
      clearDraft();
      navigate(`/product/${created.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to publish listing.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="ck-page-compact">
      <div className="bg-[#F2EBE0] border border-[#DFD4C5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
              <Sparkles className="w-3 h-3" /> BUY &amp; SELL WITH EASE
            </span>
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
            Sell Your Stuff in 30 Seconds
          </h1>
          <p className="text-sm text-[#5E4D42]">
            List textbooks, keyboards, calculators, cameras, footwear, jewellery, or dorm gear.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDFBF7] border border-[#CBBCA8] text-xs font-semibold text-[#3D281D] cursor-pointer self-start sm:self-auto"
        >
          <Eye className="w-4 h-4" />
          {previewMode ? 'Back to Editor' : 'Preview Listing'}
        </button>
      </div>

      {restoredFromDraft && (form.name || form.brand || form.description || form.price) && (
        <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#3D281D]">
          <span>Your previous listing draft has been restored automatically.</span>
          <button
            type="button"
            onClick={clearDraft}
            className="font-bold underline cursor-pointer shrink-0"
          >
            Discard Draft
          </button>
        </div>
      )}

      {previewMode ? (
        <div className="card-editorial rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F2EBE0]">
                <ProductImage
                  src={form.images[0]}
                  alt={form.name || 'Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {form.images.slice(1, 4).map((img, i) => (
                  <div key={i} className="aspect-[4/3] rounded-lg overflow-hidden bg-[#F2EBE0]">
                    <ProductImage src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-[#F2EBE0] text-[10px] font-bold uppercase">
                  {form.condition}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#EFE7DC] text-[10px] font-bold text-[#3D281D]">
                  {form.stock} Available
                </span>
              </div>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
                {form.name || 'Your Product Title'}
              </h2>
              <p className="text-2xl font-bold text-[#3D281D]">
                {form.price ? formatINR(Number(form.price)) : '₹0'}
                {form.originalPrice && (
                  <span className="text-sm text-[#9A8A7E] line-through ml-2">
                    {formatINR(Number(form.originalPrice))}
                  </span>
                )}
              </p>
              <p className="text-sm text-[#5E4D42]">
                {form.description || 'Your product description will appear here.'}
              </p>
              <p className="text-xs text-[#7C6B5F]">
                College: {CAMPUS_COLLEGE} • Pickup: {form.campusLocation}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-[#EFE7DC]">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="px-4 py-2.5 rounded-xl border border-[#E2D7C7] text-xs font-semibold"
            >
              Edit Details
            </button>
            <button
              type="button"
              onClick={handlePublish}
              className="px-6 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold cursor-pointer"
            >
              Publish Campus Find
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePublish} className="card-editorial rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Casio fx-991EX Scientific Calculator or Running Sneakers"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Category * (No clothing/garments; footwear &amp; jewellery allowed)
              </label>
              <select
                value={form.categorySlug}
                onChange={(e) => setField('categorySlug', e.target.value as CategorySlug)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">Brand *</label>
              <input
                required
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
                placeholder="e.g. Sony, Canon, Casio"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Selling Price (₹) *
              </label>
              <input
                required
                type="number"
                min={20}
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                placeholder="350"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Original Price (₹, optional)
              </label>
              <input
                type="number"
                min={20}
                value={form.originalPrice}
                onChange={(e) => setField('originalPrice', e.target.value)}
                placeholder="999"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Product Condition *
              </label>
              <select
                value={form.condition}
                onChange={(e) => setField('condition', e.target.value as ProductCondition)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                <option value="Like New">Like New — Minimal signs of use</option>
                <option value="Good">Good — Minor signs of wear</option>
                <option value="Fair">Fair — Visible signs of usage</option>
                <option value="Refurbished">Refurbished — Restored &amp; tested</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Available Stock Quantity *
              </label>
              <input
                required
                type="number"
                min={1}
                max={50}
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Best Suited Degree / Course
              </label>
              <select
                value={form.recommendedDegree}
                onChange={(e) => setField('recommendedDegree', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {ALL_DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Usage Duration
              </label>
              <input
                value={form.usageDuration}
                onChange={(e) => setField('usageDuration', e.target.value)}
                placeholder="e.g. 6 months / 1 semester"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Product Description *
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe what makes this great for another student..."
                className="w-full p-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Defects or Repair Details
              </label>
              <input
                value={form.defects}
                onChange={(e) => setField('defects', e.target.value)}
                placeholder="Be honest about any scratches, dents, or replaced parts"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Model / Edition Specification
              </label>
              <input
                value={form.specModel}
                onChange={(e) => setField('specModel', e.target.value)}
                placeholder="e.g. fx-991EX / 4th Edition"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Included Accessories
              </label>
              <input
                value={form.specAccessories}
                onChange={(e) => setField('specAccessories', e.target.value)}
                placeholder="e.g. USB-C cable, carry pouch"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Campus / University
              </label>
              <input
                readOnly
                value={CAMPUS_COLLEGE}
                className="w-full h-10 px-3 rounded-lg bg-[#F5EFE6] border border-[#E2D7C7] text-sm text-[#5E4D42] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Your Degree / Course *
              </label>
              <select
                value={form.sellerDegree}
                onChange={(e) => setField('sellerDegree', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {ALL_DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Campus Pickup Zone *
              </label>
              <select
                value={form.campusLocation}
                onChange={(e) => setField('campusLocation', e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                {CAMPUS_PICKUP_ZONES.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3-4 Product Photographs */}
          <div className="space-y-3 pt-2 border-t border-[#EFE7DC]">
            <label className="block text-xs font-semibold text-[#5E4D42]">
              Product Photographs (3–4 angles)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F2EBE0] border border-[#DFD4C5] text-xs font-semibold text-[#3D281D] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingImages ? 'Uploading...' : 'Upload Photos'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImages}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <div className="flex-1 min-w-[220px] flex gap-2">
                <input
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Or paste an image URL..."
                  className="flex-1 h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-3 h-9 rounded-lg border border-[#E2D7C7] text-xs font-semibold inline-flex items-center gap-1"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>

            {form.uploadedFileNames.length > 0 && (
              <p className="text-[11px] text-[#5E4D42]">
                Attached files: {form.uploadedFileNames.join(', ')}
              </p>
            )}

            <div className="grid grid-cols-4 gap-3">
              {form.images.slice(0, 4).map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E6DDD0] bg-[#F2EBE0]"
                >
                  <ProductImage
                    src={img}
                    alt={`Upload ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(i)}
                    aria-label={`Remove photograph ${i + 1}`}
                    title="Remove photograph"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#3D281D]/90 text-[#FAF6F0] border border-[#FAF6F0]/40 flex items-center justify-center shadow-sm hover:bg-[#200C03] hover:scale-105 transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.25} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#EFE7DC]">
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className="px-5 py-2.5 rounded-xl border border-[#E2D7C7] bg-[#FAF6F0] text-sm font-semibold text-[#3D281D] cursor-pointer"
            >
              Preview
            </button>
            <button
              type="submit"
              disabled={publishing || uploadingImages}
              className="px-6 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold hover:bg-[#2A1A12] disabled:opacity-60 cursor-pointer"
            >
              {publishing ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
