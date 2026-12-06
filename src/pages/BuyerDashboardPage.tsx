import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Package, Settings, User } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../utils/formatCurrency';

export const BuyerDashboardPage: React.FC = () => {
  const { user, orders, wishlist, products, updateUserProfile, addSavedAddress, logout } =
    useMarketplace();
  const [tab, setTab] = useState<'profile' | 'orders' | 'wishlist' | 'addresses' | 'settings'>(
    'orders'
  );
  const [newLabel, setNewLabel] = useState('');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPin, setNewPin] = useState('');

  const savedItems = products.filter((p) => wishlist.includes(p.id));

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim()) return;
    addSavedAddress({
      label: newLabel || 'Hostel',
      line1: newLine1,
      city: newCity || 'Mumbai',
      pincode: newPin || '400001',
    });
    setNewLabel('');
    setNewLine1('');
    setNewCity('');
    setNewPin('');
  };

  return (
    <div className="ck-page-compact">
      <div className="bg-[#EFE7DC] border border-[#DFD4C5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
            BUYER DASHBOARD
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D] mt-1">
            Hello, {user?.name || 'Campus Buyer'}
          </h1>
          <p className="text-xs text-[#3D281D]">
            {user?.college || 'Student Member'} • Track orders, saved addresses &amp; wishlist
          </p>
        </div>
        {user && (
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-white/80 border border-[#DFD4C5] text-xs font-semibold text-[#3D281D] self-start sm:self-auto cursor-pointer"
          >
            Sign Out
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6DDD0] pb-3">
        {[
          { id: 'orders', label: 'My Orders', icon: <Package className="w-3.5 h-3.5" /> },
          { id: 'profile', label: 'My Profile', icon: <User className="w-3.5 h-3.5" /> },
          { id: 'wishlist', label: 'Wishlist', icon: <Heart className="w-3.5 h-3.5" /> },
          { id: 'addresses', label: 'Saved Addresses', icon: <MapPin className="w-3.5 h-3.5" /> },
          { id: 'settings', label: 'Account Settings', icon: <Settings className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-[#3D281D] text-[#FAF6F0]'
                : 'bg-[#FDFBF7] border border-[#E6DDD0] text-[#5E4D42]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="card-editorial rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono text-sm font-bold text-[#3D281D]">{order.id}</p>
                <p className="text-xs text-[#7C6B5F]">
                  {order.items.map((i) => i.name).join(', ')} • Status: {order.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-[#3D281D]">{formatINR(order.total)}</span>
                <Link
                  to={`/track-order/${order.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
                >
                  Track Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'profile' && (
        <div className="card-editorial rounded-2xl p-6 max-w-lg space-y-3 text-sm">
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">My Profile</h2>
          <p>
            <span className="text-[#7C6B5F]">Name:</span>{' '}
            <strong>{user?.name || 'Guest Student'}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">Email:</span>{' '}
            <strong>{user?.email || 'Not signed in'}</strong>
          </p>
          <p>
            <span className="text-[#7C6B5F]">College:</span>{' '}
            <strong>{user?.college || '—'}</strong>
          </p>
          {!user && (
            <Link
              to="/login"
              className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
            >
              Sign In to Edit Profile
            </Link>
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="card-editorial rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Saved Wishlist ({savedItems.length})
            </h2>
            <Link to="/wishlist" className="text-xs font-semibold underline text-[#3D281D]">
              Open Full Wishlist
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedItems.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className="p-3 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] flex items-center justify-between gap-3"
              >
                <span className="text-sm font-semibold text-[#3D281D] truncate">{item.name}</span>
                <span className="text-xs font-bold text-[#3D281D] shrink-0">
                  {formatINR(item.price)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-editorial rounded-2xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Saved Addresses
            </h2>
            {(user?.savedAddresses || []).length === 0 ? (
              <p className="text-xs text-[#7C6B5F]">No saved addresses yet.</p>
            ) : (
              user?.savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] text-xs"
                >
                  <p className="font-bold text-[#3D281D]">{addr.label}</p>
                  <p className="text-[#5E4D42] mt-0.5">
                    {addr.line1}, {addr.city} - {addr.pincode}
                  </p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddAddress} className="card-editorial rounded-2xl p-6 space-y-3">
            <h3 className="font-serif-editorial text-lg font-bold text-[#3D281D]">
              Add Hostel / PG Address
            </h3>
            <input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Label (e.g. Hostel 4)"
              className="w-full h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
            />
            <input
              required
              value={newLine1}
              onChange={(e) => setNewLine1(e.target.value)}
              placeholder="Room / Street Address"
              className="w-full h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="City"
                className="w-full h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
              />
              <input
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="PIN Code"
                className="w-full h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'settings' && (
        <div className="card-editorial rounded-2xl p-6 max-w-lg space-y-4">
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Account Settings
          </h2>
          <p className="text-xs text-[#7C6B5F]">
            Switch your active campus or update your display name.
          </p>
          <button
            type="button"
            onClick={() => updateUserProfile({ college: 'St. Xavier’s College, Mumbai' })}
            className="px-4 py-2 rounded-lg bg-[#F2EBE0] border border-[#DFD4C5] text-xs font-semibold text-[#3D281D] cursor-pointer"
          >
            Set Default Campus to St. Xavier&apos;s
          </button>
        </div>
      )}
    </div>
  );
};
