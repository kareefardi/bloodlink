import React, { useEffect, useMemo, useState } from 'react';

type Donor = {
  name: string;
  bloodType: string;
  location: string;
  coords?: { lat: number; lng: number };
  createdAt?: string;
};

const compatibleTypes: Record<string, string[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-']
};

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

export default function SmartDonor() {
  const [bloodType, setBloodType] = useState('O+');
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState<{lat:number;lng:number}|null>(null);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [nearbyOnly, setNearbyOnly] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('donations') || '[]';
      setDonors(JSON.parse(raw));
    } catch {
      setDonors([]);
    }
  }, []);

  const matches = useMemo(() => {
    const allowed = compatibleTypes[bloodType] || [];
    return donors
      .filter(d => allowed.includes(d.bloodType))
      .map(d => ({
        donor: d,
        distance: d.coords && coords ? getDistance(coords, d.coords) : undefined
      }))
      .filter(item => !nearbyOnly || item.distance === undefined || item.distance <= 100)
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, [bloodType, donors, coords, nearbyOnly]);

  return (
    <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-xl shadow-slate-200/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Smart donor</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Match patients with nearby donors</h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button onClick={() => {
            if (!navigator.geolocation) return alert('Geolocation not supported');
            navigator.geolocation.getCurrentPosition(pos => {
              setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
              setLocation(`My location`);
            }, () => alert('Unable to read your location'));
          }} className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">Use current location</button>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={nearbyOnly} onChange={() => setNearbyOnly(!nearbyOnly)} /> Nearby only
          </label>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="flex flex-col">
          <span className="text-sm text-slate-700">Patient blood type</span>
          <select value={bloodType} onChange={e => setBloodType(e.target.value)} className="mt-1 rounded-md border px-3 py-2">
            {Object.keys(compatibleTypes).map(bt => <option key={bt} value={bt}>{bt}</option>)}
          </select>
        </label>

        <label className="flex flex-col md:col-span-2">
          <span className="text-sm text-slate-700">Match location</span>
          <input value={location} onChange={e => setLocation(e.target.value)} className="mt-1 rounded-md border px-3 py-2" placeholder="City or address" />
        </label>
      </div>

      <div className="mt-8 space-y-4">
        {matches.length === 0 ? (
          <p className="text-sm text-slate-600">No compatible donors found yet. Ask nearby donors to register.</p>
        ) : (
          <div className="grid gap-4">
            {matches.slice(0, 5).map(({ donor, distance }, index) => (
              <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-950">{donor.name || 'Available donor'}</p>
                    <p className="text-sm text-slate-600">Blood type {donor.bloodType}</p>
                  </div>
                  {distance !== undefined && <span className="text-sm text-slate-500">{distance.toFixed(1)} km</span>}
                </div>
                <p className="mt-3 text-sm text-slate-700">Location: {donor.location || 'Unknown'}</p>
                <p className="mt-2 text-sm text-slate-600">Registered {donor.createdAt ? new Date(donor.createdAt).toLocaleDateString() : 'recently'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
