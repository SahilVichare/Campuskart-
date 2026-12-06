import type { Category } from '../types/marketplace';

export const CATEGORIES: Category[] = [
  {
    slug: 'cameras',
    name: 'Cameras',
    shortDescription: '35mm film cameras, instant shooters, lenses & camera straps from campus photo clubs.',
    bgColor: '#F5EFE6',
    iconName: 'Camera',
    itemCountLabel: '6 products',
  },
  {
    slug: 'electronics-tech',
    name: 'Electronics & Tech',
    shortDescription: 'Mechanical keyboards, chargers, adapters, earbuds & study-ready tech accessories.',
    bgColor: '#F2EBE0',
    iconName: 'Laptop',
    itemCountLabel: '6 products',
  },
  {
    slug: 'vinyl-audio',
    name: 'Vinyl & Audio',
    shortDescription: 'Portable turntables, studio headphones, speakers & acoustic gear for dorm listening.',
    bgColor: '#EFE7DC',
    iconName: 'Disc3',
    itemCountLabel: '6 products',
  },
  {
    slug: 'notebooks-books',
    name: 'Notebooks & Books',
    shortDescription: 'Engineering & management textbooks, dot-grid journals, reference guides & stationery.',
    bgColor: '#F5EFE6',
    iconName: 'BookOpen',
    itemCountLabel: '6 products',
  },
  {
    slug: 'dorm-finds',
    name: 'Dorm Finds',
    shortDescription: 'Warm brass desk lamps, pour-over kettles, organizers & cozy hostel room upgrades.',
    bgColor: '#F2EBE0',
    iconName: 'Lamp',
    itemCountLabel: '6 products',
  },
  {
    slug: 'totes-bags',
    name: 'Totes & Bags',
    shortDescription: 'Heavyweight canvas study totes, padded laptop daypacks & messenger bags.',
    bgColor: '#EFE7DC',
    iconName: 'ShoppingBag',
    itemCountLabel: '6 products',
  },
  {
    slug: 'watches-accessories',
    name: 'Watches & Accessories',
    shortDescription: 'Analog & digital watches, jewellery (rings, necklaces, bracelets), sunglasses & everyday carry.',
    bgColor: '#F5EFE6',
    iconName: 'Watch',
    itemCountLabel: '6 products',
  },
  {
    slug: 'college-essentials',
    name: 'College Essentials',
    shortDescription: 'Footwear (shoes, sneakers, sandals), scientific calculators, study timers & daily semester must-haves.',
    bgColor: '#F2EBE0',
    iconName: 'Calculator',
    itemCountLabel: '6 products',
  },
  {
    slug: 'sports-fitness',
    name: 'Sports & Fitness',
    shortDescription: 'Badminton rackets, footballs, table tennis sets, cricket bats, yoga mats & dorm fitness gear.',
    bgColor: '#EFE7DC',
    iconName: 'Dumbbell',
    itemCountLabel: '6 products',
  },
];

export const getCategoryBySlug = (slug: string): Category | undefined =>
  CATEGORIES.find((c) => c.slug === slug);
