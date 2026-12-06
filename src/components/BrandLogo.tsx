import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const sizeClass =
    size === 'sm' ? 'h-10 w-auto' : size === 'lg' ? 'h-20 w-auto' : 'h-12 w-auto';

  return (
    <img
      src="/campus-kart-logo.png"
      alt="Campus Kart — Your Campus. Your Finds. Your Kart."
      className={`${sizeClass} object-contain block shrink-0`}
    />
  );
};
