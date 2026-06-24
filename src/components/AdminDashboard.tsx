import React, { useState, useEffect } from 'react';
import { 
  Users, Check, X, ShieldAlert, TrendingUp, IndianRupee, Layers, 
  CheckCircle2, RefreshCw, Eye, Calendar, AlertTriangle, BookOpen, MapPin, UserCheck
} from 'lucide-react';
import { User, ParkingSpace, Booking } from '../types';

interface AdminDashboardProps {
  currentUser: User | null;
  parkingSpaces: ParkingSpace[];
  bookings: Booking[];
  users: User[];
  onVerifyListing: (id: string, status: ParkingSpace['verificationStatus']) => Promise<void>;
  onChangeUserRole: (userId: string, newRole: User['role']) => Promise<void>;
}

export default function AdminDashboard({
  currentUser,
  parkingSpaces,
  bookings,
  users,
  onVerifyListing,
  onChangeUserRole
}: AdminDashboardProps) {
  const [adminStats, setAdminStats] = useState({
    activeListings: 0,
    pendingListings: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    recentActivity: [] as any[]
  });

  const [activeTab, setActiveTab] = useState<'verifications' | 'users' | 'bookings'>('verifications');

  // Load stats from the local props
  useEffect(() => {
    const activeListings = parkingSpaces.filter(s => s.verificationStatus === 'VERIFIED').length;
    const pendingListings = parkingSpaces.filter(s => s.verificationStatus === 'PENDING').length;
    const totalBookings = bookings.length;
    const totalUsers = users.length;

    // Revenue calculation
    const paidBookings = bookings.filter(b => b.paymentStatus === 'PAID');
    const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);

    // Dynamic recent activity stream
    const recentActivity = bookings.slice(-5).map(b => {
      const user = users.find(u => u.id === b.userId);
      const space = parkingSpaces.find(s => s.id === b.parkingId);
      return {
        id: b.bookingId,
        userName: user?.name || 'Lakshay Gupta',
        parkingTitle: space?.title || 'Gateway of India Slot',
        amount: b.totalAmount,
        status: b.bookingStatus,
        createdAt: b.createdAt
      };
    }).reverse();

    setAdminStats({
      activeListings,
      pendingListings,
      totalBookings,
      totalUsers,
      totalRevenue,
      recentActivity
    });
  }, [parkingSpaces, bookings, users]);

  // Handle verification toggle
  const handleVerify = async (id: string, approve: boolean) => {
    await onVerifyListing(id, approve ? 'VERIFIED' : 'SUSPENDED');
  };

  const pendingSpaces = parkingSpaces.filter(s => s.verificationStatus === 'PENDING');

  return (
    <div id="admin-console" className="space-y-8 animate-fade-in py-4">
      {/* Head section */}
      <div className="border-b border-slate-200 pb-5">
        <h2 className="font-sans text-2xl font-black uppercase tracking-tight text-slate-900">Admin Control Central</h2>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Supervise platform operations, approve secure listings, manage users, and observe overall ecosystem health.</p>
      </div>

      {/* Admin metrics grid */}
      <div id="admin-metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border-2 border-slate-900 p-5 rounded-2xl shadow-md flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Platform Revenue (15% Net)</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-black text-slate-900">₹{(adminStats.totalRevenue * 0.15).toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Gross Vol: ₹{adminStats.totalRevenue.toFixed(2)}</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
            <IndianRupee className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Users</span>
            <h3 className="text-2xl font-black text-slate-900">{adminStats.totalUsers}</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Registered members</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border-2 border-slate-900 p-5 rounded-2xl shadow-md flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Listings Count</span>
            <h3 className="text-2xl font-black text-slate-900">{adminStats.activeListings} / {parkingSpaces.length}</h3>
            <p className="text-[10px] text-amber-600 font-black uppercase tracking-wider">{adminStats.pendingListings} Pending Approvals</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reservations</span>
            <h3 className="text-2xl font-black text-slate-900">{adminStats.totalBookings}</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Completed stays</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
            <Calendar className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Toggle Nav */}
      <div className="flex border-b-2 border-slate-900">
        <button
          onClick={() => setActiveTab('verifications')}
          className={`px-4 py-3 text-xs font-black uppercase tracking-widest border-b-4 transition-all ${
            activeTab === 'verifications' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Verification Queue ({pendingSpaces.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-3 text-xs font-black uppercase tracking-widest border-b-4 transition-all ${
            activeTab === 'users' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Manage Platform Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-3 text-xs font-black uppercase tracking-widest border-b-4 transition-all ${
            activeTab === 'bookings' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Ecosystem Bookings ({bookings.length})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2">
          {activeTab === 'verifications' && (
            <div id="verifications-view" className="space-y-5 animate-slide-up">
              <div className="border-b border-slate-200 pb-3">
                <h4 className="font-sans text-sm font-black uppercase tracking-wider text-slate-900">Pending Approvals</h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Owners' submissions awaiting location authenticity check.</p>
              </div>

              {pendingSpaces.length === 0 ? (
                <div className="bg-white border-2 border-slate-900 p-12 text-center rounded-2xl flex flex-col items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-indigo-600 mb-2" />
                  <h5 className="text-xs font-black uppercase tracking-wider text-slate-800">Queue is Clear</h5>
                  <p className="text-[11px] text-slate-400 mt-1 font-bold uppercase tracking-wider">All submitted parking lots are currently verified and active in public search.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingSpaces.map(space => (
                    <div key={space.id} className="bg-white border-2 border-slate-950 p-5 rounded-2xl shadow-md space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between gap-4">
                        <div className="flex gap-4">
                          <img
                            src={space.images[0]}
                            alt={space.title}
                            className="w-16 h-16 object-cover rounded-xl border border-slate-100 shrink-0"
                          />
                          <div className="space-y-1">
                            <h5 className="text-xs font-black uppercase tracking-tight text-slate-950">{space.title}</h5>
                            <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                              <span className="font-bold uppercase tracking-wider text-[10px]">{space.address}, {space.city}, {space.state}</span>
                            </p>
                            <p className="text-[11px] text-slate-600 font-bold uppercase tracking-wider">Pricing: <span className="font-black text-indigo-700">₹{space.hourlyPrice}/hr</span> • Slots: {space.capacity}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 self-end sm:self-auto">
                          <button
                            onClick={() => handleVerify(space.id, false)}
                            className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Reject/Suspend Listing"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleVerify(space.id, true)}
                            className="bg-indigo-600 text-white font-black text-xs uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-all flex items-center space-x-1 shadow-md cursor-pointer"
                          >
                            <Check className="h-4 w-4" />
                            <span>Verify and List</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[11px] text-slate-600 leading-relaxed font-sans italic">"{space.description}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div id="users-view" className="space-y-5 animate-slide-up bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-md">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="font-sans text-sm font-black uppercase tracking-wider text-slate-900">Platform Registered Users</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">View accounts and adjust system privileges.</p>
                </div>
                <span className="text-[10px] font-mono font-black uppercase tracking-widest bg-slate-100 text-slate-800 px-3 py-1 rounded border border-slate-200">
                  {users.length} Users total
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-slate-900 text-slate-500 font-black uppercase tracking-widest bg-slate-50">
                      <th className="py-3 px-3">User Account</th>
                      <th className="py-3 px-3">Email Address</th>
                      <th className="py-3 px-3">Primary Role</th>
                      <th className="py-3 px-3 text-right">Adjust Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 px-3 flex items-center space-x-2.5">
                          <img src={u.avatar} alt={u.name} className="h-6 w-6 rounded-full shrink-0 border border-slate-200" />
                          <span className="font-black text-slate-950 uppercase tracking-tight text-[11px]">{u.name}</span>
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 font-bold">{u.email}</td>
                        <td className="py-3.5 px-3">
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                            u.role === 'ADMIN' ? 'bg-red-50 text-red-700 border border-red-100' :
                            u.role === 'OWNER' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <select
                            value={u.role}
                            onChange={(e) => onChangeUserRole(u.id, e.target.value as any)}
                            className="text-[10px] border border-slate-200 rounded-lg p-1.5 bg-white focus:outline-none focus:border-indigo-600 font-black uppercase tracking-wider"
                          >
                            <option value="DRIVER">Driver</option>
                            <option value="OWNER">Owner</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div id="bookings-view" className="space-y-5 animate-slide-up bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-md">
              <div className="border-b border-slate-200 pb-3">
                <h4 className="font-sans text-sm font-black uppercase tracking-wider text-slate-900">Ecosystem Bookings & Transactions</h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">View real-time reservation logs across India.</p>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-bold uppercase tracking-wider">No bookings logged yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b-2 border-slate-900 text-slate-500 font-black uppercase tracking-widest bg-slate-50">
                        <th className="py-3 px-3">ID</th>
                        <th className="py-3 px-3">Customer</th>
                        <th className="py-3 px-3">Timeframe</th>
                        <th className="py-3 px-3">Amt Paid</th>
                        <th className="py-3 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => {
                        const user = users.find(u => u.id === b.userId);
                        return (
                          <tr key={b.bookingId} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="py-3.5 px-3 font-mono font-black text-slate-400">#{b.bookingId.substring(5,11).toUpperCase()}</td>
                            <td className="py-3.5 px-3">
                              <span className="font-black text-slate-950 uppercase tracking-tight text-[11px]">{user?.name || 'Customer'}</span>
                            </td>
                            <td className="py-3.5 px-3 text-slate-500 font-bold">
                              <span>{b.startTime} to {b.endTime}</span>
                            </td>
                            <td className="py-3.5 px-3 text-indigo-700 font-black text-[12px]">₹{b.totalAmount}</td>
                            <td className="py-3.5 px-3">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                                b.bookingStatus === 'CONFIRMED' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                                b.bookingStatus === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {b.bookingStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live audit trail sidebar */}
        <div className="space-y-6">
          <div className="bg-white border-2 border-slate-950 p-5 rounded-2xl shadow-md space-y-4">
            <div className="border-b border-slate-200 pb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500 animate-pulse" />
                <span>Live Audit Activity</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Real-time system transaction state logs</p>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
              {adminStats.recentActivity.map((act) => (
                <div key={act.id} className="text-xs border-l-2 border-indigo-600 pl-3.5 py-0.5 space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="font-black uppercase tracking-tight text-slate-800">{act.userName}</span>
                    <span className="text-[9px] text-indigo-600 font-black font-mono">₹{act.amount}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Booked <span className="font-bold text-slate-700">"{act.parkingTitle}"</span>
                  </p>
                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                    <span>{new Date(act.createdAt).toLocaleTimeString()}</span>
                    <span className="font-mono bg-indigo-50 text-indigo-700 font-black px-1.5 py-0.5 rounded uppercase border border-indigo-100">
                      {act.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
