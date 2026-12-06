import React from 'react';
import { Link } from 'react-router-dom';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="ck-page">
      <div className="bg-[#F2EBE0] border border-[#DFD4C5] rounded-2xl p-8 space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          STUDENT MARKETPLACE GUIDE
        </span>
        <h1 className="font-serif-editorial text-4xl font-bold text-[#3D281D]">
          How Campus Kart Works
        </h1>
        <p className="text-sm text-[#5E4D42]">
          Simple peer-to-peer buying and selling built around your campus quad.
        </p>
      </div>

      {/* Buying & Selling Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-editorial rounded-2xl p-6 space-y-4">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">For Buyers</h2>
          <ol className="space-y-3 text-sm text-[#5E4D42]">
            <li>
              <strong className="text-[#3D281D]">1. Search &amp; Filter:</strong> Browse by
              category, condition, or campus location.
            </li>
            <li>
              <strong className="text-[#3D281D]">2. Inspect Details:</strong> Check 3–4 product
              photos, condition notes, and category specifications.
            </li>
            <li>
              <strong className="text-[#3D281D]">3. Reserve &amp; Pickup:</strong> Choose Campus
              Quad Pickup (free) or Hostel Delivery.
            </li>
          </ol>
        </div>

        <div className="card-editorial rounded-2xl p-6 space-y-4">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">For Sellers</h2>
          <ol className="space-y-3 text-sm text-[#5E4D42]">
            <li>
              <strong className="text-[#3D281D]">01. Snap:</strong> Upload 3–4 clear photos and
              note any scratches or included accessories.
            </li>
            <li>
              <strong className="text-[#3D281D]">02. Match:</strong> Interested students on your
              campus message or place an order.
            </li>
            <li>
              <strong className="text-[#3D281D]">03. Swap:</strong> Meet at a busy campus safe
              zone on campus with your fellow Atharva University student.
            </li>
          </ol>
        </div>
      </div>

      {/* Condition Stamp Guide */}
      <section id="condition-guide" className="card-editorial rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
          Condition Stamp Guide
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#EFE7DC] border border-[#DFD4C5]">
            <p className="text-xs font-bold uppercase text-[#3D281D]">Like New</p>
            <p className="text-xs text-[#3D281D] mt-1">
              Minimal signs of use. Looks and functions nearly brand-new.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F2EBE0] border border-[#DFD4C5]">
            <p className="text-xs font-bold uppercase text-[#3D281D]">Good</p>
            <p className="text-xs text-[#3D281D] mt-1">
              Fully functional with minor cosmetic signs of normal student wear.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5EFE6] border border-[#DFD4C5]">
            <p className="text-xs font-bold uppercase text-[#5E4D42]">Fair</p>
            <p className="text-xs text-[#5E4D42] mt-1">
              Functional with visible signs of usage, priced affordably.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5EFE6] border border-[#DFD4C5]">
            <p className="text-xs font-bold uppercase text-[#3D281D]">Refurbished</p>
            <p className="text-xs text-[#3D281D] mt-1">
              Restored and tested, with repair or replaced-part details explicitly disclosed.
            </p>
          </div>
        </div>
      </section>

      <div className="text-center">
        <Link
          to="/sell"
          className="inline-block px-6 py-3 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          List an Item Now
        </Link>
      </div>
    </div>
  );
};
