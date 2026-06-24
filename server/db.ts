import fs from 'fs';
import path from 'path';
import { User, ParkingSpace, Booking, Payment, Review, Favorite, Notification, OwnerEarning } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'parking_db.json');

interface Schema {
  users: User[];
  parkingSpaces: ParkingSpace[];
  bookings: Booking[];
  payments: Payment[];
  reviews: Review[];
  favorites: Favorite[];
  notifications: Notification[];
  ownerEarnings: OwnerEarning[];
}

// Seed Data
const initialUsers: User[] = [
  {
    id: 'user_1',
    name: 'Lakshay Gupta',
    email: 'driver@parkingsetu.in',
    role: 'DRIVER',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_2',
    name: 'Rajesh Kumar',
    email: 'owner@parkingsetu.in',
    role: 'OWNER',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_3',
    name: 'Amit Sharma',
    email: 'admin@parkingsetu.in',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    createdAt: new Date().toISOString()
  }
];

const initialParkingSpaces: ParkingSpace[] = [
  {
    id: 'park_1',
    ownerId: 'user_2',
    title: 'Safe Gate Parking Colaba',
    description: 'Highly secure, gated multi-level parking lot located right near Gateway of India. Perfect for tourists and shoppers. 24/7 CCTV camera coverage, security guard on site, and electric vehicle charging slots available.',
    address: 'Apollo Bandar, Colaba',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    latitude: 18.9220,
    longitude: 72.8347,
    capacity: 25,
    vehicleTypes: ['2-wheeler', '4-wheeler'],
    hourlyPrice: 80,
    images: [
      'https://images.unsplash.com/photo-1506521788723-868114856940?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['CCTV', 'Security Guard', 'EV Charger', 'Covered', '24/7 Access'],
    verificationStatus: 'VERIFIED',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'park_2',
    ownerId: 'user_2',
    title: 'Connaught Place Block-E Secure Slot',
    description: 'Underground basements of Block-E, Connaught Place. Provides excellent protection against summer heat and pollution. Dedicated valet option available. Suitable for both short-term business visits and long-term parking.',
    address: 'E-Block Inner Circle, Connaught Place',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    latitude: 28.6304,
    longitude: 77.2177,
    capacity: 15,
    vehicleTypes: ['4-wheeler'],
    hourlyPrice: 100,
    images: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1621929747188-0b4dc284980c?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['CCTV', 'Covered', 'Security Guard'],
    verificationStatus: 'VERIFIED',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'park_3',
    ownerId: 'owner_3_temp',
    title: 'Koramangala 80ft Road Safe Haven',
    description: 'Spacious open-ground private plot convert into secure parking right off Koramangala 80 Feet Road. Fully lighted, fenced with barbed wire, and secured with physical guards. Ideal for SUV parking.',
    address: '15, 80 Feet Rd, Koramangala 4th Block',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    latitude: 12.9345,
    longitude: 77.6265,
    capacity: 30,
    vehicleTypes: ['2-wheeler', '4-wheeler', 'heavy'],
    hourlyPrice: 60,
    images: [
      'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['CCTV', '24/7 Access', 'Security Guard'],
    verificationStatus: 'VERIFIED',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'park_4',
    ownerId: 'user_2',
    title: 'Koregaon Park Lane 5 Garage Spot',
    description: 'Private lockup garage space available for booking. Fits small and medium cars. Safe, secure, and shielded from dust and rain.',
    address: 'Lane 5, Koregaon Park',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
    latitude: 18.5362,
    longitude: 73.8930,
    capacity: 5,
    vehicleTypes: ['2-wheeler', '4-wheeler'],
    hourlyPrice: 50,
    images: [
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Covered', 'CCTV', '24/7 Access'],
    verificationStatus: 'PENDING',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const initialReviews: Review[] = [
  {
    id: 'rev_1',
    userId: 'user_1',
    userName: 'Lakshay Gupta',
    parkingId: 'park_1',
    rating: 5,
    comment: 'Super easy to find and extremely secure! Pariking space is located right in the hub of Colaba.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev_2',
    userId: 'user_3',
    userName: 'Amit Sharma',
    parkingId: 'park_1',
    rating: 4,
    comment: 'Slightly busy during weekends, but the guards managed everything well. Highly recommended!',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev_3',
    userId: 'user_1',
    userName: 'Lakshay Gupta',
    parkingId: 'park_2',
    rating: 5,
    comment: 'Excellent shade parking. Helped keep my vehicle cool during Delhi high heat.',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

class ParkingDatabase {
  private schema: Schema = {
    users: [],
    parkingSpaces: [],
    bookings: [],
    payments: [],
    reviews: [],
    favorites: [],
    notifications: [],
    ownerEarnings: []
  };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        this.schema = JSON.parse(raw);
      } else {
        this.schema = {
          users: initialUsers,
          parkingSpaces: initialParkingSpaces,
          bookings: [],
          payments: [],
          reviews: initialReviews,
          favorites: [],
          notifications: [],
          ownerEarnings: []
        };
        this.save();
      }
    } catch (e) {
      console.error('Error loading database. Initializing empty DB...', e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.schema, null, 2), 'utf8');
    } catch (e) {
      console.error('Error writing to database.json:', e);
    }
  }

  // Auth Operations
  getUserByEmail(email: string): User | undefined {
    return this.schema.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id: string): User | undefined {
    return this.schema.users.find(u => u.id === id);
  }

  createUser(name: string, email: string, role: 'DRIVER' | 'OWNER' | 'ADMIN'): User {
    const existing = this.getUserByEmail(email);
    if (existing) {
      throw new Error('User already exists with this email address');
    }
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      role,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString()
    };
    this.schema.users.push(newUser);
    this.save();
    return newUser;
  }

  getUsers(): User[] {
    return this.schema.users;
  }

  updateUserRole(userId: string, role: 'DRIVER' | 'OWNER' | 'ADMIN'): User {
    const user = this.schema.users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');
    user.role = role;
    this.save();
    return user;
  }

  // Parking Operations
  getParkingSpaces(filters?: { city?: string; vehicleType?: string; status?: 'PENDING' | 'VERIFIED' | 'SUSPENDED' }): ParkingSpace[] {
    let spaces = this.schema.parkingSpaces;
    if (filters) {
      if (filters.city) {
        spaces = spaces.filter(s => s.city.toLowerCase().includes(filters.city!.toLowerCase()));
      }
      if (filters.vehicleType) {
        spaces = spaces.filter(s => s.vehicleTypes.includes(filters.vehicleType as any));
      }
      if (filters.status) {
        spaces = spaces.filter(s => s.verificationStatus === filters.status);
      }
    }
    return spaces;
  }

  getParkingSpaceById(id: string): ParkingSpace | undefined {
    return this.schema.parkingSpaces.find(s => s.id === id);
  }

  createParkingSpace(data: Omit<ParkingSpace, 'id' | 'createdAt' | 'updatedAt' | 'verificationStatus'>): ParkingSpace {
    const newSpace: ParkingSpace = {
      ...data,
      id: `park_${Date.now()}`,
      verificationStatus: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.schema.parkingSpaces.push(newSpace);
    this.save();
    return newSpace;
  }

  updateParkingSpace(id: string, data: Partial<ParkingSpace>): ParkingSpace {
    const idx = this.schema.parkingSpaces.findIndex(s => s.id === id);
    if (idx === -1) throw new Error('Parking space not found');

    const updated = {
      ...this.schema.parkingSpaces[idx],
      ...data,
      updatedAt: new Date().toISOString()
    };
    this.schema.parkingSpaces[idx] = updated;
    this.save();
    return updated;
  }

  deleteParkingSpace(id: string): boolean {
    const initialLen = this.schema.parkingSpaces.length;
    this.schema.parkingSpaces = this.schema.parkingSpaces.filter(s => s.id !== id);
    if (this.schema.parkingSpaces.length < initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Booking Operations
  getBookings(filters?: { userId?: string; ownerId?: string; parkingId?: string }): Booking[] {
    let bookings = this.schema.bookings;
    if (filters) {
      if (filters.userId) {
        bookings = bookings.filter(b => b.userId === filters.userId);
      }
      if (filters.parkingId) {
        bookings = bookings.filter(b => b.parkingId === filters.parkingId);
      }
      if (filters.ownerId) {
        const ownerSpaces = this.schema.parkingSpaces.filter(s => s.ownerId === filters.ownerId).map(s => s.id);
        bookings = bookings.filter(b => ownerSpaces.includes(b.parkingId));
      }
    }
    return bookings;
  }

  getBookingById(bookingId: string): Booking | undefined {
    return this.schema.bookings.find(b => b.bookingId === bookingId);
  }

  createBooking(data: Omit<Booking, 'bookingId' | 'bookingStatus' | 'paymentStatus' | 'createdAt'>): Booking {
    const bookingId = `book_${Date.now()}`;
    const newBooking: Booking = {
      ...data,
      bookingId,
      bookingStatus: 'PENDING',
      paymentStatus: 'PENDING',
      createdAt: new Date().toISOString()
    };
    this.schema.bookings.push(newBooking);
    this.save();
    return newBooking;
  }

  updateBookingStatus(bookingId: string, bookingStatus: Booking['bookingStatus'], paymentStatus?: Booking['paymentStatus']): Booking {
    const booking = this.schema.bookings.find(b => b.bookingId === bookingId);
    if (!booking) throw new Error('Booking not found');

    booking.bookingStatus = bookingStatus;
    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }
    this.save();

    // Trigger Notifications & Earnings
    if (bookingStatus === 'CONFIRMED' && booking.paymentStatus === 'PAID') {
      const space = this.getParkingSpaceById(booking.parkingId);
      if (space) {
        // Notification to Owner
        this.createNotification(
          space.ownerId,
          'New Booking Confirmed!',
          `You received a new booking for "${space.title}" from ${booking.startTime} to ${booking.endTime}. Amount: ₹${booking.totalAmount}`,
          'booking'
        );
        // Notification to Driver
        this.createNotification(
          booking.userId,
          'Parking Booking Confirmed!',
          `Your booking for "${space.title}" has been successfully reserved. Amount paid: ₹${booking.totalAmount}. Happy Parking!`,
          'booking'
        );

        // Add to Owner Earnings (Owner keeps 85% commission)
        const earningAmount = booking.totalAmount * 0.85;
        this.createEarning(space.ownerId, bookingId, earningAmount);
      }
    } else if (bookingStatus === 'CANCELLED') {
      const space = this.getParkingSpaceById(booking.parkingId);
      if (space) {
        this.createNotification(
          booking.userId,
          'Booking Cancelled',
          `Your booking for "${space.title}" has been cancelled. If any payment was made, refund has been processed.`,
          'booking'
        );
        this.createNotification(
          space.ownerId,
          'Booking Cancelled by User',
          `The booking from ${booking.startTime} for "${space.title}" was cancelled. Slot is now available.`,
          'booking'
        );
      }
    }

    return booking;
  }

  // Payment Operations
  createPayment(bookingId: string, userId: string, amount: number): Payment {
    const orderId = `order_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    const newPayment: Payment = {
      paymentId: `pay_${Date.now()}`,
      bookingId,
      userId,
      amount,
      razorpayOrderId: orderId,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    this.schema.payments.push(newPayment);
    this.save();
    return newPayment;
  }

  verifyPayment(orderId: string, razorpayPaymentId: string): Payment {
    const payment = this.schema.payments.find(p => p.razorpayOrderId === orderId);
    if (!payment) throw new Error('Order not found');

    payment.status = 'SUCCESS';
    payment.razorpayPaymentId = razorpayPaymentId;
    this.save();

    // Confirm the booking
    this.updateBookingStatus(payment.bookingId, 'CONFIRMED', 'PAID');

    return payment;
  }

  // Reviews Operations
  getReviews(parkingId?: string): Review[] {
    if (parkingId) {
      return this.schema.reviews.filter(r => r.parkingId === parkingId);
    }
    return this.schema.reviews;
  }

  createReview(userId: string, userName: string, parkingId: string, rating: number, comment: string): Review {
    const newReview: Review = {
      id: `rev_${Date.now()}`,
      userId,
      userName,
      parkingId,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    this.schema.reviews.push(newReview);
    this.save();
    return newReview;
  }

  // Favorites Operations
  getFavorites(userId: string): Favorite[] {
    return this.schema.favorites.filter(f => f.userId === userId);
  }

  addFavorite(userId: string, parkingId: string): Favorite {
    const existing = this.schema.favorites.find(f => f.userId === userId && f.parkingId === parkingId);
    if (existing) return existing;

    const newFav: Favorite = {
      id: `fav_${Date.now()}`,
      userId,
      parkingId
    };
    this.schema.favorites.push(newFav);
    this.save();
    return newFav;
  }

  removeFavorite(userId: string, parkingId: string): boolean {
    const initialLen = this.schema.favorites.length;
    this.schema.favorites = this.schema.favorites.filter(f => !(f.userId === userId && f.parkingId === parkingId));
    if (this.schema.favorites.length < initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Notifications Operations
  getNotifications(userId: string): Notification[] {
    return this.schema.notifications.filter(n => n.userId === userId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  createNotification(userId: string, title: string, message: string, type: Notification['type']): Notification {
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    this.schema.notifications.push(newNotif);
    this.save();
    return newNotif;
  }

  markNotificationsAsRead(userId: string): void {
    this.schema.notifications.forEach(n => {
      if (n.userId === userId) {
        n.read = true;
      }
    });
    this.save();
  }

  // Earnings
  getEarnings(ownerId: string): OwnerEarning[] {
    return this.schema.ownerEarnings.filter(e => e.ownerId === ownerId);
  }

  createEarning(ownerId: string, bookingId: string, amount: number): OwnerEarning {
    const newEarning: OwnerEarning = {
      id: `earn_${Date.now()}`,
      ownerId,
      bookingId,
      amount,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    this.schema.ownerEarnings.push(newEarning);
    this.save();
    return newEarning;
  }

  withdrawEarnings(ownerId: string): number {
    const pending = this.schema.ownerEarnings.filter(e => e.ownerId === ownerId && e.status === 'PENDING');
    const totalAmount = pending.reduce((acc, curr) => acc + curr.amount, 0);
    
    pending.forEach(e => e.status = 'WITHDRAWN');
    this.save();

    this.createNotification(
      ownerId,
      'Payout Processed Successfully!',
      `₹${totalAmount.toFixed(2)} has been successfully transferred to your registered bank account.`,
      'payment'
    );

    return totalAmount;
  }

  // Stats
  getAdminStats() {
    const activeListings = this.schema.parkingSpaces.filter(s => s.verificationStatus === 'VERIFIED').length;
    const pendingListings = this.schema.parkingSpaces.filter(s => s.verificationStatus === 'PENDING').length;
    const totalBookings = this.schema.bookings.length;
    const totalUsers = this.schema.users.length;
    
    const paidBookings = this.schema.bookings.filter(b => b.paymentStatus === 'PAID');
    const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    
    // Revenue over time (mocked or real based on historical database bookings)
    const recentActivity = this.schema.bookings.slice(-10).map(b => {
      const user = this.getUserById(b.userId);
      const space = this.getParkingSpaceById(b.parkingId);
      return {
        id: b.bookingId,
        userName: user?.name || 'Anonymous',
        parkingTitle: space?.title || 'Unknown space',
        amount: b.totalAmount,
        status: b.bookingStatus,
        createdAt: b.createdAt
      };
    });

    return {
      activeListings,
      pendingListings,
      totalBookings,
      totalUsers,
      totalRevenue,
      recentActivity
    };
  }

  getOwnerStats(ownerId: string) {
    const ownerSpaces = this.schema.parkingSpaces.filter(s => s.ownerId === ownerId);
    const ownerSpaceIds = ownerSpaces.map(s => s.id);
    const activeListings = ownerSpaces.filter(s => s.verificationStatus === 'VERIFIED').length;
    
    const ownerBookings = this.schema.bookings.filter(b => ownerSpaceIds.includes(b.parkingId));
    const totalEarningsObj = this.getEarnings(ownerId);
    
    const totalEarnings = totalEarningsObj.reduce((sum, e) => sum + e.amount, 0);
    const pendingWithdrawal = totalEarningsObj.filter(e => e.status === 'PENDING').reduce((sum, e) => sum + e.amount, 0);

    return {
      activeListings,
      totalBookings: ownerBookings.length,
      totalEarnings,
      pendingWithdrawal,
      spacesCount: ownerSpaces.length
    };
  }
}

export const db = new ParkingDatabase();
