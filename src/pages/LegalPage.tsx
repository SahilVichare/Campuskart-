import React from 'react';
import { Link, useParams } from 'react-router-dom';

const LEGAL_DOCS: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Student Data We Collect',
        body: 'Campus Kart collects your name, college email, phone number, and campus pickup preferences solely to facilitate peer-to-peer student transactions.',
      },
      {
        heading: '2. Local Storage & Session Data',
        body: 'In this web application, your cart, wishlist, and demonstration orders are stored locally in your browser so your session persists cleanly.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Campus Eligibility',
        body: 'Campus Kart is designed for college students buying and selling pre-owned academic, tech, audio, camera, and dorm essentials.',
      },
      {
        heading: '2. Prohibited Categories',
        body: 'Clothing and garments (such as shirts, T-shirts, jeans, trousers, dresses, and jackets), as well as hazardous or illegal items, are not permitted on Campus Kart. Footwear, jewellery, watches, electronics, books, bags, and college essentials are allowed.',
      },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Campus Pickup Inspection',
        body: 'Buyers should inspect the item’s condition, accessories, and functionality in person at the campus pickup spot before completing handover.',
      },
      {
        heading: '2. Order Cancellations',
        body: 'Orders may be cancelled any time before handover at no fee.',
      },
    ],
  },
  'seller-guidelines': {
    title: 'Seller & Safety Guidelines',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Honest Condition Disclosure',
        body: 'Always upload 3–4 real angles of your item and disclose any scratches, defects, or refurbishment work accurately.',
      },
      {
        heading: '2. Safe Campus Meetups',
        body: 'Always meet during daylight hours at well-lit public campus zones such as North Quad, Central Library Steps, or the Student Union.',
      },
    ],
  },
};

export const LegalPage: React.FC = () => {
  const { doc } = useParams<{ doc: string }>();
  const activeKey = doc && LEGAL_DOCS[doc] ? doc : 'terms';
  const content = LEGAL_DOCS[activeKey];

  return (
    <div className="ck-page">
      <div className="flex flex-wrap gap-2">
        {Object.entries(LEGAL_DOCS).map(([key, item]) => (
          <Link
            key={key}
            to={`/legal/${key}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
              key === activeKey
                ? 'bg-[#3D281D] text-[#FAF6F0] border-[#3D281D]'
                : 'bg-[#FDFBF7] text-[#5E4D42] border-[#E6DDD0]'
            }`}
          >
            {item.title}
          </Link>
        ))}
      </div>

      <div className="card-editorial rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="border-b border-[#EFE7DC] pb-4">
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D]">
            {content.title}
          </h1>
          <p className="text-xs text-[#7C6B5F] mt-1">Last updated: {content.updated}</p>
        </div>

        <div className="space-y-5">
          {content.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h2 className="text-sm font-bold text-[#3D281D]">{sec.heading}</h2>
              <p className="text-sm text-[#5E4D42] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
