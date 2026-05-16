import React, { useEffect, useState } from 'react';

type Req = {
  name?: string;
  bloodType: string;
  location: string;
  message?: string;
  contact?: string;
  createdAt?: string;
};

export default function RequestsList({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [items, setItems] = useState<Req[]>([]);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem('emergencyRequests') || '[]';
      setItems(JSON.parse(raw));
    } catch (err) {
      setItems([]);
    }
  }, [open]);

  function refresh() {
    try {
      const raw = localStorage.getItem('emergencyRequests') || '[]';
      setItems(JSON.parse(raw));
    } catch (err) {
      setItems([]);
    }
  }

  function remove(i: number) {
    const next = items.slice();
    next.splice(i, 1);
    setItems(next);
    localStorage.setItem('emergencyRequests', JSON.stringify(next));
  }

  function markResolved(i: number) {
    // remove for demo
    remove(i);
  }

  function notifyDonors(i: number) {
    const req = items[i];
    if (!req) return;
    // basic matching by blood type (donor.bt == req.bt or donor.bt == 'O-')
    try {
      const raw = localStorage.getItem('donations') || '[]';
      const donors = JSON.parse(raw);
      const matches = donors.filter((d: any) => d.bloodType === req.bloodType || d.bloodType === 'O-');
      const outRaw = localStorage.getItem('outbox') || '[]';
      const out = JSON.parse(outRaw);
      out.unshift({ id: Date.now(), type: 'notify', request: req, matchesCount: matches.length, matches, createdAt: new Date().toISOString() });
      localStorage.setItem('outbox', JSON.stringify(out));
      alert(`Queued notifications to ${matches.length} donors (demo).`);
    } catch (err) { alert('Failed to notify donors'); }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-[min(1000px,96%)] rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Emergency Requests ({items.length})</h3>
          <div className="flex items-center gap-3">
            <button onClick={refresh} className="text-sm">Refresh</button>
            <button onClick={onClose} className="text-sm">Close</button>
          </div>
        </div>

        <div className="mt-4 max-h-[65vh] overflow-auto">
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">No active emergency requests.</p>
          ) : (
            <ul className="space-y-3">
              {items.map((r, i) => (
                <li key={i} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <strong className="text-slate-900">{r.name || 'Anonymous'}</strong>
                        <span className="text-xs rounded-full bg-rose-100 px-2 py-1 text-rose-700">{r.bloodType}</span>
                        <span className="text-sm text-slate-600">{r.location}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">{r.message}</p>
                      <p className="mt-1 text-xs text-slate-500">Contact: {r.contact || '—'}</p>
                    </div>
                    <div className="ml-4 flex flex-col items-end gap-2">
                      <span className="text-xs text-slate-500">{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</span>
                      <div className="flex gap-2">
                        <button onClick={() => notifyDonors(i)} className="text-sm text-rose-600">Notify donors</button>
                        <button onClick={() => markResolved(i)} className="text-sm text-rose-600">Resolve</button>
                        <button onClick={() => remove(i)} className="text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
