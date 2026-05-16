import React, { useEffect, useState } from 'react';

type Entry = {
  name: string;
  email?: string;
  phone?: string;
  bloodType: string;
  location: string;
  date?: string;
  time?: string;
  notes?: string;
  createdAt?: string;
  status?: 'pending' | 'accepted' | 'declined';
};

export default function AdminList({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filterBT, setFilterBT] = useState<string>('');
  const [filterCoords, setFilterCoords] = useState<{lat:number;lng:number}|null>(null);
  const [filterRadius, setFilterRadius] = useState<number>(50);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem('donations') || '[]';
      const parsed: Entry[] = JSON.parse(raw);
      setEntries(parsed.map(e => ({ ...(e as Entry), status: (e as any).status || 'pending' })));
    } catch (err) {
      setEntries([]);
    }
  }, [open]);

  function refresh() {
    try {
      const raw = localStorage.getItem('donations') || '[]';
      const parsed: Entry[] = JSON.parse(raw);
      setEntries(parsed.map(e => ({ ...(e as Entry), status: (e as any).status || 'pending' })));
    } catch (err) {
      setEntries([]);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(pos => setFilterCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => alert('Unable to read location'));
  }

  function haversine(a: {lat:number;lng:number}, b: {lat:number;lng:number}) {
    const toRad = (v:number) => (v * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const sinDLat = Math.sin(dLat/2);
    const sinDLon = Math.sin(dLon/2);
    const aa = sinDLat*sinDLat + sinDLon*sinDLon * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1-aa));
    return R * c;
  }

  const filteredWithIndex = entries
    .map((e, idx) => ({ entry: e, idx }))
    .filter(({ entry }) => {
      if (filterBT && entry.bloodType !== filterBT) return false;
      if (filterCoords && (entry as any).coords) {
        const donorCoords = (entry as any).coords;
        if (donorCoords && typeof donorCoords.lat === 'number') {
          const d = haversine(filterCoords, donorCoords);
          if (d > filterRadius) return false;
        }
      }
      return true;
    });

  function removeIndex(i: number) {
    const next = entries.slice();
    next.splice(i, 1);
    setEntries(next);
    localStorage.setItem('donations', JSON.stringify(next));
  }

  function setStatusIndex(i: number, status: 'pending' | 'accepted' | 'declined') {
    const next = entries.slice();
    const item = next[i];
    if (!item) return;
    next[i] = { ...item, status };
    setEntries(next);
    localStorage.setItem('donations', JSON.stringify(next));
  }

  function clearAll() {
    if (!confirm('Clear all saved donations?')) return;
    setEntries([]);
    localStorage.removeItem('donations');
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-[min(1100px,96%)] rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Saved Donations ({entries.length})</h3>
            <div className="mt-2 flex items-center gap-2">
              <select value={filterBT} onChange={e => setFilterBT(e.target.value)} className="rounded-md border px-2 py-1 text-sm">
                <option value="">All blood types</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt => <option key={bt} value={bt}>{bt}</option>)}
              </select>
              <input placeholder="Radius km" type="number" value={filterRadius} onChange={e => setFilterRadius(Number(e.target.value||0))} className="w-24 rounded-md border px-2 py-1 text-sm" />
              <button onClick={useMyLocation} className="rounded-md border px-2 py-1 text-sm">Use my location</button>
              <button onClick={() => { setFilterBT(''); setFilterCoords(null); setFilterRadius(50); }} className="text-sm">Reset</button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={refresh} className="text-sm text-slate-700">Refresh</button>
            <button onClick={clearAll} className="text-sm text-rose-600">Clear all</button>
            <button onClick={onClose} className="text-sm">Close</button>
          </div>
        </div>

        <div className="mt-4 max-h-[60vh] overflow-auto">
          {filteredWithIndex.length === 0 ? (
            <p className="text-sm text-slate-600">No saved submissions yet.</p>
          ) : (
            <table className="w-full table-auto text-sm">
              <thead>
                <tr className="text-left text-slate-700">
                  <th className="p-2">Name</th>
                  <th className="p-2">Blood</th>
                  <th className="p-2">Location</th>
                  <th className="p-2">Contact</th>
                  <th className="p-2">Preferred</th>
                  <th className="p-2">When</th>
                  <th className="p-2">Notes</th>
                  <th className="p-2">Saved</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredWithIndex.map(({ entry: e, idx }) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2 align-top text-slate-900">{e.name}</td>
                    <td className="p-2 align-top">{e.bloodType}</td>
                    <td className="p-2 align-top">{e.location}</td>
                    <td className="p-2 align-top">{e.phone || e.email}</td>
                    <td className="p-2 align-top">{e.date || '—'}</td>
                    <td className="p-2 align-top">{e.time || '—'}</td>
                    <td className="p-2 align-top">{e.notes ? <span className="text-slate-700">{e.notes}</span> : '—'}</td>
                    <td className="p-2 align-top">{e.createdAt ? new Date(e.createdAt).toLocaleString() : '—'}</td>
                    <td className="p-2 align-top">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs rounded-full px-2 py-1 ${e.status === 'accepted' ? 'bg-green-100 text-green-800' : e.status === 'declined' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}`}>
                            {e.status || 'pending'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {e.status !== 'accepted' && (
                            <button onClick={() => setStatusIndex(idx, 'accepted')} className="text-green-600 text-sm">Accept</button>
                          )}
                          {e.status !== 'declined' && (
                            <button onClick={() => setStatusIndex(idx, 'declined')} className="text-rose-600 text-sm">Decline</button>
                          )}
                          <button onClick={() => removeIndex(idx)} className="text-rose-600 text-sm">Delete</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
