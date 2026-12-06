import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import pool from './config/db.js';
import { validateEnv } from './config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEMO_PASSWORD = 'DemoPassword123!';
const DEMO_USERS = [
  {
    name: 'Riya Jadav',
    email: 'demo.seller1@atharvauniversity.edu.in',
    phone: '+91 98000 00001',
    college: 'Atharva University, Mumbai',
    degree: 'B.Tech.',
    academicYear: 'Third Year (TY)',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Sreshtha Kawa',
    email: 'demo.seller2@atharvauniversity.edu.in',
    phone: '+91 98000 00002',
    college: 'Atharva University, Mumbai',
    degree: 'BBA',
    academicYear: 'Second Year (SY)',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Sahil Vichare',
    email: 'demo.student@atharvauniversity.edu.in',
    phone: '+91 98000 00003',
    college: 'Atharva University, Mumbai',
    degree: 'BCA',
    academicYear: 'Second Year (SY)',
    role: 'student',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Aarav Sharma',
    email: 'demo.aarav@atharvauniversity.edu.in',
    phone: '+91 98000 00004',
    college: 'Atharva University, Mumbai',
    degree: 'B.Tech.',
    academicYear: 'Final Year',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Ananya Patel',
    email: 'demo.ananya@atharvauniversity.edu.in',
    phone: '+91 98000 00005',
    college: 'Atharva University, Mumbai',
    degree: 'B.Com.',
    academicYear: 'Third Year (TY)',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Kabir Verma',
    email: 'demo.kabir@atharvauniversity.edu.in',
    phone: '+91 98000 00006',
    college: 'Atharva University, Mumbai',
    degree: 'B.Sc. IT',
    academicYear: 'Second Year (SY)',
    studentVerified: false,
    verificationStatus: 'not-submitted',
  },
  {
    name: 'Meera Nair',
    email: 'demo.meera@atharvauniversity.edu.in',
    phone: '+91 98000 00007',
    college: 'Atharva University, Mumbai',
    degree: 'B.Des.',
    academicYear: 'Third Year (TY)',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Rohan Kulkarni',
    email: 'demo.rohan@atharvauniversity.edu.in',
    phone: '+91 98000 00008',
    college: 'Atharva University, Mumbai',
    degree: 'BMS',
    academicYear: 'First Year (FY)',
    studentVerified: false,
    verificationStatus: 'not-submitted',
  },
  {
    name: 'Ishita Joshi',
    email: 'demo.ishita@atharvauniversity.edu.in',
    phone: '+91 98000 00009',
    college: 'Atharva University, Mumbai',
    degree: 'B.Tech.',
    academicYear: 'Second Year (SY)',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Vivaan Gupta',
    email: 'demo.vivaan@atharvauniversity.edu.in',
    phone: '+91 98000 00010',
    college: 'Atharva University, Mumbai',
    degree: 'MBA',
    academicYear: 'Postgraduate',
    studentVerified: true,
    verificationStatus: 'approved',
  },
  {
    name: 'Demo Admin (Sample)',
    email: 'demo.admin@atharvauniversity.edu.in',
    phone: '+91 98000 00000',
    college: 'Atharva University, Mumbai',
    degree: 'Administration',
    academicYear: 'Staff',
    role: 'admin',
    studentVerified: true,
    verificationStatus: 'approved',
  },
];

const CATEGORIES_SEED = [
  ['cameras', 'Cameras', '35mm film cameras, instant shooters, lenses & camera straps from campus photo clubs.', '#F5EFE6', 'Camera'],
  ['electronics-tech', 'Electronics & Tech', 'Mechanical keyboards, chargers, adapters, earbuds & study-ready tech accessories.', '#F2EBE0', 'Laptop'],
  ['vinyl-audio', 'Vinyl & Audio', 'Portable turntables, studio headphones, speakers & acoustic gear for dorm listening.', '#EFE7DC', 'Disc3'],
  ['notebooks-books', 'Notebooks & Books', 'Engineering & management textbooks, dot-grid journals, reference guides & stationery.', '#F5EFE6', 'BookOpen'],
  ['dorm-finds', 'Dorm Finds', 'Warm brass desk lamps, pour-over kettles, organizers & cozy hostel room upgrades.', '#F2EBE0', 'Lamp'],
  ['totes-bags', 'Totes & Bags', 'Heavyweight canvas study totes, padded laptop daypacks & messenger bags.', '#EFE7DC', 'ShoppingBag'],
  ['watches-accessories', 'Watches & Accessories', 'Analog & digital watches, jewellery (rings, necklaces, bracelets), sunglasses & everyday carry.', '#F5EFE6', 'Watch'],
  ['college-essentials', 'College Essentials', 'Footwear (shoes, sneakers, sandals), scientific calculators, study timers & daily semester must-haves.', '#F2EBE0', 'Calculator'],
  ['sports-fitness', 'Sports & Fitness', 'Badminton rackets, footballs, table tennis sets, cricket bats, yoga mats & dorm fitness gear.', '#EFE7DC', 'Dumbbell'],
];

function loadInitialProducts() {
  const productsTsPath = path.resolve(__dirname, '../src/data/products.ts');
  const raw = fs.readFileSync(productsTsPath, 'utf8');
  const cleaned = raw
    .replace(/^import .*?;\s*$/gm, '')
    .replace(/export const INITIAL_PRODUCTS:\s*Product\[\]\s*=/, 'return ');
  const loader = new Function('CAMPUS_COLLEGE', cleaned);
  return loader('Atharva University, Mumbai');
}

async function seed() {
  validateEnv();

  // 1. Seed categories (idempotent)
  for (const cat of CATEGORIES_SEED) {
    await pool.execute(
      `INSERT IGNORE INTO categories (slug, name, short_description, bg_color, icon_name)
       VALUES (?, ?, ?, ?, ?)`,
      cat
    );
  }

  // 2. Seed demo accounts with bcrypt-hashed passwords (idempotent, never overwrites existing users)
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const demoUserIds = [];

  for (const demo of DEMO_USERS) {
    await pool.execute(
      `INSERT IGNORE INTO users (
         name, email, password_hash, phone, college, degree, academic_year,
         role, student_verified, verification_status, saved_addresses
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        demo.name,
        demo.email,
        passwordHash,
        demo.phone,
        demo.college,
        demo.degree,
        demo.academicYear,
        demo.role || 'student',
        demo.studentVerified ? 1 : 0,
        demo.verificationStatus,
        JSON.stringify([
          {
            id: 'addr-demo-1',
            label: 'Campus Hostel (Demo)',
            line1: 'Student Residence, Malad West',
            city: 'Mumbai',
            pincode: '400095',
          },
        ]),
      ]
    );

    const [rows] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [
      demo.email,
    ]);
    if (rows[0]) {
      demoUserIds.push(rows[0].id);
    }
  }

  // 3. Seed 54 demo products (6 per category, idempotent via INSERT IGNORE)
  const initialProducts = loadInitialProducts();
  const sellerPoolIds = demoUserIds.slice(0, 10);
  let insertedCount = 0;

  for (let i = 0; i < initialProducts.length; i++) {
    const p = initialProducts[i];
    const sellerId = sellerPoolIds[Math.floor(Math.random() * sellerPoolIds.length)];
    const [result] = await pool.execute(
      `INSERT IGNORE INTO products (
        id, seller_id, category_slug, name, brand, price, original_price,
        product_condition, stock, rating, images, description, usage_duration, defects,
        functional_status, accessories_included, warranty_info, refurbishment_details,
        specifications, campus_location, pickup_options, tags, recommended_degrees,
        availability, section_tag, sales_count, cart_add_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.id,
        sellerId,
        p.categorySlug,
        p.name,
        p.brand || 'Generic',
        p.price,
        p.originalPrice ?? null,
        p.condition || 'Good',
        p.stock ?? 1,
        p.rating ?? 4.8,
        JSON.stringify(p.images || []),
        p.description,
        p.usageDuration || null,
        p.defects || 'None reported.',
        p.functionalStatus || 'Tested prior to listing.',
        p.accessoriesIncluded || 'Item as pictured.',
        p.warrantyInfo || null,
        p.refurbishmentDetails || null,
        JSON.stringify(p.specifications || {}),
        p.seller?.campusLocation || 'Campus Main Gate',
        JSON.stringify(p.pickupOptions || ['Campus Main Gate']),
        JSON.stringify(p.tags || []),
        JSON.stringify(p.recommendedDegrees || []),
        p.availability || 'Available',
        p.sectionTag || 'recently-listed',
        p.salesCount || 0,
        p.cartAddCount || 0,
      ]
    );
    if (result.affectedRows > 0) {
      insertedCount++;
    }
  }

  console.log(
    `Seed complete: ${CATEGORIES_SEED.length} categories ensured, ${demoUserIds.length} demo accounts ensured, ${insertedCount} new demo products inserted (${initialProducts.length} total in dataset).`
  );
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
