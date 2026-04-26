"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Need } from "@/lib/mock-db";

// Fix for default Leaflet icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const needIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const volunteerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface VolunteerMapProps {
  needs: Need[];
  volunteerLocation?: { lat: number; lng: number };
}

export default function VolunteerMap({ needs, volunteerLocation }: VolunteerMapProps) {
  // Filter out any older mock data that might not have coords
  const validNeeds = needs.filter(n => n.coords && typeof n.coords.lat === 'number');

  // Center map around Patna by default or first need
  const center: [number, number] = volunteerLocation 
    ? [volunteerLocation.lat, volunteerLocation.lng] 
    : validNeeds.length > 0
      ? [validNeeds[0].coords.lat, validNeeds[0].coords.lng]
      : [25.611, 85.144];

  return (
    <div className="h-[600px] w-full rounded-2xl overflow-hidden border border-slate-800 relative z-10">
      <MapContainer 
        center={center} 
        zoom={12} 
        style={{ height: "100%", width: "100%", zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {volunteerLocation && (
          <Marker position={[volunteerLocation.lat, volunteerLocation.lng]} icon={volunteerIcon}>
            <Popup>
              <strong>You are here</strong>
            </Popup>
          </Marker>
        )}

        {validNeeds.map(need => (
          <Marker key={need.id} position={[need.coords.lat, need.coords.lng]} icon={needIcon}>
            <Popup>
              <div className="flex flex-col gap-1">
                <strong className="text-sm">{need.category}</strong>
                <span className="text-xs text-gray-600">{need.location}</span>
                {need.status === 'ASSIGNED' && (
                  <span className="text-[10px] font-bold text-white bg-emerald-500 rounded px-1.5 py-0.5 mt-1 w-max">
                    ASSIGNED
                  </span>
                )}
                {need.urgency >= 4 && <span className="text-xs font-bold text-red-500 mt-1">CRITICAL URGENCY</span>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
