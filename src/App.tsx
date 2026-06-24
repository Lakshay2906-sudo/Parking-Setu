import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MapContainer from './components/MapContainer';
import OwnerDashboard from './components/OwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import BookingModal from './components/BookingModal';
import { ParkingSpace, Booking, User, Notification, Favorite, Review } from './types';
import { 
  Search, MapPin, Star, ShieldCheck, Heart, Info, Clock, 
  ChevronRight, Compass, Shield, User as UserIcon, Calendar, Check, AlertCircle, RefreshCw, X
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [parkingSpaces, setParkingSpaces] = useState<ParkingSpace[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Navigation state
  const [activeTab, setActiveTab] = useState<string>('explore');
  const [showSavedFavorites, setShowSavedFavorites] = useState(false);

  // Filters state
  const [searchCity, setSearchCity] = useState('');
  const [filterVehicleType, setFilterVehicleType] = useState<string>('4-wheeler');
  const [filterMinPrice, setFilterMinPrice] = useState<number>(0);
  const [filterMaxPrice, setFilterMaxPrice] = useState<number>(150);

  // Selected item detail side pane state
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [spaceReviews, setSpaceReviews] = useState<Review[]>([]);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Review form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Load User profiles initially and set Default to Driver
  useEffect(() => {
    const initData = async () => {
      try {
        const usersResp = await fetch('/api/admin/users');
        const usersList = await usersResp.json();
        setUsers(usersList);
        
        // Default to Driver (Lakshay Gupta)
        const driver = usersList.find((u: any) => u.email === 'driver@parkingsetu.in');
        if (driver) {
          setCurrentUser(driver);
        }
      } catch (e) {
        console.error('Failed to load users from backend. Offline fallback...', e);
      }
    };
    initData();
  }, []);

  // Sync state whenever currentUser or selected tab changes
  useEffect(() => {
    if (!currentUser) return;
    fetchSpaces();
    fetchBookings();
    fetchNotifications();
    fetchFavorites();
  }, [currentUser, activeTab]);

  // Sync space reviews when space is selected
  useEffect(() => {
    if (selectedSpace) {
      fetchSpaceReviews(selectedSpace.id);
    }
  }, [selectedSpace]);

  // Fetch helper routines
  const fetchSpaces = async () => {
    try {
      const resp = await fetch('/api/parking');
      const data = await resp.json();
      setParkingSpaces(data);
    } catch (e) { console.error(e); }
  };

  const fetchBookings = async () => {
    try {
      const resp = await fetch(`/api/bookings`);
      const data = await resp.json();
      setBookings(data);
    } catch (e) { console.error(e); }
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const resp = await fetch(`/api/notifications?userId=${currentUser.id}`);
      const data = await resp.json();
      setNotifications(data);
    } catch (e) { console.error(e); }
  };

  const fetchFavorites = async () => {
    if (!currentUser) return;
    try {
      const resp = await fetch(`/api/favorites?userId=${currentUser.id}`);
      const data = await resp.json();
      setFavorites(data);
    } catch (e) { console.error(e); }
  };

  const fetchSpaceReviews = async (parkingId: string) => {
    try {
      const resp = await fetch(`/api/parking/${parkingId}/reviews`);
      const data = await resp.json();
      setSpaceReviews(data);
    } catch (e) { console.error(e); }
  };

  const handleSwitchUser = async (email: string) => {
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await resp.json();
      if (data.id) {
        setCurrentUser(data);
        // Clean filters
        setSearchCity('');
        setSelectedSpace(null);
        setShowSavedFavorites(false);
        // Switch tab based on role
        if (data.role === 'OWNER') {
          setActiveTab('owner-dashboard');
        } else if (data.role === 'ADMIN') {
          setActiveTab('admin-dashboard');
        } else {
          setActiveTab('explore');
        }
      }
    } catch (e) { console.error(e); }
  };

  // Change user role from Admin Console
  const handleChangeUserRole = async (userId: string, newRole: User['role']) => {
    try {
      const resp = await fetch('/api/user/change-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole })
      });
      const updated = await resp.json();
      // Update local users array
      setUsers(users.map(u => u.id === userId ? updated : u));
      // Update currentUser if changed
      if (currentUser?.id === userId) {
        setCurrentUser(updated);
      }
    } catch (e) { console.error(e); }
  };

  // Mark notifications as read
  const handleMarkNotificationsRead = async () => {
    if (!currentUser) return;
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      fetchNotifications();
    } catch (e) { console.error(e); }
  };

  // Saved Favorites Toggle action
  const handleToggleFavorite = async (parkingId: string) => {
    if (!currentUser) return;
    const isFav = favorites.some(f => f.parkingId === parkingId);
    try {
      if (isFav) {
        await fetch(`/api/favorites/${parkingId}?userId=${currentUser.id}`, {
          method: 'DELETE'
        });
      } else {
        await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id, parkingId })
        });
      }
      fetchFavorites();
    } catch (e) { console.error(e); }
  };

  // Add Listing (Owner Dashboard callback)
  const handleAddListing = async (listingData: any) => {
    try {
      const resp = await fetch('/api/parking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(listingData)
      });
      const data = await resp.json();
      if (data.id) {
        fetchSpaces();
        alert('Listing submitted successfully! Awaiting Admin verification.');
      }
    } catch (e) { console.error(e); }
  };

  // Delete Listing (Owner Dashboard callback)
  const handleDeleteListing = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this listing?')) return;
    try {
      await fetch(`/api/parking/${id}`, { method: 'DELETE' });
      fetchSpaces();
    } catch (e) { console.error(e); }
  };

  // Admin approval listing callback
  const handleVerifyListing = async (id: string, status: ParkingSpace['verificationStatus']) => {
    try {
      await fetch(`/api/parking/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationStatus: status })
      });
      fetchSpaces();
    } catch (e) { console.error(e); }
  };

  // Booking action callback
  const handleBookingSuccess = (bookingId: string) => {
    setIsBookingOpen(false);
    setActiveTab('my-bookings');
    fetchBookings();
    fetchNotifications();
  };

  // Cancel Booking (Driver action)
  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking reservation? Refund will be processed instantly.')) return;
    try {
      await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingStatus: 'CANCELLED' })
      });
      fetchBookings();
      fetchNotifications();
    } catch (e) { console.error(e); }
  };

  // Submit dynamic parking space review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !currentUser) return;
    setSubmittingReview(true);
    try {
      await fetch(`/api/parking/${selectedSpace.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          rating: newRating,
          comment: newComment
        })
      });
      setNewComment('');
      setNewRating(5);
      fetchSpaceReviews(selectedSpace.id);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Withdraw Owner Earnings
  const handleWithdrawEarnings = async () => {
    if (!currentUser) return;
    try {
      const resp = await fetch('/api/stats/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerId: currentUser.id })
      });
      const data = await resp.json();
      if (data.amount) {
        alert(`Payout Processed! ₹${data.amount.toFixed(2)} transferred to your registered bank account successfully.`);
        fetchNotifications();
      }
    } catch (e) { console.error(e); }
  };

  // Computed / Filtered Listings
  const filteredSpaces = parkingSpaces.filter(space => {
    // Only display verified spaces to Drivers, but show all to Owners/Admins
    const passesVerification = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || space.verificationStatus === 'VERIFIED';
    if (!passesVerification) return false;

    // Search by city query
    if (searchCity && !space.city.toLowerCase().includes(searchCity.toLowerCase())) return false;
    
    // Search by compatible vehicle types
    if (filterVehicleType && !space.vehicleTypes.includes(filterVehicleType as any)) return false;

    // Price bounds
    if (space.hourlyPrice < filterMinPrice || space.hourlyPrice > filterMaxPrice) return false;

    // If viewing saved favorites
    if (showSavedFavorites) {
      const isFav = favorites.some(f => f.parkingId === space.id);
      if (!isFav) return false;
    }

    return true;
  });

  return (
    <div id="applet-container" className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-gray-800 antialiased">
      {/* Header element */}
      <Header
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        favoritesCount={favorites.length}
        onOpenFavorites={() => {
          setShowSavedFavorites(!showSavedFavorites);
          setActiveTab('explore');
        }}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setShowSavedFavorites(false);
        }}
      />

      {/* Main Core Layout Stage */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* EXPLORE / SEARCH PANEL */}
        {activeTab === 'explore' && (
          <div id="explore-view" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-12rem)] min-h-[580px]">
            
            {/* Left listings, search & filters sidebar (5 cols) */}
            <div id="filter-listing-pane" className="lg:col-span-5 flex flex-col h-full bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Query filters */}
              <div className="p-4 border-b-2 border-slate-900 space-y-3.5 bg-slate-50/40">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-950 flex items-center space-x-1.5 uppercase tracking-widest">
                    <Compass className="h-4 w-4 text-indigo-600" />
                    <span>PARKING FINDER DECK</span>
                  </h3>
                  {showSavedFavorites && (
                    <span className="text-[9px] bg-red-50 text-red-700 font-black uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center space-x-1 border border-red-150 animate-pulse">
                      <Heart className="h-2.5 w-2.5 fill-current" />
                      <span>Viewing Favorites Only</span>
                    </span>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by city (e.g. Mumbai, Delhi, Bengaluru)"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white font-sans text-gray-900"
                  />
                </div>

                {/* Compatibility and price presets */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Vehicle Match</label>
                    <select
                      value={filterVehicleType}
                      onChange={(e) => setFilterVehicleType(e.target.value)}
                      className="w-full text-[11px] font-bold py-1.5 px-2 border border-gray-200 rounded-lg bg-white"
                    >
                      <option value="2-wheeler">2-Wheeler (Bikes)</option>
                      <option value="4-wheeler">4-Wheeler (Cars)</option>
                      <option value="heavy">Heavy Vehicles</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Max Price (₹/hr)</label>
                    <select
                      value={filterMaxPrice}
                      onChange={(e) => setFilterMaxPrice(Number(e.target.value))}
                      className="w-full text-[11px] font-bold py-1.5 px-2 border border-gray-200 rounded-lg bg-white"
                    >
                      <option value="60">Under ₹60/hr</option>
                      <option value="90">Under ₹90/hr</option>
                      <option value="150">All Price Ranges</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Listings Cards container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {filteredSpaces.length === 0 ? (
                  <div className="text-center py-16 text-xs text-gray-400 flex flex-col items-center justify-center">
                    <Compass className="h-10 w-10 text-gray-300 mb-2.5" />
                    <p className="font-bold text-gray-700">No Parking Spots Found</p>
                    <p className="text-[11px] text-gray-400 mt-1">Try relaxing filters or searching a different Indian city.</p>
                  </div>
                ) : (
                  filteredSpaces.map(space => {
                    const isSelected = selectedSpace?.id === space.id;
                    const isFavorite = favorites.some(f => f.parkingId === space.id);
                    return (
                      <div
                        key={space.id}
                        onClick={() => setSelectedSpace(space)}
                        className={`bg-white border-2 p-4 rounded-2xl flex gap-3 cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-indigo-600 bg-indigo-50/10 ring-4 ring-indigo-500/10 shadow-md' 
                            : 'border-slate-200 hover:border-indigo-200'
                        }`}
                      >
                        <img
                          src={space.images[0]}
                          alt={space.title}
                          className="w-20 h-20 object-cover rounded-xl border border-slate-100 shrink-0"
                        />
                        <div className="flex-1 text-left space-y-1 relative min-w-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFavorite(space.id);
                            }}
                            className="absolute top-0 right-0 p-1 rounded-full hover:bg-slate-50 text-slate-300 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Heart className={`h-4.5 w-4.5 ${isFavorite ? 'text-red-500 fill-red-500' : ''}`} />
                          </button>

                          <div className="flex items-center space-x-1.5 pr-6 flex-wrap">
                            <h4 className="text-xs font-black uppercase tracking-tight text-slate-950 truncate leading-tight">{space.title}</h4>
                            {space.verificationStatus === 'VERIFIED' && (
                              <span className="bg-indigo-50 text-indigo-700 p-0.5 rounded-full inline-block border border-indigo-100" title="Verified Safe Space">
                                <ShieldCheck className="h-3 w-3" />
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-slate-500 truncate flex items-center space-x-1">
                            <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                            <span className="font-bold uppercase tracking-wider text-[10px]">{space.address}, {space.city}</span>
                          </p>

                          <div className="flex items-center space-x-3 pt-1">
                            <span className="text-xs font-black text-indigo-700">₹{space.hourlyPrice}/hr</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">• {space.capacity} slots</span>
                          </div>

                          <div className="flex flex-wrap gap-1 mt-1">
                            {space.amenities.slice(0, 3).map(a => (
                              <span key={a} className="text-[8px] font-black uppercase tracking-widest text-slate-500 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                                {a}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Map rendering (7 cols) or detail split */}
            <div className="lg:col-span-7 flex flex-col h-full bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <MapContainer
                spaces={filteredSpaces}
                selectedSpace={selectedSpace}
                onSelectSpace={(space) => setSelectedSpace(space)}
                userLocation={{ lat: 18.9220, lng: 72.8347 }} // Center on Mumbai defaults
              />
            </div>
          </div>
        )}

        {/* MY BOOKINGS (For Drivers) */}
        {activeTab === 'my-bookings' && (
          <div id="my-bookings-view" className="space-y-6 animate-fade-in py-4">
            <div>
              <h2 className="font-sans text-2xl font-bold tracking-tight text-gray-900">Your Parking Bookings</h2>
              <p className="text-sm text-gray-500 mt-1">View active gate passes, simulation ticket details, and write space feedback.</p>
            </div>

            {bookings.length === 0 ? (
              <div className="bg-white border border-dashed border-gray-200 p-12 text-center rounded-2xl flex flex-col items-center justify-center">
                <Compass className="h-10 w-10 text-gray-300 mb-3" />
                <h5 className="text-xs font-bold text-gray-800">No Reservations Yet</h5>
                <p className="text-[11px] text-gray-400 max-w-xs mt-1">Ready to book secure parking? Search for slots and select any spot to begin checkout.</p>
                <button
                  onClick={() => setActiveTab('explore')}
                  className="mt-4 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  Explore Map
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookings.map(book => {
                  const relatedSpace = parkingSpaces.find(s => s.id === book.parkingId);
                  const isConfirmed = book.bookingStatus === 'CONFIRMED' && book.paymentStatus === 'PAID';
                  return (
                    <div key={book.bookingId} className="bg-white border-2 border-slate-950 rounded-3xl overflow-hidden shadow-md flex flex-col justify-between">
                      <div className="p-5 space-y-4">
                        <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                          <div>
                            <span className="text-[10px] font-black text-slate-400 font-mono">TICKET: {book.bookingId.toUpperCase()}</span>
                            <h4 className="text-xs font-black uppercase tracking-tight text-slate-950 mt-1 leading-tight">{relatedSpace?.title || 'Gateway Plaza Parking'}</h4>
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                            isConfirmed ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                            book.bookingStatus === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {book.bookingStatus} / {book.paymentStatus}
                          </span>
                        </div>

                        {/* Location and time */}
                        <div className="space-y-2 text-xs">
                          <p className="text-slate-500 flex items-center space-x-1.5">
                            <MapPin className="h-4 w-4 text-indigo-600" />
                            <span className="font-bold uppercase tracking-wider text-[10px]">{relatedSpace?.address}, {relatedSpace?.city}</span>
                          </p>
                          <p className="text-slate-500 flex items-center space-x-1.5">
                            <Clock className="h-4 w-4 text-indigo-600" />
                            <span className="font-bold uppercase tracking-wider text-[10px]">Entry: {book.startTime} • Exit: {book.endTime}</span>
                          </p>
                          <p className="text-slate-600 font-bold uppercase tracking-wider text-[10px]">Total Amount Paid: <span className="text-indigo-700 font-black text-xs">₹{book.totalAmount}</span></p>
                        </div>

                        {/* QR check-in scan representation */}
                        {isConfirmed && (
                          <div className="flex flex-col items-center justify-center bg-gray-50/50 p-4 rounded-2xl border border-gray-100 space-y-2">
                            <div className="bg-white p-2 rounded-lg border border-gray-100">
                              {/* Vector simulated bar design representing qr scanner */}
                              <svg className="w-24 h-24 text-gray-900" viewBox="0 0 100 100">
                                <rect width="10" height="10" x="5" y="5" />
                                <rect width="10" height="10" x="85" y="5" />
                                <rect width="10" height="10" x="5" y="85" />
                                <rect width="10" height="10" x="45" y="45" />
                                <rect width="4" height="20" x="25" y="15" />
                                <rect width="15" height="4" x="40" y="25" />
                                <rect width="20" height="4" x="55" y="65" />
                                <rect width="4" height="15" x="70" y="35" />
                                <rect width="10" height="10" x="20" y="50" />
                              </svg>
                            </div>
                            <span className="text-[10px] font-bold text-gray-500 tracking-widest font-mono">SCAN AT GATE TO UNLOCK</span>
                          </div>
                        )}
                      </div>

                      {/* Cancel actions */}
                      {isConfirmed && (
                        <div className="px-5 py-3.5 bg-slate-50/60 border-t border-gray-50 flex justify-between items-center">
                          <span className="text-[10px] text-gray-400">Locked with ParkingSetu SafePay</span>
                          <button
                            onClick={() => handleCancelBooking(book.bookingId)}
                            className="text-[10px] font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                          >
                            Cancel Stay & Refund
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* OWNER CONSOLE TABS */}
        {activeTab === 'owner-dashboard' && (
          <OwnerDashboard
            currentUser={currentUser}
            parkingSpaces={parkingSpaces}
            bookings={bookings}
            onAddListing={handleAddListing}
            onDeleteListing={handleDeleteListing}
            onUpdateBookingStatus={async (id, s) => {
              try {
                await fetch(`/api/bookings/${id}/status`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ bookingStatus: s })
                });
                fetchBookings();
                fetchNotifications();
              } catch (e) { console.error(e); }
            }}
            onWithdrawEarnings={handleWithdrawEarnings}
          />
        )}

        {/* ADMIN CONSOLE TABS */}
        {activeTab === 'admin-dashboard' && (
          <AdminDashboard
            currentUser={currentUser}
            parkingSpaces={parkingSpaces}
            bookings={bookings}
            users={users}
            onVerifyListing={handleVerifyListing}
            onChangeUserRole={handleChangeUserRole}
          />
        )}

      </main>

      {/* SELECTED SLIDE-OUT DETAIL PANE */}
      {selectedSpace && (
        <div id="detail-sheet-backdrop" className="fixed inset-0 z-40 bg-gray-950/20 backdrop-blur-xs flex justify-end" onClick={() => setSelectedSpace(null)}>
          <div 
            id="detail-sheet" 
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-gray-100 flex flex-col justify-between overflow-y-auto animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close bar */}
            <div className="p-4 border-b border-gray-50 flex items-center justify-between">
              <h3 className="font-sans text-xs font-black text-gray-400 uppercase tracking-widest">Parking Details</h3>
              <button 
                onClick={() => setSelectedSpace(null)}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Inner Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <img src={selectedSpace.images[0]} alt={selectedSpace.title} className="w-full h-48 object-cover rounded-2xl border border-gray-50 shadow-sm" />
              
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h4 className="font-sans text-md font-black uppercase tracking-tight text-slate-950">{selectedSpace.title}</h4>
                  <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full shrink-0 border border-indigo-150">₹{selectedSpace.hourlyPrice}/hr</span>
                </div>
                <p className="text-xs text-slate-500 flex items-center space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">{selectedSpace.address}, {selectedSpace.city}, {selectedSpace.pincode}</span>
                </p>
              </div>

              {/* Verified Badge */}
              <div className="bg-indigo-50 border border-indigo-100 p-3.5 rounded-2xl flex items-center space-x-2.5 shadow-sm">
                <div className="bg-indigo-600 text-white rounded-lg p-2 shrink-0">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-black text-indigo-800 uppercase tracking-wider">ParkingSetu Verified Safe Space</p>
                  <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider mt-0.5">Complies with strict safety standards, physical guards, and CCTV monitoring.</p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">Listing Description</h5>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{selectedSpace.description}</p>
              </div>

              {/* Vehicle compatible list */}
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">Vehicle Compatibility</h5>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSpace.vehicleTypes.map(vt => (
                    <span key={vt} className="text-[10px] font-black bg-slate-50 border border-slate-200 text-slate-600 px-3.5 py-1.5 rounded-xl uppercase tracking-wider">
                      {vt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Amenities List */}
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">Conveniences & Amenities</h5>
                <div className="grid grid-cols-2 gap-2">
                  {selectedSpace.amenities.map(am => (
                    <div key={am} className="flex items-center space-x-1.5 text-xs text-slate-600">
                      <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                      <span className="font-bold uppercase tracking-wider text-[10px]">{am}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews section */}
              <div className="space-y-4 border-t border-gray-100 pt-5 text-left">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Community Reviews ({spaceReviews.length})</h5>
                  <div className="flex items-center space-x-0.5">
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-bold text-gray-800">4.8 / 5</span>
                  </div>
                </div>

                {/* Review Form */}
                {currentUser?.role === 'DRIVER' && (
                  <form onSubmit={handleSubmitReview} className="bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100 space-y-3">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Write a Review</p>
                    
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="text-amber-400 focus:outline-none"
                        >
                          <Star className={`h-4.5 w-4.5 ${star <= newRating ? 'fill-amber-400' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Add your public feedback comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="flex-1 text-xs px-3 py-2 border border-slate-250 focus:outline-none focus:border-indigo-500 rounded-lg bg-white"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest px-3.5 py-2 rounded-lg cursor-pointer shrink-0 transition-all"
                      >
                        {submittingReview ? 'Submitting...' : 'Post'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Reviews List */}
                <div className="space-y-3.5">
                  {spaceReviews.length === 0 ? (
                    <p className="text-[11px] text-slate-450 font-bold uppercase tracking-wider">No reviews written for this slot yet. Be the first to share your check-in stay experience!</p>
                  ) : (
                    spaceReviews.map(rev => (
                      <div key={rev.id} className="text-xs space-y-1 bg-slate-50/40 p-3 rounded-xl border border-slate-150">
                        <div className="flex justify-between items-center">
                          <span className="font-black text-slate-900 uppercase tracking-tight text-[11px]">{rev.userName}</span>
                          <div className="flex items-center space-x-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`h-2.5 w-2.5 ${star <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 font-sans italic">"{rev.comment}"</p>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Book Slot Trigger */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Total Payable Rate</span>
                <span className="text-md font-black text-indigo-700">₹{selectedSpace.hourlyPrice} / hour</span>
              </div>
              <button
                onClick={() => setIsBookingOpen(true)}
                className="bg-indigo-600 text-white font-black text-xs uppercase tracking-widest px-6 py-3 rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 cursor-pointer flex items-center space-x-1.5 transition-all"
              >
                <span>Reserve Slot</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECURE CHECKOUT BOOKING MODAL */}
      {isBookingOpen && selectedSpace && (
        <BookingModal
          space={selectedSpace}
          currentUser={currentUser}
          onClose={() => setIsBookingOpen(false)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
