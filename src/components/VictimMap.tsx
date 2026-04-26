"use client";

import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import { Search, Loader2 } from "lucide-react";
import MarkerClusterGroup from 'react-leaflet-cluster';
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Volunteer, Need } from "@/lib/server-db";

// Fix for default Leaflet icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const incidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function createColorIcon(color: string) {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}

const icons = {
  blue: createColorIcon('blue'),
  yellow: createColorIcon('yellow'),
  orange: createColorIcon('orange'),
  gold: createColorIcon('gold'),
  green: createColorIcon('green')
};

function getVolunteerIcon(skills?: string[]) {
  if (!skills || skills.length === 0) return icons.green;
  
  const skillsStr = skills.join(' ').toLowerCase();
  
  if (skillsStr.includes('medical') || skillsStr.includes('first aid') || skillsStr.includes('doctor')) {
    return icons.blue;
  }
  if (skillsStr.includes('driver') || skillsStr.includes('logistic') || skillsStr.includes('transport')) {
    return icons.yellow;
  }
  if (skillsStr.includes('heavy') || skillsStr.includes('labor') || skillsStr.includes('construct')) {
    return icons.orange;
  }
  if (skillsStr.includes('food') || skillsStr.includes('water') || skillsStr.includes('supply')) {
    return icons.gold;
  }
  
  return icons.green;
}

interface VictimMapProps {
  onLocationSelect?: (lat: number, lng: number) => void;
  defaultLocation?: { lat: number, lng: number };
  volunteers?: Volunteer[];
  needs?: Need[];
  readonly?: boolean;
  hideAILogic?: boolean;
}

function LocationPicker({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function FlyToLocation({ location }: { location: {lat: number, lng: number} | null }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.setView([location.lat, location.lng], 14, { animate: false });
    }
  }, [location, map]);
  return null;
}

function LocationSearchBox({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout>(null);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    if (val.length < 3) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}`);
        const data = await res.json();
        setResults(data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 600);
  };

  const selectSearchResult = (item: any) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    onSelect(lat, lng);
    setQuery("");
    setResults([]);
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[2000] w-11/12 max-w-md">
      <div className="relative">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
           {isSearching ? <Loader2 className="w-4 h-4 text-slate-400 animate-spin" /> : <Search className="w-4 h-4 text-slate-400" />}
        </div>
        <input 
          type="text" 
          placeholder="Search exact location..." 
          value={query}
          onChange={handleSearch}
          className="w-full bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-sm text-white shadow-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
      </div>
      
      {results.length > 0 && (
        <div className="mt-2 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
           {results.map((item, idx) => (
             <div
               key={idx}
               role="button"
               tabIndex={0}
               onPointerDown={(e) => { e.preventDefault(); selectSearchResult(item); }}
               onClick={(e) => { e.preventDefault(); selectSearchResult(item); }}
               className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white border-b border-slate-800/50 last:border-0 transition cursor-pointer"
             >
               <div className="font-bold truncate">{item.display_name.split(',')[0]}</div>
               <div className="text-xs text-slate-500 truncate">{item.display_name}</div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}

export default function VictimMap({ onLocationSelect, defaultLocation, volunteers = [], needs = [], readonly = false, hideAILogic = false }: VictimMapProps) {
  const [position, setPosition] = useState<{lat: number, lng: number} | null>(defaultLocation || null);

  const handleSelect = (lat: number, lng: number) => {
    if (readonly) return;
    setPosition({ lat, lng });
    if (onLocationSelect) onLocationSelect(lat, lng);
  };

  return (
    <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-slate-700 relative z-10 font-outfit">
      
      {!readonly && <LocationSearchBox onSelect={handleSelect} />}

      <MapContainer 
        center={defaultLocation || [22.5, 78.5]} 
        zoom={defaultLocation ? 13 : 5} 
        style={{ height: "100%", width: "100%", zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {!readonly && <LocationPicker onLocationSelect={handleSelect} />}
        {!readonly && <FlyToLocation location={position} />}
        
        {/* Render Volunteer and Need markers in Clusters */}
        <MarkerClusterGroup chunkedLoading={true} maxClusterRadius={80}>
          {volunteers.map(v => (
            <Marker key={v.id} position={[v.coords.lat, v.coords.lng]} icon={getVolunteerIcon(v.skills)}>
              <Popup>
                <strong>{v.name}</strong><br/>
                Status: {v.status}<br/>
                Skills: {v.skills?.join(', ') || 'General Help'}
              </Popup>
            </Marker>
          ))}
          {needs.map(n => (
            <Marker key={`need-${n.id}`} position={[n.coords.lat, n.coords.lng]} icon={incidentIcon}>
              <Popup>
                <strong>{n.category} Emergency</strong><br/>
                Status: {n.status}<br/>
                {!hideAILogic && n.aiReasoning && (
                  <>
                    <div className="mt-1 p-1 bg-slate-100 rounded border border-slate-200">
                      <span className="text-xs font-bold text-rose-600">AI Assigned Urgency: {n.urgency}/5</span>
                    </div>
                    <p className="text-[10px] text-slate-500 italic mt-1 leading-tight">{n.aiReasoning}</p>
                  </>
                )}
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        {/* Render user's selected location (incident) */}
        {position && (
          <Marker position={[position.lat, position.lng]} icon={incidentIcon}>
            <Popup>
              <strong>Your Emergency Location</strong>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
