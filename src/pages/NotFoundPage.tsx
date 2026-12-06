import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="ck-empty-state">
      <div className="inline-block px-3 py-1 rounded-full bg-[#F2EBE0] border border-[#DFD4C5] text-xs font-bold text-[#3D281D]">
        404 • PAGE NOT FOUND
      </div>
      <h1 className="font-serif-editorial text-4xl sm:text-5xl font-bold text-[#3D281D]">
        Lost in the Campus Stacks?
      </h1>
      <p className="text-sm text-[#7C6B5F] max-w-md mx-auto">
        The page you&apos;re looking for doesn&apos;t exist or has been moved to another shelf in
        the Campus Kart archive.
      </p>
      <div className="pt-2 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </Link>
        <Link
          to="/explore"
          className="px-5 py-2.5 rounded-xl border border-[#E2D7C7] bg-[#FDFBF7] text-sm font-semibold text-[#3D281D]"
        >
          Explore Finds
        </Link>
      </div>
    </div>
  );
};
