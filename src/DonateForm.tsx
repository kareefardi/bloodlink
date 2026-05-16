import React, { useState } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
};

export default function DonateForm({ open, onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState<{lat:number;lng:number}|null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  function reset() {
    setName('');
    setEmail('');
    setPhone('');
    setBloodType('O+');
    setLocation('');
    setDate('');
    setTime('');
    setNotes('');
    setConsent(false);
    setCoords(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !bloodType || !location || !consent) {
      alert('Please fill name, blood type, location and accept consent.');
      return;
    }

    const entry = {
      name,
      email,
      phone,
      bloodType,
      location,
      coords,
      date,
      time,
      notes,
      createdAt: new Date().toISOString()
    };

    try {
      const raw = localStorage.getItem('donations') || '[]';
      const arr = JSON.parse(raw);
      arr.push(entry);
      localStorage.setItem('donations', JSON.stringify(arr));

      const rewardsRaw = localStorage.getItem('rewards') || '{}';
      const rewardsData = JSON.parse(rewardsRaw);
      const currentCount = typeof rewardsData.donationCount === 'number' ? rewardsData.donationCount : 0;
      const updatedCount = currentCount + 1;
      const updatedBadges = Array.isArray(rewardsData.badges) ? rewardsData.badges : [];
      const badgeMap: Record<number, string> = {
        1: 'First drop',
        3: 'Blood saver',
        5: 'Community hero',
        10: 'Lifesaver legend'
      };
      if (badgeMap[updatedCount] && !updatedBadges.includes(badgeMap[updatedCount])) {
        updatedBadges.push(badgeMap[updatedCount]);
      }
      localStorage.setItem('rewards', JSON.stringify({
        points: (typeof rewardsData.points === 'number' ? rewardsData.points : 0) + 20,
        donationCount: updatedCount,
        badges: updatedBadges
      }));
    } catch (err) {
      console.warn('saving failed', err);
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      reset();
      onSaved?.();
      onClose();
    }, 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative z-10 w-[min(720px,95%)] rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Donate — registration</h3>
          <button type="button" onClick={onClose} className="text-slate-600">Close</button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Full name</span>
            <input value={name} onChange={e => setName(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Email</span>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Phone</span>
            <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Blood type</span>
            <select value={bloodType} onChange={e => setBloodType(e.target.value)} className="mt-1 rounded-md border px-3 py-2">
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Location (city or center)</span>
            <div className="flex gap-2">
              <input value={location} onChange={e => setLocation(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
              <button type="button" onClick={() => {
                if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
                navigator.geolocation.getCurrentPosition(pos => {
                  const lat = pos.coords.latitude; const lng = pos.coords.longitude;
                  setCoords({lat,lng});
                  setLocation(prev => prev || `${lat.toFixed(3)}, ${lng.toFixed(3)}`);
                }, () => alert('Unable to read your location'))
              }} className="mt-1 rounded-md border px-3 py-2 text-sm">Use my location</button>
            </div>
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Preferred date</span>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
          </label>

          <label className="flex flex-col">
            <span className="text-sm text-slate-700">Preferred time</span>
            <input type="time" value={time} onChange={e => setTime(e.target.value)} className="mt-1 rounded-md border px-3 py-2" />
          </label>
        </div>

        <label className="mt-4 flex flex-col">
          <span className="text-sm text-slate-700">Notes</span>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} className="mt-1 rounded-md border px-3 py-2" rows={3} />
        </label>

        <label className="mt-4 inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
          <span className="text-slate-700">I agree to be contacted about donations and confirm my details are accurate.</span>
        </label>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-sm">Cancel</button>
          <button type="submit" className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">{submitted ? 'Saved' : 'Submit'}</button>
        </div>
      </form>
    </div>
  );
}
