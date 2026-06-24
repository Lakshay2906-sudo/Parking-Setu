import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { GoogleGenAI, Type } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini SDK initialized successfully');
  } catch (e) {
    console.error('Failed to initialize Gemini SDK:', e);
  }
}

// REST APIs
// Auth APIs
app.post('/api/register', (req, res) => {
  const { name, email, role } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ error: 'Name, email and role are required' });
  }
  try {
    const user = db.createUser(name, email, role);
    return res.json(user);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/login', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email address' });
  }
  return res.json(user);
});

app.post('/api/user/change-role', (req, res) => {
  const { userId, role } = req.body;
  if (!userId || !role) {
    return res.status(400).json({ error: 'User ID and Role are required' });
  }
  try {
    const updated = db.updateUserRole(userId, role);
    return res.json(updated);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Parking APIs
app.get('/api/parking', (req, res) => {
  const { city, vehicleType, status } = req.query;
  const list = db.getParkingSpaces({
    city: city ? String(city) : undefined,
    vehicleType: vehicleType ? String(vehicleType) : undefined,
    status: status ? (String(status) as any) : undefined,
  });
  return res.json(list);
});

app.get('/api/parking/:id', (req, res) => {
  const space = db.getParkingSpaceById(req.params.id);
  if (!space) {
    return res.status(404).json({ error: 'Parking space not found' });
  }
  return res.json(space);
});

app.post('/api/parking', (req, res) => {
  const { ownerId, title, description, address, city, state, pincode, latitude, longitude, capacity, vehicleTypes, hourlyPrice, images, amenities } = req.body;
  if (!ownerId || !title || !address || !city || !state || !pincode || !hourlyPrice) {
    return res.status(400).json({ error: 'Missing required parking listing details' });
  }
  try {
    const space = db.createParkingSpace({
      ownerId,
      title,
      description: description || 'No description provided.',
      address,
      city,
      state,
      pincode,
      latitude: Number(latitude) || 19.0760, // Default to Mumbai
      longitude: Number(longitude) || 72.8777,
      capacity: Number(capacity) || 10,
      vehicleTypes: vehicleTypes || ['4-wheeler'],
      hourlyPrice: Number(hourlyPrice),
      images: images || ['https://images.unsplash.com/photo-1506521788723-868114856940?auto=format&fit=crop&w=800&q=80'],
      amenities: amenities || ['CCTV'],
    });
    return res.json(space);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

app.put('/api/parking/:id', (req, res) => {
  try {
    const updated = db.updateParkingSpace(req.params.id, req.body);
    return res.json(updated);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

app.delete('/api/parking/:id', (req, res) => {
  const success = db.deleteParkingSpace(req.params.id);
  if (success) {
    return res.json({ success: true });
  }
  return res.status(404).json({ error: 'Parking space not found' });
});

// Reviews APIs
app.get('/api/parking/:id/reviews', (req, res) => {
  return res.json(db.getReviews(req.params.id));
});

app.post('/api/parking/:id/reviews', (req, res) => {
  const { userId, userName, rating, comment } = req.body;
  if (!userId || !userName || !rating) {
    return res.status(400).json({ error: 'Missing review details' });
  }
  const review = db.createReview(userId, userName, req.params.id, Number(rating), comment || '');
  return res.json(review);
});

// Bookings APIs
app.get('/api/bookings', (req, res) => {
  const { userId, ownerId, parkingId } = req.query;
  const list = db.getBookings({
    userId: userId ? String(userId) : undefined,
    ownerId: ownerId ? String(ownerId) : undefined,
    parkingId: parkingId ? String(parkingId) : undefined,
  });
  return res.json(list);
});

app.post('/api/bookings', (req, res) => {
  const { userId, parkingId, startTime, endTime, totalAmount } = req.body;
  if (!userId || !parkingId || !startTime || !endTime || !totalAmount) {
    return res.status(400).json({ error: 'Missing booking details' });
  }
  try {
    const booking = db.createBooking({
      userId,
      parkingId,
      startTime,
      endTime,
      totalAmount: Number(totalAmount),
    });
    return res.json(booking);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

app.put('/api/bookings/:bookingId/status', (req, res) => {
  const { bookingStatus, paymentStatus } = req.body;
  if (!bookingStatus) {
    return res.status(400).json({ error: 'Booking status is required' });
  }
  try {
    const updated = db.updateBookingStatus(req.params.bookingId, bookingStatus, paymentStatus);
    return res.json(updated);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Payment Integration (Razorpay simulation)
app.post('/api/payments/create-order', (req, res) => {
  const { bookingId, userId, amount } = req.body;
  if (!bookingId || !userId || !amount) {
    return res.status(400).json({ error: 'Missing payment parameters' });
  }
  const payment = db.createPayment(bookingId, userId, Number(amount));
  return res.json(payment);
});

app.post('/api/payments/verify', (req, res) => {
  const { razorpayOrderId, razorpayPaymentId } = req.body;
  if (!razorpayOrderId || !razorpayPaymentId) {
    return res.status(400).json({ error: 'Missing verification data' });
  }
  try {
    const payment = db.verifyPayment(razorpayOrderId, razorpayPaymentId);
    return res.json(payment);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Favorites APIs
app.get('/api/favorites', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });
  return res.json(db.getFavorites(String(userId)));
});

app.post('/api/favorites', (req, res) => {
  const { userId, parkingId } = req.body;
  if (!userId || !parkingId) return res.status(400).json({ error: 'Missing parameters' });
  const fav = db.addFavorite(userId, parkingId);
  return res.json(fav);
});

app.delete('/api/favorites/:parkingId', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });
  const success = db.removeFavorite(String(userId), req.params.parkingId);
  return res.json({ success });
});

// Notifications APIs
app.get('/api/notifications', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });
  return res.json(db.getNotifications(String(userId)));
});

app.post('/api/notifications/read', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });
  db.markNotificationsAsRead(userId);
  return res.json({ success: true });
});

// Dashboard Stats APIs
app.get('/api/stats/owner', (req, res) => {
  const { ownerId } = req.query;
  if (!ownerId) return res.status(400).json({ error: 'Owner ID is required' });
  return res.json(db.getOwnerStats(String(ownerId)));
});

app.get('/api/stats/admin', (req, res) => {
  return res.json(db.getAdminStats());
});

app.post('/api/stats/withdraw', (req, res) => {
  const { ownerId } = req.body;
  if (!ownerId) return res.status(400).json({ error: 'Owner ID is required' });
  try {
    const amount = db.withdrawEarnings(ownerId);
    return res.json({ amount });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// AI Copilot API for smart assistance or generating elegant reviews / space descriptions
app.post('/api/ai/describe', async (req, res) => {
  const { title, address, hourlyPrice, amenities } = req.body;
  if (!title || !address) {
    return res.status(400).json({ error: 'Title and Address are required' });
  }

  // Define helper fallback response
  const getFallbackResponse = () => ({
    description: `Welcome to ${title} situated at ${address}. Featuring premium amenities such as ${amenities?.join(', ') || 'CCTV coverage'}. A premier, highly guarded space ensuring prompt availability and safe stays at only ₹${hourlyPrice || 60}/hr. Secure your peace of mind with ParkingSetu today!`,
    tags: ['Secure', 'India Parking', 'Premium']
  });

  if (!ai) {
    return res.json(getFallbackResponse());
  }

  try {
    const prompt = `Generate a highly appealing, professional marketing and security-focused description (max 80 words) and 3 short tags for a parking space listing on a marketplace named ParkingSetu in India. 
Title: ${title}
Address: ${address}
Price: ₹${hourlyPrice}/hr
Amenities: ${amenities?.join(', ')}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: 'A highly appealing, professional marketing and security-focused description (max 80 words) for the parking space listing.'
            },
            tags: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: '3 short tags for the parking space listing.'
            }
          },
          required: ['description', 'tags']
        }
      }
    });

    const text = response.text || '';
    const result = JSON.parse(text);
    return res.json(result);
  } catch (err: any) {
    console.error('Gemini API Error, falling back to template:', err);
    return res.json(getFallbackResponse());
  }
});

// Users list for admin
app.get('/api/admin/users', (req, res) => {
  return res.json(db.getUsers());
});

// Start server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
