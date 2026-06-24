/**
 * ParkingSetu Shared TypeScript Types
 */

export type UserRole = 'DRIVER' | 'OWNER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
}

export interface ParkingSpace {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  capacity: number;
  vehicleTypes: ('2-wheeler' | '4-wheeler' | 'heavy')[];
  hourlyPrice: number;
  images: string[];
  amenities: string[];
  verificationStatus: 'PENDING' | 'VERIFIED' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  bookingId: string;
  userId: string;
  parkingId: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  bookingStatus: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  createdAt: string;
}

export interface Payment {
  paymentId: string;
  bookingId: string;
  userId: string;
  amount: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  parkingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  parkingId: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'verification' | 'info';
  read: boolean;
  createdAt: string;
}

export interface OwnerEarning {
  id: string;
  ownerId: string;
  bookingId: string;
  amount: number;
  status: 'PENDING' | 'WITHDRAWN';
  createdAt: string;
}
