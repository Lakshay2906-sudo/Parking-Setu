import React, { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { ParkingSpace } from '../types';
import { MapPin, Navigation, Eye, CheckCircle2, ShieldAlert, Star } from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY !== 'MY_GOOGLE_MAPS_PLATFORM_KEY';

interface MapContainerProps {
  spaces: ParkingSpace[];
  selectedSpace: ParkingSpace | null;
  onSelectSpace: (space: ParkingSpace) => void;
  userLocation: { lat: number; lng: number };
}

export default function MapContainer({
  spaces,
  selectedSpace,
  onSelectSpace,
  userLocation
}: MapContainerProps) {
  const [zoomLevel, setZoomLevel] = useState(12);
  const [activeCity, setActiveCity] = useState('Mumbai');

  // Determine active city coordinates based on spaces or default to Mumbai
  useEffect(() => {
    if (selectedSpace) {
      setActiveCity(selectedSpace.city);
    } else if (spaces.length > 0) {
      setActiveCity(spaces[0].city);
    }
  }, [selectedSpace, spaces]);

  // Fallback schematic grid details for different cities to draw realistic maps on Canvas
  const renderFallbackMap = () => {
    return (
      <div id="vector-map-canvas" className="relative w-full h-full bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden flex flex-col justify-between shadow-inner">
        {/* Decorative Grid Lines to look like high-tech vector GPS map */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-70 pointer-events-none" />
        
        {/* River / Coast Line Simulation based on City */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {activeCity === 'Mumbai' && (
            <svg className="w-full h-full opacity-20" viewBox="0 0 400 400">
              {/* Arabian Sea Left side */}
              <path d="M 0 0 Q 120 150, 80 400 L 0 400 Z" fill="#0ea5e9" />
              <text x="20" y="200" fill="#0284c7" className="font-mono text-[9px] uppercase tracking-widest font-bold">Arabian Sea</text>
            </svg>
          )}
          {activeCity === 'Delhi' && (
            <svg className="w-full h-full opacity-25" viewBox="0 0 400 400">
              {/* Yamuna River across center */}
              <path d="M 220 0 Q 180 180, 260 400" fill="none" stroke="#0ea5e9" strokeWidth="24" strokeLinecap="round" />
              <text x="230" y="90" fill="#0284c7" className="font-mono text-[9px] uppercase tracking-widest font-bold rotate-12">Yamuna River</text>
            </svg>
          )}
        </div>

        {/* Top Floating Controls */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
          <div className="bg-white/95 backdrop-blur shadow-sm px-3.5 py-2 rounded-xl border border-slate-200 flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-600 animate-pulse" />
            <span className="text-[10px] font-black tracking-widest text-slate-900 uppercase">
              CANVAS RADAR: <span className="text-indigo-600 font-black">{activeCity} GRID</span>
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 text-white text-[10px] px-3.5 py-2 rounded-xl max-w-xs font-bold shadow-xl flex items-start space-x-2">
            <ShieldAlert className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-black uppercase tracking-wider text-slate-200">Interactive Sandbox Active</p>
              <p className="text-[9px] text-slate-400 mt-0.5 font-normal">Connect custom map API key inside credentials for fully interactive real satellite rendering.</p>
            </div>
          </div>
        </div>

        {/* Render Schematic Map Grid Roads */}
        <div className="absolute inset-0 p-8 flex flex-col justify-center items-center pointer-events-none">
          {/* Main Highway representation */}
          <div className="w-full h-8 bg-slate-200/50 absolute rotate-12 flex items-center justify-center">
            <div className="w-full border-t border-dashed border-slate-300 h-0" />
            <span className="absolute text-[8px] text-slate-500 uppercase font-mono tracking-widest bg-slate-100 px-2 rounded font-black">EXPRESSWAY HIGHWAY</span>
          </div>
          <div className="w-8 h-full bg-slate-200/50 absolute -rotate-45 flex items-center justify-center">
            <div className="h-full border-l border-dashed border-slate-300 w-0" />
          </div>
        </div>

        {/* Map Marker Objects */}
        <div className="absolute inset-0 cursor-crosshair">
          {/* User Current Location Marker */}
          <div 
            style={{ left: '50%', top: '55%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
          >
            <div className="relative flex items-center justify-center">
              <span className="absolute inline-flex h-8 w-8 rounded-full bg-indigo-400 opacity-40 animate-ping" />
              <div className="h-4 w-4 rounded-full bg-indigo-600 border-2 border-white shadow-md flex items-center justify-center text-white">
                <Navigation className="h-2.5 w-2.5 fill-current" />
              </div>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-mono px-2 py-0.5 rounded whitespace-nowrap shadow opacity-0 group-hover:opacity-100 transition-opacity">
                Your Coordinates
              </div>
            </div>
          </div>

          {/* Active Route Line Draw (if selectedSpace) */}
          {selectedSpace && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {/* Simple route curve from user location (50%, 55%) to spot marker */}
              <path 
                d={`M ${window.innerWidth < 768 ? '150' : '250'} 220 Q 220 120, ${
                  selectedSpace.id === 'park_1' ? '180' : selectedSpace.id === 'park_2' ? '280' : '220'
                } ${selectedSpace.id === 'park_1' ? '120' : '180'}`}
                fill="none" 
                stroke="#4F46E5" 
                strokeWidth="4" 
                strokeDasharray="6,4"
                className="animate-[dash_10s_linear_infinite]"
              />
            </svg>
          )}

          {/* Parking Spots Markers */}
          {spaces.map((space, index) => {
            // Assign coordinate-like offsets inside the canvas for absolute positioning
            let leftPercent = 35 + (index * 15) % 45;
            let topPercent = 25 + (index * 18) % 50;

            if (space.id === 'park_1') { leftPercent = 38; topPercent = 28; }
            if (space.id === 'park_2') { leftPercent = 68; topPercent = 42; }
            if (space.id === 'park_3') { leftPercent = 52; topPercent = 65; }
            if (space.id === 'park_4') { leftPercent = 24; topPercent = 48; }

            const isSelected = selectedSpace?.id === space.id;

            return (
              <button
                key={space.id}
                onClick={() => onSelectSpace(space)}
                style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 p-1 flex flex-col items-center transition-all ${
                  isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                }`}
              >
                <div className={`flex items-center space-x-1 px-3 py-2 rounded-xl shadow-lg border transition-all ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-700 text-white font-black' 
                    : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300'
                }`}>
                  <MapPin className={`h-3.5 w-3.5 ${isSelected ? 'text-white animate-bounce' : 'text-indigo-600'}`} />
                  <span className="text-[11px] font-black tracking-tight">₹{space.hourlyPrice}/hr</span>
                </div>
                
                {/* Visual anchor point */}
                <div className={`w-2.5 h-2.5 rounded-full border-2 border-white -mt-0.5 shadow-sm ${
                  isSelected ? 'bg-indigo-600' : 'bg-slate-400'
                }`} />

                {/* Listing Hover details snippet */}
                <div className={`absolute top-14 bg-white text-slate-800 rounded-xl p-2.5 shadow-xl border border-slate-100 text-left min-w-[150px] pointer-events-none transition-all ${
                  isSelected ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2'
                }`}>
                  <p className="text-[10px] font-black text-slate-950 truncate uppercase tracking-tight">{space.title}</p>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <Star className="h-2.5 w-2.5 text-amber-500 fill-amber-500" />
                    <span className="text-[9px] text-slate-500 font-bold">4.8 (12 reviews)</span>
                  </div>
                  <p className="text-[9px] text-indigo-600 font-extrabold uppercase mt-1">Available Now</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Panel displaying routing / details */}
        <div className="absolute bottom-4 left-4 right-4 z-10 bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between">
          {selectedSpace ? (
            <div className="flex items-center space-x-3 w-full">
              <div className="p-2 bg-slate-800 rounded-xl">
                <Navigation className="h-5 w-5 text-indigo-400 animate-pulse" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Safe Route</p>
                <h4 className="text-xs font-black text-white">{selectedSpace.title.toUpperCase()}</h4>
                <p className="text-[10px] text-slate-300">Distance: 1.2 km • Est: ~4 mins stay path</p>
              </div>
              <button 
                onClick={() => onSelectSpace(selectedSpace)}
                className="bg-indigo-600 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl hover:bg-indigo-500 transition-colors flex items-center space-x-1.5 shrink-0 shadow-lg"
              >
                <Eye className="h-3 w-3" />
                <span>Details</span>
              </button>
            </div>
          ) : (
            <div className="text-center w-full py-1 text-xs text-slate-300 flex items-center justify-center space-x-2 font-black uppercase tracking-wider">
              <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
              <span>SELECT A VEHICLE PIN ON THE MAP FOR SAFE GPS DIRECTIONS</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (!hasValidKey) {
    return renderFallbackMap();
  }

  return (
    <div id="google-maps-api-box" className="w-full h-full border border-slate-200 rounded-2xl overflow-hidden shadow-inner relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: userLocation.lat, lng: userLocation.lng }}
          defaultZoom={zoomLevel}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {/* User current location */}
          <AdvancedMarker position={{ lat: userLocation.lat, lng: userLocation.lng }} title="Your Location">
            <Pin background="#4F46E5" glyphColor="#fff" />
          </AdvancedMarker>

          {/* Active Parking spots */}
          {spaces.map((space) => {
            const isSelected = selectedSpace?.id === space.id;
            return (
              <AdvancedMarker
                key={space.id}
                position={{ lat: space.latitude, lng: space.longitude }}
                title={space.title}
                onClick={() => onSelectSpace(space)}
              >
                <Pin
                  background={isSelected ? '#4F46E5' : '#0F172A'}
                  borderColor="#fff"
                  glyphColor="#fff"
                  scale={isSelected ? 1.25 : 1.0}
                />
              </AdvancedMarker>
            );
          })}
        </Map>
      </APIProvider>
    </div>
  );
}
