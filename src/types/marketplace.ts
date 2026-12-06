export type ProductCondition = 'Like New' | 'Good' | 'Fair' | 'Refurbished';

export type CategorySlug =
  | 'cameras'
  | 'electronics-tech'
  | 'vinyl-audio'
  | 'notebooks-books'
  | 'dorm-finds'
  | 'totes-bags'
  | 'watches-accessories'
  | 'college-essentials'
  | 'sports-fitness';

export interface Category {
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  bgColor: string;
  iconName: string;
  itemCountLabel: string;
}

export interface SellerInfo {
  id: string;
  name: string;
  degree: string;
  college: string;
  campusLocation: string;
  rating: number;
  memberSince: string;
  studentVerified?: boolean;
}

export interface Product {
  id: string;
  name: string;
  categorySlug: CategorySlug;
  brand: string;
  price: number; // INR
  originalPrice?: number; // INR
  condition: ProductCondition;
  stock: number; // Available stock units
  rating: number; // 1.0 - 5.0 (no written reviews)
  images: string[]; // 3-4 distinct angle images
  description: string;
  usageDuration?: string;
  defects: string;
  functionalStatus: string;
  accessoriesIncluded: string;
  warrantyInfo?: string;
  refurbishmentDetails?: string;
  specifications: Record<string, string>;
  seller: SellerInfo;
  availability: 'Available' | 'Reserved' | 'Sold' | 'Out of Stock';
  sectionTag: 'trending' | 'recently-listed' | 'featured';
  listedTimeAgo: string;
  createdAt: string; // ISO timestamp for chronological sorting
  salesCount?: number;
  cartAddCount?: number;
  pickupOptions: string[];
  tags: string[];
  recommendedDegrees?: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  condition: ProductCondition;
  sellerLocation: string;
}

export type OrderStatus = 'Order Placed' | 'Confirmed' | 'Ready for Pickup / Shipped' | 'Delivered';

export interface Order {
  id: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  deliveryMethod: 'campus-pickup' | 'hostel-delivery';
  pickupSpot?: string;
  address?: {
    fullName: string;
    phone: string;
    email: string;
    college: string;
    line1: string;
    city: string;
    pincode: string;
  };
  paymentMethod: 'upi-demo' | 'card-demo' | 'cash-on-pickup';
  status: OrderStatus;
  paymentDemoNote: string;
}

export type VerificationStatus = 'not-submitted' | 'pending' | 'approved' | 'rejected';

export interface VerificationRequest {
  id: string;
  userId: string;
  fullName: string;
  college: string;
  degree: string;
  academicYear: string;
  documentName: string;
  documentDataUrl: string; // Restricted to authorised admin view only
  status: VerificationStatus;
  submittedAt: string;
  adminNote?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  degree: string;
  academicYear: string;
  role?: 'student' | 'admin';
  studentVerified: boolean;
  verificationStatus: VerificationStatus;
  savedAddresses: {
    id: string;
    label: string;
    line1: string;
    city: string;
    pincode: string;
  }[];
}

export interface ChatMessage {
  id: string;
  conversationId?: string;
  senderId?: string;
  sender: 'buyer' | 'seller';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id?: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage: string;
  buyerId?: string;
  buyerName?: string;
  sellerId: string;
  sellerName: string;
  sellerDegree: string;
  sellerCollege: string;
  sellerVerified: boolean;
  messages: ChatMessage[];
  blocked?: boolean;
  reported?: boolean;
}
