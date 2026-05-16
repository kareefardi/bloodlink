import React from 'react';

type RewardState = {
  points: number;
  donationCount: number;
  badges: string[];
};

type ProfileState = {
  name: string;
  bloodType: string;
  photoUrl: string | null;
  rewards: RewardState;
};

type Props = {
  onOpenProfile: () => void;
  profile: ProfileState;
};

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'LD';
}

export default function ProfileSummary({ onOpenProfile, profile }: Props) {
  const { name, bloodType, photoUrl, rewards } = profile;

  return (
    <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/30">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-brand-500/10 text-3xl text-brand-700">
            {photoUrl ? <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" /> : <span>{getInitials(name)}</span>}
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-brand-700">Your profile</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{name}</p>
            <p className="mt-1 text-sm text-slate-600">Blood type: <span className="font-semibold text-slate-900">{bloodType}</span></p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 p-4 text-center">
            <p className="text-sm text-slate-500">Donations</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{rewards.donationCount}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4 text-center">
            <p className="text-sm text-slate-500">Points</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{rewards.points}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4 text-center">
            <p className="text-sm text-slate-500">Badges</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{rewards.badges.length}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">Tap below to update your donor profile, view achievements, and see donation history.</p>
        <button onClick={onOpenProfile} className="inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">Open profile</button>
      </div>
    </section>
  );
}
