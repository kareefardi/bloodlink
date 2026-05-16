import React, { useMemo, useState } from 'react';

type Center = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

const centers: Center[] = [
  { name: 'Red Cross Blood Center', address: '123 Main St', lat: 37.7749, lng: -122.4194 },
  { name: 'City Hospital', address: '456 Oak Ave', lat: 37.7845, lng: -122.4094 },
  { name: 'Community Health Clinic', address: '789 Pine Rd', lat: 37.7645, lng: -122.4294 }
];

function getDistance(a: {lat:number;lng:number}, b: {lat:number;lng:number}) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const aa = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
  return R * c;
}

export default function HospitalLocator() {
  const [coords, setCoords] = useState<{lat:number;lng:number}|null>(null);

  const sorted = useMemo(() => {
    if (!coords) return centers;
    return [...centers].sort((a, b) => getDistance(coords, a) - getDistance(coords, b));
  }, [coords]);

  return (
    <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-xl shadow-slate-200/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Hospital locator</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Find the nearest donation center</h2>
        </div>
        <button onClick={() => {
          if (!navigator.geolocation) return alert('Geolocation not supported');
          navigator.geolocation.getCurrentPosition(pos => {
            setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          }, () => alert('Location access required'));
        }} className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">Use my location</button>
      </div>

      <div className="mt-8 grid gap-4">
        {sorted.map(center => {
          const distance = coords ? getDistance(coords, center).toFixed(1) : null;
          const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(center.address)}`;
          return (
            <div key={center.name} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{center.name}</p>
                  <p className="text-sm text-slate-600">{center.address}</p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  {distance && <span className="text-sm text-slate-500">{distance} km away</span>}
                  <a href={mapUrl} target="_blank" rel="noreferrer" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Open map</a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
