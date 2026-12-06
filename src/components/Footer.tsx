import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FAF6F0] border-t border-[#E6DDD0] mt-16">
      <div className="ck-container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#E6DDD0]">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-xs font-medium text-[#5E4D42]">
              Your Campus. Your Finds. Your Kart.
            </p>
            <p className="text-xs leading-relaxed text-[#7C6B5F] max-w-[260px]">
              A peer-to-peer student marketplace built for circular campus living — textbooks,
              tech, cameras, and dorm essentials passed from senior to junior.
            </p>
          </div>

          {/* Col 2: Marketplace */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#3D281D] mb-3.5">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-[#6E5D52]">
              <li>
                <Link to="/explore" className="hover:text-[#3D281D] transition-colors">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/#discover"
                  className="hover:text-[#3D281D] transition-colors"
                >
                  Discover
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?section=recently-listed"
                  className="hover:text-[#3D281D] transition-colors"
                >
                  Recently Listed
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#3D281D] transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Campus Culture */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#3D281D] mb-3.5">
              Campus Culture
            </h4>
            <ul className="space-y-2 text-xs text-[#6E5D52]">
              <li>
                <Link to="/sell" className="hover:text-[#3D281D] transition-colors">
                  Sell Your Stuff
                </Link>
              </li>
              <li>
                <Link
                  to="/how-it-works#condition-guide"
                  className="hover:text-[#3D281D] transition-colors"
                >
                  Condition Stamp Guide
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#3D281D] transition-colors">
                  Student Marketplace Guide
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#3D281D] transition-colors">
                  About Campus Kart
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Support */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#3D281D] mb-3.5">
              Support
            </h4>
            <ul className="space-y-2 text-xs text-[#6E5D52]">
              <li>
                <Link to="/help" className="hover:text-[#3D281D] transition-colors">
                  Help Centre
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=verification" className="hover:text-[#3D281D] transition-colors">
                  Student Verification
                </Link>
              </li>
              <li>
                <Link
                  to="/legal/seller-guidelines"
                  className="hover:text-[#3D281D] transition-colors"
                >
                  Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/help#contact" className="hover:text-[#3D281D] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/legal/terms" className="hover:text-[#3D281D] transition-colors">
                  Terms &amp; Privacy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7C6B5F]">
          <p>© 2026 Campus Kart • Made for Indian Campuses</p>
          <p className="font-handwritten text-base text-[#5E4D42]">
            Pre-loved, Not Forgotten.
          </p>
        </div>
      </div>
    </footer>
  );
};
