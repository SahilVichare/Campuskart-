import React from 'react';
import { HelpCircle, Mail, Flag } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { usePersistentForm } from '../hooks/usePersistentForm';

export const HelpSupportPage: React.FC = () => {
  const { showToast, user } = useMarketplace();
  const {
    values: reportForm,
    setField,
    clearDraft,
  } = usePersistentForm(
    'help_report',
    {
      reportProduct: '',
      reportText: '',
    },
    user?.id
  );

  const faqs = [
    {
      q: 'Who can buy and sell on Campus Kart?',
      a: 'Campus Kart is made exclusively for the Atharva University, Mumbai student community to discover affordable pre-loved finds and list items with ease.',
    },
    {
      q: 'How does campus pickup work?',
      a: 'After placing an order, you meet the seller at a public campus safe zone such as North Quad, Central Library Steps, or the Student Union.',
    },
    {
      q: 'What categories are allowed?',
      a: 'Cameras, electronics & tech, vinyl & audio, textbooks & notebooks, dorm finds, totes & bags, watches & jewellery, footwear (shoes, sneakers, sandals), sports equipment, and college essentials are all allowed. Only clothing and garments (shirts, T-shirts, jeans, trousers, dresses, jackets) are not permitted.',
    },
    {
      q: 'Is the online payment gateway live?',
      a: 'Currently Campus Kart runs a demonstration checkout flow so you can test ordering and tracking without real card or UPI charges.',
    },
  ];

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.reportProduct.trim() || !reportForm.reportText.trim()) return;
    showToast('Report submitted to Campus Kart Support.');
    clearDraft();
  };

  return (
    <div className="ck-page">
      <div className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl p-8 space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded bg-[#F2EBE0] text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
          HELP &amp; SUPPORT
        </span>
        <h1 className="font-serif-editorial text-4xl font-bold text-[#3D281D]">
          Campus Kart Help Centre
        </h1>
        <p className="text-sm text-[#6E5D52]">
          Answers for buyers and sellers, safety guidelines, and product reporting.
        </p>
      </div>

      {/* FAQs */}
      <div className="card-editorial rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#3D281D]" />
          <h2 className="font-serif-editorial text-2xl font-bold text-[#3D281D]">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="divide-y divide-[#EFE7DC]">
          {faqs.map((f) => (
            <div key={f.q} className="py-4">
              <h3 className="text-sm font-bold text-[#3D281D]">{f.q}</h3>
              <p className="text-xs text-[#6E5D52] mt-1 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div id="contact" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Info */}
        <div className="card-editorial rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#3D281D]" />
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Contact Support
            </h2>
          </div>
          <p className="text-xs text-[#6E5D52] leading-relaxed">
            Need help with a campus pickup, account verification, or order status?
          </p>
          <div className="text-xs space-y-1.5 text-[#3D281D]">
            <p>
              <strong>Email:</strong> support@campuskart.edu.in
            </p>
            <p>
              <strong>Campus Desk Hours:</strong> Mon–Sat, 10:00 AM – 6:00 PM IST
            </p>
          </div>
        </div>

        {/* Report a Product */}
        <form onSubmit={handleReport} className="card-editorial rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-[#B93838]" />
            <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
              Report a Product
            </h2>
          </div>
          <input
            required
            value={reportForm.reportProduct}
            onChange={(e) => setField('reportProduct', e.target.value)}
            placeholder="Product name or URL"
            className="w-full h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
          />
          <textarea
            required
            rows={3}
            value={reportForm.reportText}
            onChange={(e) => setField('reportText', e.target.value)}
            placeholder="Describe the issue (e.g. misleading condition, prohibited item)..."
            className="w-full p-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
          >
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
};
