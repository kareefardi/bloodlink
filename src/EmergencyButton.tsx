import React, { useState } from 'react';

export default function EmergencyButton({ onOpenRequests }: { onOpenRequests?: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState(false);

  function submit() {
    if (!bloodType || !location) {
      alert('Please provide blood type and location.');
      return;
    }

    const entry = { name, bloodType, location, message, contact, createdAt: new Date().toISOString() };
    try {
      const raw = localStorage.getItem('emergencyRequests') || '[]';
      const arr = JSON.parse(raw);
      arr.unshift(entry);
      localStorage.setItem('emergencyRequests', JSON.stringify(arr));

      // Show a local browser notification if permitted
      if (typeof Notification !== 'undefined') {
        if (Notification.permission === 'granted') {
          new Notification('Emergency request sent', { body: `${bloodType} needed at ${location}` });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission().then(p => {
            if (p === 'granted') new Notification('Emergency request sent', { body: `${bloodType} needed at ${location}` });
          });
        }
      }

      // Attempt to match donors and add to outbox
      try {
        const dRaw = localStorage.getItem('donations') || '[]';
        const donors = JSON.parse(dRaw);
        const matches: any[] = [];
        donors.forEach((don: any) => {
          try {
            const donorBT = don.bloodType;
            const reqBT = bloodType;
            const compatible = donorBT === reqBT || donorBT === 'O-' || reqBT === 'AB+';
            if (!compatible) return;
            // distance check if coords available
            if (don.coords && entry && entry.createdAt) {
              // simple include, we'll compute distance if both have coords
            }
            matches.push({ donor: don, request: entry });
          } catch (e) { }
        });
        const outRaw = localStorage.getItem('outbox') || '[]';
        const out = JSON.parse(outRaw);
        out.unshift({ id: Date.now(), type: 'emergency', matchesCount: matches.length, matches, createdAt: new Date().toISOString() });
        localStorage.setItem('outbox', JSON.stringify(out));
      } catch (err) {
        console.warn('matching failed', err);
      }

    } catch (err) {
      console.warn('save emergency failed', err);
    }

    setSent(true);
    setTimeout(() => {
      setSent(false);
      setOpen(false);
      setName('');
      setBloodType('O+');
      setLocation('');
      setMessage('');
      setContact('');
      if (onOpenRequests) onOpenRequests();
    }, 900);
  }

  return (
    <>
      <button
        aria-label="Emergency"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-2xl hover:scale-105 active:scale-95"
      >
        <span className="text-2xl">⚡</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-[min(520px,96%)] rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-slate-900">Emergency blood request</h4>
              <button onClick={() => setOpen(false)} className="text-sm text-slate-600">Close</button>
            </div>

            <p className="mt-2 text-sm text-slate-600">Send an urgent request and notify nearby donors (local demo saves request).</p>

            <div className="mt-3 grid gap-2">
              <input placeholder="Your name (optional)" value={name} onChange={e => setName(e.target.value)} className="rounded-md border px-3 py-2" />
              <div className="grid gap-2 sm:grid-cols-2">
                <select value={bloodType} onChange={e => setBloodType(e.target.value)} className="rounded-md border px-3 py-2">
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt => <option key={bt} value={bt}>{bt}</option>)}
                </select>
                <input placeholder="Location (city or center)" value={location} onChange={e => setLocation(e.target.value)} className="rounded-md border px-3 py-2" />
              </div>
              <input placeholder="Contact (phone or email)" value={contact} onChange={e => setContact(e.target.value)} className="rounded-md border px-3 py-2" />
              <textarea placeholder="Short message" value={message} onChange={e => setMessage(e.target.value)} className="rounded-md border px-3 py-2" rows={3} />
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm">Cancel</button>
              <button onClick={submit} className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">{sent ? 'Sent' : 'Send'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
