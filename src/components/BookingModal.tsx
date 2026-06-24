import React, { useState, useEffect } from 'react';
import { 
  X, Check, IndianRupee, ShieldCheck, Clock, Calendar, 
  MapPin, Loader2, Sparkles, AlertCircle, HelpCircle, Car
} from 'lucide-react';
import { ParkingSpace, User } from '../types';

interface BookingModalProps {
  space: ParkingSpace;
  currentUser: User | null;
  onClose: () => void;
  onBookingSuccess: (bookingId: string) => void;
}

export default function BookingModal({
  space,
  currentUser,
  onClose,
  onBookingSuccess
}: BookingModalProps) {
  const [vehicleReg, setVehicleReg] = useState('');
  const [vehicleType, setVehicleType] = useState<'2-wheeler' | '4-wheeler' | 'heavy'>('4-wheeler');
  
  // Time states: Default start is next hour, end is 2 hours later
  const [checkInDate, setCheckInDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [checkInTime, setCheckInTime] = useState('10:00');
  
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [checkOutTime, setCheckOutTime] = useState('12:00');

  const [totalHours, setTotalHours] = useState(2);
  const [totalAmount, setTotalAmount] = useState(space.hourlyPrice * 2);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'razorpay' | 'success'>('details');
  const [razorpayOrder, setRazorpayOrder] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Calculate total hours and price dynamically
  useEffect(() => {
    try {
      const startStr = `${checkInDate}T${checkInTime}`;
      const endStr = `${checkOutDate}T${checkOutTime}`;
      
      const start = new Date(startStr);
      const end = new Date(endStr);
      
      const diffMs = end.getTime() - start.getTime();
      if (diffMs <= 0) {
        setTotalHours(0);
        setTotalAmount(0);
        return;
      }
      
      const hours = Math.ceil(diffMs / (1000 * 60 * 60));
      setTotalHours(hours);
      setTotalAmount(hours * space.hourlyPrice);
      setErrorMessage('');
    } catch (e) {
      setTotalHours(0);
      setTotalAmount(0);
    }
  }, [checkInDate, checkInTime, checkOutDate, checkOutTime, space.hourlyPrice]);

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMessage('Please login or switch to a Driver account to book.');
      return;
    }
    if (!vehicleReg) {
      setErrorMessage('Please enter your Vehicle Registration Number.');
      return;
    }
    if (totalHours <= 0) {
      setErrorMessage('Invalid date-time range. Return time must be after check-in time.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    try {
      // Step 1: Create local booking entry
      const bookingResp = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          parkingId: space.id,
          startTime: `${checkInDate} ${checkInTime}`,
          endTime: `${checkOutDate} ${checkOutTime}`,
          totalAmount
        })
      });
      const bookingData = await bookingResp.json();
      if (bookingData.error) throw new Error(bookingData.error);

      // Step 2: Initialize Razorpay simulated order
      const orderResp = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: bookingData.bookingId,
          userId: currentUser.id,
          amount: totalAmount
        })
      });
      const orderData = await orderResp.json();
      if (orderData.error) throw new Error(orderData.error);

      setRazorpayOrder(orderData);
      setPaymentStep('razorpay');
    } catch (err: any) {
      setErrorMessage(err.message || 'Booking checkout failed. Try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSimulatePaymentSuccess = async () => {
    if (!razorpayOrder) return;
    setIsProcessing(true);

    try {
      // Call standard verify callback
      const payId = `pay_rzp_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const verifyResp = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayOrderId: razorpayOrder.razorpayOrderId,
          razorpayPaymentId: payId
        })
      });
      const verifyData = await verifyResp.json();
      if (verifyData.error) throw new Error(verifyData.error);

      setPaymentStep('success');
      setTimeout(() => {
        onBookingSuccess(razorpayOrder.bookingId);
      }, 2000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment simulation verification failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="booking-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 animate-scale-in">
        
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4.5 text-white flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-black text-indigo-100 uppercase tracking-widest font-mono">ParkingSetu SafePay</span>
            <h3 className="font-sans text-md font-black uppercase tracking-tight">Secure Parking Slot Reservation</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-indigo-700/80 rounded-xl transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {paymentStep === 'details' && (
          <form onSubmit={handleStartPayment} className="p-6 space-y-5">
            {/* Space Header Summary */}
            <div className="flex gap-4 border-b border-slate-100 pb-4">
              <img src={space.images[0]} alt={space.title} className="w-16 h-16 object-cover rounded-2xl border border-slate-50 shrink-0" />
              <div className="space-y-1 text-left">
                <h4 className="text-xs font-black text-slate-950 leading-tight uppercase tracking-tight">{space.title}</h4>
                <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                  <span className="truncate">{space.address}, {space.city}</span>
                </p>
                <p className="text-[11px] text-slate-900 font-extrabold uppercase">Rate: ₹{space.hourlyPrice}/hour</p>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs flex items-center space-x-2 border border-red-100">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {/* Vehicle Details */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center space-x-2 text-slate-800 border-b border-slate-200/50 pb-2 mb-1">
                <Car className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-black uppercase tracking-widest">Vehicle Details</span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Registration Plate *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MH01AB1234"
                    value={vehicleReg}
                    onChange={(e) => setVehicleReg(e.target.value.toUpperCase())}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white rounded-lg font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Vehicle Type *</label>
                  <select
                    value={vehicleType}
                    onChange={(e: any) => setVehicleType(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white rounded-lg font-black uppercase"
                  >
                    <option value="2-wheeler">2-Wheeler</option>
                    <option value="4-wheeler">4-Wheeler (SUV/Sedan)</option>
                    <option value="heavy">Heavy Commercial</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Check-in / Check-out */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Check-in Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-lg bg-white font-sans font-bold"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Entry Time *</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-lg bg-white font-sans font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Check-out Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-lg bg-white font-sans font-bold"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Exit Time *</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-lg bg-white font-sans font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Calculations Summary */}
            <div className="bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Estimated Stay</p>
                <p className="text-xs font-black text-slate-900 mt-0.5">{totalHours} Hours reserved</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">Total Payable</p>
                <div className="flex items-center justify-end text-indigo-700 font-sans font-black text-xl">
                  <IndianRupee className="h-4.5 w-4.5" />
                  <span>{totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing || totalHours <= 0}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer transition-all"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Preparing order...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>Proceed to Safe Payment (₹{totalAmount})</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Simulated Razorpay Payment Frame */}
        {paymentStep === 'razorpay' && razorpayOrder && (
          <div className="p-6 space-y-6 text-center animate-scale-in">
            <div className="flex flex-col items-center">
              <div className="h-14 w-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 border-2 border-indigo-100">
                <IndianRupee className="h-8 w-8 animate-pulse" />
              </div>
              <h4 className="font-sans text-md font-black uppercase tracking-tight text-slate-900">Razorpay Secure Sandbox Payment</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">You are initiating a payment order for <strong>{space.title}</strong>. Order details are securely linked on the platform.</p>
            </div>

            {/* Order Details */}
            <div className="bg-slate-50 rounded-2xl p-4.5 text-left border border-slate-100 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-black uppercase tracking-wide">Razorpay Order ID</span>
                <span className="font-mono font-bold text-slate-800">{razorpayOrder.razorpayOrderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-black uppercase tracking-wide">Merchant</span>
                <span className="font-bold text-slate-800">ParkingSetu India Ltd.</span>
              </div>
              <div className="flex justify-between text-xs border-t border-slate-100 pt-2.5">
                <span className="font-bold text-slate-900 uppercase tracking-wide">Total Charged Amount</span>
                <span className="font-black text-indigo-700 text-sm">₹{razorpayOrder.amount}.00</span>
              </div>
            </div>

            {/* Simulators */}
            <div className="space-y-3">
              <button
                onClick={handleSimulatePaymentSuccess}
                disabled={isProcessing}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Simulate Payment SUCCESS (Authorize API verify)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage('Simulated Payment Failed. Card auth declined.');
                  setPaymentStep('details');
                }}
                disabled={isProcessing}
                className="w-full border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 hover:border-red-100 text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer uppercase tracking-wider"
              >
                Simulate Payment FAILURE / Cancel Order
              </button>
            </div>
          </div>
        )}

        {/* Success Splash */}
        {paymentStep === 'success' && (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-4 animate-scale-in">
            <div className="h-16 w-16 bg-indigo-50 text-indigo-600 rounded-full border-4 border-indigo-100 flex items-center justify-center animate-bounce">
              <Check className="h-9 w-9" />
            </div>
            <div>
              <h4 className="font-sans text-lg font-black uppercase tracking-tight text-slate-900">Payment Verified!</h4>
              <p className="text-xs text-slate-500 mt-1">Your reservation for "{space.title}" is officially confirmed and locked. Ticket is active in your dashboard.</p>
            </div>
            <div className="animate-pulse text-[10px] text-indigo-600 font-black tracking-widest uppercase">
              Generating pass QR...
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
