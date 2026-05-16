import React, { useEffect, useMemo, useState } from 'react';

type Donation = {
  name: string;
  bloodType: string;
  location: string;
  date?: string;
  time?: string;
  createdAt?: string;
};

export default function DonationHistory() {
  const [history, setHistory] = useState<Donation[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('donations') || '[]';
      setHistory(JSON.parse(raw));
    } catch {
      setHistory([]);
    }
  }, []);

  const lastDonation = useMemo(() => {
    if (!history.length) return null;
    const sorted = [...history].sort((a, b) => (new Date(b.createdAt || '').getTime() || 0) - (new Date(a.createdAt || '').getTime() || 0));
    return sorted[0];
  }, [history]);

  const nextEligible = useMemo(() => {
    if (!lastDonation?.createdAt) return null;
    const last = new Date(lastDonation.createdAt);
    const next = new Date(last);
    next.setDate(next.getDate() + 56);
    return next;
  }, [lastDonation]);

  return (
    <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-xl shadow-slate-200/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Donation history</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Track your past donations</h2>
        </div>
        {nextEligible && (
          <div className="rounded-full bg-brand-500/10 px-4 py-2 text-sm text-brand-900">
            Next eligible donation: {nextEligible.toLocaleDateString()}
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-4">
        {history.length === 0 ? (
          <p className="text-sm text-slate-600">No donation history found yet. Donate once to start tracking.</p>
        ) : (
          history.map((entry, index) => (
            <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{entry.name || 'Anonymous donor'}</p>
                  <p className="text-sm text-slate-600">{entry.bloodType} • {entry.location}</p>
                </div>
                <span className="text-sm text-slate-500">{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : 'Date unknown'}</span>
              </div>
              <p className="mt-3 text-sm text-slate-700">Preferred donation: {entry.date || 'Any'} {entry.time || ''}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
