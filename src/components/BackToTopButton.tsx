import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const { activeChatProductId } = useMarketplace();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || activeChatProductId) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-10 h-10 rounded-full bg-[#200C03] text-[#FAF6F0] border border-[#4A3123] shadow-md flex items-center justify-center hover:bg-[#3A2014] hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
