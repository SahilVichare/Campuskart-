import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Leaf, ShieldCheck } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="ck-page">
      <div className="bg-[#F3ECE1] border border-[#DFD4C5] rounded-2xl p-8 sm:p-10 space-y-3">
        <span className="inline-block px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          OUR MISSION
        </span>
        <h1 className="font-serif-editorial text-4xl font-bold text-[#3D281D]">
          About Campus Kart
        </h1>
        <p className="text-sm sm:text-base text-[#5E4D42] max-w-[660px] leading-relaxed">
          Campus Kart was born out of a simple dorm-room observation: every May, graduating seniors
          leave behind perfectly good film cameras, scientific calculators, textbooks, and desk
          lamps — while incoming freshmen buy the exact same items brand new.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card-editorial rounded-2xl p-6 space-y-2">
          <Leaf className="w-6 h-6 text-[#3D281D]" />
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Circular Campus Living
          </h2>
          <p className="text-xs text-[#6E5D52] leading-relaxed">
            Extending the life of electronics, books, and dorm gear cuts campus waste and keeps
            affordable tools circulating across batches.
          </p>
        </div>
        <div className="card-editorial rounded-2xl p-6 space-y-2">
          <HeartHandshake className="w-6 h-6 text-[#3D281D]" />
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Made for Atharva Students
          </h2>
          <p className="text-xs text-[#6E5D52] leading-relaxed">
            A marketplace exclusively for the Atharva University student community — built to buy
            and sell pre-loved essentials with ease.
          </p>
        </div>
        <div className="card-editorial rounded-2xl p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#3D281D]" />
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Honest Condition Stamps
          </h2>
          <p className="text-xs text-[#6E5D52] leading-relaxed">
            Every listing clearly states usage duration, defects, and accessories so buyers know
            exactly what they are picking up.
          </p>
        </div>
      </div>

      <div className="card-editorial rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Ready to pass something on?
          </h3>
          <p className="text-xs text-[#7C6B5F]">
            Tagline: &ldquo;Your Campus. Your Finds. Your Kart.&rdquo;
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/explore"
            className="px-4 py-2.5 rounded-xl border border-[#E2D7C7] bg-[#FAF6F0] text-xs font-semibold text-[#3D281D]"
          >
            Browse Finds
          </Link>
          <Link
            to="/sell"
            className="px-4 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
          >
            Sell Your Stuff
          </Link>
        </div>
      </div>
    </div>
  );
};
