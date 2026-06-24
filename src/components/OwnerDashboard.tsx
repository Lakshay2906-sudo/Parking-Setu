import React, { useState, useEffect } from 'react';
import { 
  Plus, Check, Sparkles, Building, IndianRupee, Eye, Trash2, Calendar, 
  MapPin, Clock, ArrowRight, Loader2, CheckCircle2, ChevronRight, TrendingUp, Landmark, ShieldCheck
} from 'lucide-react';
import { ParkingSpace, Booking, User, Notification, OwnerEarning } from '../types';

interface OwnerDashboardProps {
  currentUser: User | null;
  parkingSpaces: ParkingSpace[];
  bookings: Booking[];
  onAddListing: (listingData: any) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
  onUpdateBookingStatus: (bookingId: string, status: Booking['bookingStatus']) => Promise<void>;
  onWithdrawEarnings: () => Promise<void>;
}

export default function OwnerDashboard({
  currentUser,
  parkingSpaces,
  bookings,
  onAddListing,
  onDeleteListing,
  onUpdateBookingStatus,
  onWithdrawEarnings
}: OwnerDashboardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [hourlyPrice, setHourlyPrice] = useState('60');
  const [capacity, setCapacity] = useState('10');
  const [vehicleTypes, setVehicleTypes] = useState<string[]>(['4-wheeler']);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['CCTV']);
  const [imageUrl, setImageUrl] = useState('');

  // Stats states
  const [ownerStats, setOwnerStats] = useState({
    activeListings: 0,
    totalBookings: 0,
    totalEarnings: 0,
    pendingWithdrawal: 0,
    spacesCount: 0
  });

  const amenitiesOptions = ['CCTV', 'Security Guard', 'EV Charger', 'Covered', '24/7 Access', 'Valet Parking'];
  const vehicleOptions = ['2-wheeler', '4-wheeler', 'heavy'];

  // Calculate local stats based on prop data
  useEffect(() => {
    if (!currentUser) return;
    const ownerSpaces = parkingSpaces.filter(s => s.ownerId === currentUser.id);
    const ownerSpaceIds = ownerSpaces.map(s => s.id);
    const activeListings = ownerSpaces.filter(s => s.verificationStatus === 'VERIFIED').length;
    const ownerBookings = bookings.filter(b => ownerSpaceIds.includes(b.parkingId));
    
    // Simulate matching earnings
    const totalEarnings = ownerBookings
      .filter(b => b.bookingStatus === 'CONFIRMED' && b.paymentStatus === 'PAID')
      .reduce((sum, b) => sum + b.totalAmount * 0.85, 0);

    setOwnerStats({
      activeListings,
      totalBookings: ownerBookings.length,
      totalEarnings,
      pendingWithdrawal: totalEarnings, // Assume outstanding is equal for simulation until withdrawal
      spacesCount: ownerSpaces.length
    });
  }, [parkingSpaces, bookings, currentUser]);

  const handleVehicleTypeToggle = (val: string) => {
    if (vehicleTypes.includes(val)) {
      setVehicleTypes(vehicleTypes.filter(v => v !== val));
    } else {
      setVehicleTypes([...vehicleTypes, val]);
    }
  };

  const handleAmenityToggle = (val: string) => {
    if (selectedAmenities.includes(val)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== val));
    } else {
      setSelectedAmenities([...selectedAmenities, val]);
    }
  };

  // Trigger server-side Gemini AI content generation
  const handleGenerateAIDescription = async () => {
    if (!title || !address) {
      alert('Please enter Title and Address first to generate AI descriptions.');
      return;
    }
    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/ai/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          address,
          hourlyPrice,
          amenities: selectedAmenities
        })
      });
      const data = await response.json();
      if (data.description) {
        setDescription(data.description);
        if (data.tags && data.tags.length > 0) {
          // Append tags to description
          setDescription(prev => `${prev}\n\nKey highlights: ${data.tags.join(', ')}`);
        }
      }
    } catch (e) {
      console.error('Error generating AI description:', e);
      setDescription(`Premium and secure parking space located at ${address}. Featuring outstanding protection and convenience. Equipped with ${selectedAmenities.join(', ')}. Ideal parking choice with ParkingSetu standard security.`);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !address || !pincode || !hourlyPrice) {
      alert('Please fill out all mandatory fields.');
      return;
    }

    // Set fallback coordinate estimates for India cities
    let lat = 19.0760;
    let lng = 72.8777;
    if (city === 'Delhi') { lat = 28.6139; lng = 77.2090; }
    if (city === 'Bengaluru') { lat = 12.9716; lng = 77.5946; }
    if (city === 'Pune') { lat = 18.5204; lng = 73.8567; }

    const newListing = {
      ownerId: currentUser?.id || 'user_2',
      title,
      description,
      address,
      city,
      state,
      pincode,
      latitude: lat + (Math.random() - 0.5) * 0.05, // Slight scatter around city center
      longitude: lng + (Math.random() - 0.5) * 0.05,
      capacity: parseInt(capacity) || 10,
      vehicleTypes,
      hourlyPrice: parseFloat(hourlyPrice) || 60,
      images: imageUrl ? [imageUrl] : ['https://images.unsplash.com/photo-1506521788723-868114856940?auto=format&fit=crop&w=800&q=80'],
      amenities: selectedAmenities
    };

    await onAddListing(newListing);
    
    // Clear form
    setTitle('');
    setDescription('');
    setAddress('');
    setPincode('');
    setHourlyPrice('60');
    setCapacity('10');
    setImageUrl('');
    setShowAddForm(false);
  };

  // Get active owner's listings
  const ownerListings = parkingSpaces.filter(s => s.ownerId === currentUser?.id);
  const ownerSpaceIds = ownerListings.map(s => s.id);
  const ownerBookings = bookings.filter(b => ownerSpaceIds.includes(b.parkingId)).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div id="owner-console" className="space-y-8 animate-fade-in py-4">
      {/* Header and Add Listing Callout */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="font-sans text-2xl font-black uppercase tracking-tight text-slate-900">Owner Business Console</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Manage listings, track passive earnings, and accept bookings.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-md self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{showAddForm ? 'View Listings' : 'List New Parking'}</span>
        </button>
      </div>

      {/* Owner Statistics Panel */}
      {!showAddForm && (
        <div id="owner-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border-2 border-slate-900 p-5 rounded-2xl shadow-md flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Listings</span>
              <h3 className="text-2xl font-black text-slate-900">{ownerStats.activeListings} / {ownerStats.spacesCount}</h3>
              <p className="text-[10px] text-indigo-600 font-black uppercase tracking-wider flex items-center space-x-0.5">
                <CheckCircle2 className="h-3 w-3" />
                <span>Verified in Search</span>
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Building className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bookings Count</span>
              <h3 className="text-2xl font-black text-slate-900">{ownerStats.totalBookings}</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">All-time reservations</p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200">
              <Calendar className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white border-2 border-slate-900 p-5 rounded-2xl shadow-md flex items-center justify-between col-span-1 sm:col-span-2">
            <div className="space-y-2 flex-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Earnings (after 15% Comm.)</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3.5xl font-black text-slate-900">₹{ownerStats.totalEarnings.toFixed(2)}</span>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">INR</span>
              </div>
              <div className="flex items-center space-x-3 pt-1">
                <button
                  onClick={onWithdrawEarnings}
                  disabled={ownerStats.totalEarnings <= 0}
                  className="bg-indigo-600 text-white font-black text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all flex items-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <Landmark className="h-3.5 w-3.5" />
                  <span>Withdraw to Bank</span>
                </button>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">⚡ Instant secure transfer</span>
              </div>
            </div>
            <div className="h-14 w-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
              <IndianRupee className="h-7 w-7" />
            </div>
          </div>
        </div>
      )}

      {/* Listing Form */}
      {showAddForm ? (
        <div id="add-parking-form" className="bg-white border-2 border-slate-900 rounded-3xl shadow-xl max-w-3xl mx-auto overflow-hidden animate-slide-up">
          <div className="bg-indigo-600 px-6 py-4.5 text-white flex items-center justify-between">
            <h3 className="font-sans text-md font-black uppercase tracking-tight">List Your Parking Space on ParkingSetu</h3>
            <span className="text-[10px] bg-indigo-700 px-3 py-1 rounded-full font-black uppercase tracking-widest text-indigo-100">100% Free Listing</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700">Parking Title / Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Connaught Place Underground Safe Guard"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Block E, Inner Circle"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Pune">Pune</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">Pincode *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 110001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">Hourly Pricing (₹) *</label>
                <input
                  type="number"
                  required
                  min="10"
                  value={hourlyPrice}
                  onChange={(e) => setHourlyPrice(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans font-black"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">Total Slot Capacity (Cars/Bikes) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center space-x-1">
                  <span>Description *</span>
                  <span className="text-[9px] text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full font-black uppercase tracking-widest border border-indigo-100">Recommended</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateAIDescription}
                  disabled={isGeneratingAI || !title || !address}
                  className="text-[9px] font-black uppercase tracking-wider text-indigo-700 hover:text-indigo-800 flex items-center space-x-1 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin text-indigo-600" />
                      <span>Gemini writing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3 text-indigo-600" />
                      <span>Autofill with Gemini AI</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                placeholder="List safety guards, convenience details, security level, and landmarks to help drivers decide..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700">Image Asset URL (Optional)</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            {/* Vehicle types checkboxes */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">Compatible Vehicle Types</label>
              <div className="flex flex-wrap gap-2">
                {vehicleOptions.map((opt) => {
                  const selected = vehicleTypes.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleVehicleTypeToggle(opt)}
                      className={`text-xs px-4 py-2 rounded-xl border transition-all font-black uppercase tracking-widest ${
                        selected 
                          ? 'bg-indigo-600 border-indigo-700 text-white shadow-md' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amenities selection */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">Premium Amenities Provided</label>
              <div className="flex flex-wrap gap-2">
                {amenitiesOptions.map((opt) => {
                  const selected = selectedAmenities.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAmenityToggle(opt)}
                      className={`text-xs px-4 py-2.5 rounded-xl border transition-all flex items-center space-x-1.5 font-black uppercase tracking-widest ${
                        selected 
                          ? 'bg-indigo-600 border-indigo-700 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs font-black uppercase tracking-wider text-slate-500 hover:text-slate-800 px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider px-5 py-3 rounded-xl shadow-md cursor-pointer"
              >
                Submit and Submit Listing
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Active Listings List */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
              <h4 className="font-sans text-sm font-black uppercase tracking-wider text-slate-900">Your Current Listings</h4>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{ownerListings.length} total listings</span>
            </div>

            {ownerListings.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-200 p-12 text-center rounded-2xl flex flex-col items-center justify-center">
                <Building className="h-10 w-10 text-slate-300 mb-3" />
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-800">No Listings Found</h5>
                <p className="text-[11px] text-slate-400 max-w-xs mt-1 font-bold uppercase tracking-wider">Get started by listing your residential, shop, or commercial private plot for passive income.</p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="mt-4 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer animate-pulse"
                >
                  Create Listing Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {ownerListings.map(space => (
                  <div key={space.id} className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between gap-4 hover:border-indigo-200 transition-colors">
                    <div className="flex gap-4">
                      <img
                        src={space.images[0]}
                        alt={space.title}
                        className="w-20 h-20 object-cover rounded-xl border border-slate-100 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5 flex-wrap">
                          <h5 className="text-xs font-black uppercase tracking-tight text-slate-950">{space.title}</h5>
                          {space.verificationStatus === 'VERIFIED' ? (
                            <span className="text-[9px] font-black bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full flex items-center space-x-0.5 border border-indigo-100 uppercase tracking-wider">
                              <ShieldCheck className="h-2.5 w-2.5" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Pending verification
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                          <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                          <span className="font-bold uppercase tracking-wider text-[10px]">{space.address}, {space.city}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Hourly Rate: <span className="font-black text-indigo-700">₹{space.hourlyPrice}</span></p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {space.vehicleTypes.map(v => (
                            <span key={v} className="text-[8px] font-black bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded uppercase tracking-wider">
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2">
                      <button
                        onClick={() => onDeleteListing(space.id)}
                        className="text-slate-400 hover:text-red-500 p-2 border border-slate-100 rounded-lg hover:bg-red-50 hover:border-red-100 transition-all self-start sm:self-auto cursor-pointer"
                        title="Delete Space"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Booking requests stream */}
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
              <h4 className="font-sans text-sm font-black uppercase tracking-wider text-slate-900">Reservations</h4>
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">{ownerBookings.length} total</span>
            </div>

            {ownerBookings.length === 0 ? (
              <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center text-xs text-slate-400 font-bold uppercase tracking-wider">
                No bookings reserved for your spots yet.
              </div>
            ) : (
              <div className="space-y-4">
                {ownerBookings.map(book => {
                  const relatedSpace = parkingSpaces.find(s => s.id === book.parkingId);
                  return (
                    <div key={book.bookingId} className="bg-white border-2 border-slate-950 p-4 rounded-2xl shadow-md space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-mono font-black text-slate-400">#{book.bookingId.toUpperCase()}</span>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                          book.bookingStatus === 'CONFIRMED' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                          book.bookingStatus === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {book.bookingStatus}
                        </span>
                      </div>

                      <div>
                        <h6 className="text-xs font-black uppercase tracking-tight text-slate-950 leading-tight">{relatedSpace?.title || 'Parking Space'}</h6>
                        <p className="text-[10px] text-slate-500 mt-1 flex items-center space-x-1 font-bold">
                          <Clock className="h-3 w-3 text-indigo-600" />
                          <span>{book.startTime} to {book.endTime}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <div className="text-left">
                          <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Net Earnings</p>
                          <p className="text-sm font-black text-indigo-600">₹{(book.totalAmount * 0.85).toFixed(2)}</p>
                        </div>
                        
                        {book.bookingStatus === 'PENDING' && (
                          <div className="flex space-x-1">
                            <button
                              onClick={() => onUpdateBookingStatus(book.bookingId, 'CANCELLED')}
                              className="text-[9px] font-black uppercase tracking-wider text-slate-500 hover:text-red-600 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => onUpdateBookingStatus(book.bookingId, 'CONFIRMED')}
                              className="text-[9px] font-black uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 rounded-lg shadow-sm cursor-pointer"
                            >
                              Accept
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
