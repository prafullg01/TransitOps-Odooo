import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

const DEPOTS = {
  'New York': [40.7128, -74.0060],
  'Chicago': [41.8781, -87.6298],
  'Los Angeles': [34.0522, -118.2437],
  'Houston': [29.7604, -95.3698],
  'Atlanta': [33.7490, -84.3880],
  'Mumbai': [19.0760, 72.8777],
  'Delhi': [28.7041, 77.1025],
  'Bengaluru': [12.9716, 77.5946],
  'Chennai': [13.0827, 80.2707],
  'Kolkata': [22.5726, 88.3639]
};

// Create custom icons using public assets
const createIcon = (color) => {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

const icons = {
  Available: createIcon('green'),
  'On Trip': createIcon('blue'),
  'In Shop': createIcon('orange'),
  Retired: createIcon('grey')
};

const LiveMap = ({ vehicles = [], trips = [] }) => {

  const hasIndiaVehicles = vehicles.some(v => ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Kolkata'].includes(v.home_depot));
  const mapCenter = hasIndiaVehicles ? [20.5937, 78.9629] : [37.8, -96.0];
  const zoomLevel = hasIndiaVehicles ? 5 : 4;

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-50">
      <MapContainer center={mapCenter} zoom={zoomLevel} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        {Object.entries(DEPOTS).map(([name, coords]) => (
          <Marker
            key={name}
            position={coords}
            icon={new L.Icon({
              iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
              iconSize: [16, 26],
              iconAnchor: [8, 26]
            })}
          >
            <Popup>
              <div className="text-slate-950 font-semibold font-sans">
                <h3>Depot: {name}</h3>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default LiveMap;
