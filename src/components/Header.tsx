import React, { useState } from 'react';
import { Shield, Bell, Award, User, Layers, RefreshCw, Star, Heart } from 'lucide-react';
import { User as UserType, Notification } from '../types';

interface HeaderProps {
  currentUser: UserType | null;
  onSwitchUser: (email: string) => void;
  notifications: Notification[];
  onMarkNotificationsRead: () => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({
  currentUser,
  onSwitchUser,
  notifications,
  onMarkNotificationsRead,
  favoritesCount,
  onOpenFavorites,
  activeTab,
  setActiveTab
}: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleUserSelect = (email: string) => {
    onSwitchUser(email);
    setShowUserDropdown(false);
  };

  return (
    <header id="header-container" className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm h-20 flex items-center">
      <div className="mx-auto w-full max-w-7xl flex items-center justify-between px-4 sm:px-10">
        {/* Logo */}
        <div id="brand-logo" className="flex items-center space-x-3 cursor-pointer shrink-0" onClick={() => setActiveTab('explore')}>
          <div className="text-2xl font-black tracking-tighter text-indigo-700 uppercase">
            PARKING<span className="text-slate-900">SETU</span>
          </div>
        </div>

        {/* Navigation Tabs based on Role */}
        <nav id="navbar-links" className="hidden md:flex gap-6 items-center">
          <button
            onClick={() => setActiveTab('explore')}
            className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
              activeTab === 'explore' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-950'
            }`}
          >
            Find Parking
          </button>
          
          {currentUser && currentUser.role === 'DRIVER' && (
            <button
              onClick={() => setActiveTab('my-bookings')}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === 'my-bookings' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              My Bookings
            </button>
          )}

          {currentUser && currentUser.role === 'OWNER' && (
            <button
              onClick={() => setActiveTab('owner-dashboard')}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === 'owner-dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              Earnings Console
            </button>
          )}

          {currentUser && currentUser.role === 'ADMIN' && (
            <button
              onClick={() => setActiveTab('admin-dashboard')}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === 'admin-dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              Admin Central
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div id="header-actions" className="flex items-center space-x-4 shrink-0">
          
          {/* Favorites (for Drivers) */}
          {currentUser && currentUser.role === 'DRIVER' && (
            <button
              id="fav-btn"
              onClick={onOpenFavorites}
              className="relative rounded-full p-2 text-slate-500 hover:bg-slate-50 hover:text-red-500 transition-colors"
              title="Saved Favorites"
            >
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
                  {favoritesCount}
                </span>
              )}
            </button>
          )}

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="notif-bell"
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) onMarkNotificationsRead();
              }}
              className="relative rounded-full p-2 text-slate-500 hover:bg-slate-50 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifs.length > 0 && (
                <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 rounded-xl border border-slate-200 bg-white py-2 shadow-xl ring-1 ring-black/5 z-50">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900">Notifications</span>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                    {notifications.length} Total
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`px-4 py-2.5 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 ${
                          !notif.read ? 'bg-indigo-50/20' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-bold text-slate-950">{notif.title}</span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Account / Role Switcher */}
          <div className="relative">
            <button
              id="user-profile-menu"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 rounded-full border border-slate-200 bg-slate-50/50 p-1.5 pr-3 hover:bg-slate-100 transition-all cursor-pointer"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                alt={currentUser?.name || 'User'}
                className="h-7 w-7 rounded-full object-cover border border-indigo-200"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-black text-slate-900 leading-tight">{currentUser?.name}</p>
                <div className="flex items-center space-x-1 mt-0.5">
                  <Shield className="h-3 w-3 text-indigo-600" />
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{currentUser?.role}</span>
                </div>
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-3 w-64 rounded-xl border border-slate-200 bg-white py-2 shadow-xl ring-1 ring-black/5 z-50">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{currentUser?.email}</p>
                </div>

                <div className="px-3 py-2 bg-indigo-50/40 m-2 rounded-xl border border-indigo-100">
                  <span className="text-[10px] font-black text-indigo-800 tracking-widest uppercase block mb-1">
                    Quick Switch Simulator
                  </span>
                  <p className="text-[10px] text-indigo-600 mb-2">Change role to test features instantly:</p>
                  <div className="space-y-1">
                    <button
                      onClick={() => handleUserSelect('driver@parkingsetu.in')}
                      className={`w-full flex items-center justify-between text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${
                        currentUser?.role === 'DRIVER' ? 'bg-indigo-600 text-white font-black' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>Driver (Lakshay)</span>
                      {currentUser?.role === 'DRIVER' && <Award className="h-3 w-3" />}
                    </button>
                    <button
                      onClick={() => handleUserSelect('owner@parkingsetu.in')}
                      className={`w-full flex items-center justify-between text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${
                        currentUser?.role === 'OWNER' ? 'bg-indigo-600 text-white font-black' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>Owner (Rajesh)</span>
                      {currentUser?.role === 'OWNER' && <Award className="h-3 w-3" />}
                    </button>
                    <button
                      onClick={() => handleUserSelect('admin@parkingsetu.in')}
                      className={`w-full flex items-center justify-between text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${
                        currentUser?.role === 'ADMIN' ? 'bg-indigo-600 text-white font-black' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>Admin (Amit)</span>
                      {currentUser?.role === 'ADMIN' && <Award className="h-3 w-3" />}
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-1.5">
                  <button
                    onClick={() => {
                      setActiveTab('explore');
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                  >
                    <Layers className="h-4 w-4 text-slate-400" />
                    <span>Explore Map view</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <div id="mobile-nav" className="flex md:hidden border-t border-slate-200 bg-white py-1.5 justify-around text-center shrink-0">
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center text-[10px] font-bold uppercase tracking-widest ${
            activeTab === 'explore' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Find Parking</span>
        </button>

        {currentUser && currentUser.role === 'DRIVER' && (
          <button
            onClick={() => setActiveTab('my-bookings')}
            className={`flex flex-col items-center text-[10px] font-bold uppercase tracking-widest ${
              activeTab === 'my-bookings' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <User className="h-4 w-4" />
            <span>My Bookings</span>
          </button>
        )}

        {currentUser && currentUser.role === 'OWNER' && (
          <button
            onClick={() => setActiveTab('owner-dashboard')}
            className={`flex flex-col items-center text-[10px] font-bold uppercase tracking-widest ${
              activeTab === 'owner-dashboard' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Earnings</span>
          </button>
        )}

        {currentUser && currentUser.role === 'ADMIN' && (
          <button
            onClick={() => setActiveTab('admin-dashboard')}
            className={`flex flex-col items-center text-[10px] font-bold uppercase tracking-widest ${
              activeTab === 'admin-dashboard' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Admin</span>
          </button>
        )}
      </div>
    </header>
  );
}
