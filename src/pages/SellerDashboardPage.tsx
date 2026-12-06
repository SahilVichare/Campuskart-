import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';
import { ProductImage } from '../components/ProductImage';
import type { Product } from '../types/marketplace';

export const SellerDashboardPage: React.FC = () => {
  const { products, orders, user, updateProduct, deleteProduct, logout } = useMarketplace();
  const [tab, setTab] = useState<'all' | 'active' | 'sold' | 'orders'>('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStatus, setEditStatus] = useState<Product['availability']>('Available');

  const myListings = products.slice(0, 6);
  const activeListings = myListings.filter((p) => p.availability === 'Available');
  const soldListings = myListings.filter((p) => p.availability === 'Sold');

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditPrice(String(p.price));
    setEditStatus(p.availability);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateProduct(editing.id, {
      price: Number(editPrice) || editing.price,
      availability: editStatus,
    });
    setEditing(null);
  };

  const displayedListings =
    tab === 'active' ? activeListings : tab === 'sold' ? soldListings : myListings;

  return (
    <div className="ck-page-compact">
      {/* Header */}
      <div className="bg-[#F2EBE0] border border-[#DFD4C5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
            SELLER DASHBOARD
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D] mt-1">
            Welcome, {user?.name || 'Campus Seller'}
          </h1>
          <p className="text-xs text-[#5E4D42]">
            {user?.college || 'Verified Campus Seller'} • Manage listings, prices &amp; orders
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/sell"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
          {user && (
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 rounded-xl border border-[#CBBCA8] bg-white/80 text-xs font-semibold text-[#3D281D] cursor-pointer"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Sales Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-editorial rounded-2xl p-4">
          <p className="text-xs text-[#7C6B5F]">Active Listings</p>
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
            {activeListings.length}
          </p>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <p className="text-xs text-[#7C6B5F]">Sold Products</p>
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
            {soldListings.length}
          </p>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <p className="text-xs text-[#7C6B5F]">Pending Orders</p>
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
            {orders.length}
          </p>
        </div>
        <div className="card-editorial rounded-2xl p-4">
          <p className="text-xs text-[#7C6B5F]">Sales Summary</p>
          <p className="font-serif-editorial text-2xl font-bold text-[#3D281D] mt-1">
            {formatINR(orders.reduce((s, o) => s + o.total, 0))}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6DDD0] pb-3">
        {[
          { id: 'all', label: 'My Listings' },
          { id: 'active', label: 'Active Listings' },
          { id: 'sold', label: 'Sold Products' },
          { id: 'orders', label: 'Pending Orders' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-[#3D281D] text-[#FAF6F0]'
                : 'bg-[#FDFBF7] border border-[#E6DDD0] text-[#5E4D42]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' ? (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="card-editorial rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono text-sm font-bold text-[#3D281D]">{order.id}</p>
                <p className="text-xs text-[#7C6B5F]">
                  {order.items.length} item(s) • {order.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-[#3D281D]">{formatINR(order.total)}</span>
                <Link
                  to={`/track-order/${order.id}`}
                  className="px-3 py-1.5 rounded-lg bg-[#F2EBE0] text-xs font-semibold text-[#3D281D]"
                >
                  View Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {displayedListings.map((p) => (
            <div
              key={p.id}
              className="card-editorial rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#F2EBE0] shrink-0">
                  <ProductImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <Link
                    to={`/product/${p.id}`}
                    className="font-serif-editorial text-base font-semibold text-[#3D281D] hover:underline"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-[#7C6B5F]">
                    {formatINR(p.price)} • {p.condition} • Status: {p.availability}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2D7C7] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2D7C7] bg-[#F5EFE6] text-xs font-semibold text-[#5E4D42] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Listing Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="max-w-sm w-full bg-[#FDFBF7] border border-[#E6DDD0] rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Edit {editing.name}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">Price (₹)</label>
              <input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E4D42] mb-1">
                Availability
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as Product['availability'])}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-sm"
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-[#E2D7C7] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
