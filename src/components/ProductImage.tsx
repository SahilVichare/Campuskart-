import React, { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({ src, alt, className = '' }) => {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3ECE2] text-[#7C6B5F] p-4 text-center ${className}`}
      >
        <span className="font-serif-editorial text-sm font-semibold text-[#3D281D]">{alt}</span>
        <span className="text-[11px] mt-1 opacity-75">Campus Kart Archive</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
