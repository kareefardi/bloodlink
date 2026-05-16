import React, { useEffect, useMemo, useState } from 'react';

type RewardState = {
  points: number;
  donationCount: number;
  badges: string[];
};

const badgeRules: [number, string][] = [
  [1, 'First drop'],
  [3, 'Blood saver'],
  [5, 'Community hero'],
  [10, 'Lifesaver legend']
];

function calculateBadges(count: number) {
  return badgeRules.filter(([threshold]) => count >= threshold).map(([, label]) => label);
}

export default function RewardsPanel() {
  const [rewards, setRewards] = useState<RewardState>({ points: 0, donationCount: 0, badges: [] });

  useEffect(() => {
    try {
      const raw = localStorage.getItem('rewards') || '{}';
      const data = JSON.parse(raw);
      if (data.points !== undefined) {
        setRewards({
          points: data.points,
          donationCount: data.donationCount || 0,
          badges: data.badges || []
        });
      } else {
        setRewards({ points: 0, donationCount: 0, badges: [] });
      }
    } catch {
      setRewards({ points: 0, donationCount: 0, badges: [] });
    }
  }, []);

  const nextBadge = useMemo(() => {
    const next = badgeRules.find(([threshold]) => threshold > rewards.donationCount);
    return next ? `${next[1]} at ${next[0]} donations` : 'All badges earned';
  }, [rewards.donationCount]);

  return (
    <section className="mt-16 rounded-[2rem] border border-slate-200 bg-white/95 p-8 shadow-xl shadow-slate-200/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Rewards</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Earn badges and recognition</h2>
        </div>
        <div className="rounded-full bg-brand-500/10 px-4 py-2 text-sm text-brand-900">{rewards.points} points</div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Donations completed</p>
          <p className="mt-2 text-2xl font-semibold text-slate-950">{rewards.donationCount}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Next reward</p>
          <p className="mt-2 text-lg font-semibold text-slate-950">{nextBadge}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Badges earned</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {rewards.badges.length === 0 ? (
              <span className="text-sm text-slate-500">No badges yet</span>
            ) : (
              rewards.badges.map(badge => (
                <span key={badge} className="rounded-full bg-brand-500/10 px-3 py-1 text-sm text-brand-700">{badge}</span>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
