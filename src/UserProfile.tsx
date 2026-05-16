import React, { useEffect, useMemo, useState } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  onSave?: () => void;
};

type RewardState = {
  points: number;
  donationCount: number;
  badges: string[];
};

type DonationEntry = {
  name?: string;
  bloodType?: string;
  location?: string;
  date?: string;
  time?: string;
  createdAt?: string;
};

const badgeRules: [number, string][] = [
  [1, 'First Drop'],
  [3, 'Blood Saver'],
  [5, 'Community Hero'],
  [10, 'Lifesaver Legend']
];

function profileInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || 'LD';
}

export default function UserProfile({ open, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [rewards, setRewards] = useState<RewardState>({ points: 0, donationCount: 0, badges: [] });
  const [donations, setDonations] = useState<DonationEntry[]>([]);

  useEffect(() => {
    if (!open) return;
    try {
      const storedName = localStorage.getItem('profileName') || '';
      const storedBlood = localStorage.getItem('profileBloodType') || 'O+';
      const storedPhoto = localStorage.getItem('profilePhoto');
      const rewardsRaw = localStorage.getItem('rewards') || '{}';
      const donationsRaw = localStorage.getItem('donations') || '[]';
      const parsedRewards = JSON.parse(rewardsRaw);
      const parsedDonations = JSON.parse(donationsRaw);

      setName(storedName);
      setBloodType(storedBlood);
      setPhotoUrl(storedPhoto || null);
      setRewards({
        points: typeof parsedRewards.points === 'number' ? parsedRewards.points : 0,
        donationCount: typeof parsedRewards.donationCount === 'number' ? parsedRewards.donationCount : 0,
        badges: Array.isArray(parsedRewards.badges) ? parsedRewards.badges : []
      });
      setDonations(Array.isArray(parsedDonations) ? parsedDonations : []);
    } catch {
      setName('');
      setBloodType('O+');
      setPhotoUrl(null);
      setRewards({ points: 0, donationCount: 0, badges: [] });
      setDonations([]);
    }
  }, [open]);

  const nextBadge = useMemo(() => {
    const next = badgeRules.find(([threshold]) => threshold > rewards.donationCount);
    return next ? `${next[1]} at ${next[0]} donations` : 'All achievements unlocked';
  }, [rewards.donationCount]);

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSaveProfile() {
    localStorage.setItem('profileName', name);
    localStorage.setItem('profileBloodType', bloodType);
    if (photoUrl) {
      localStorage.setItem('profilePhoto', photoUrl);
    }
    onSave?.();
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 px-4 py-8">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl rounded-[2rem] bg-white p-8 shadow-2xl shadow-slate-900/20">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Profile</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">Your donor dashboard</h2>
            <p className="mt-2 text-sm text-slate-600">Add a photo, review your badges, and browse your donation history.</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Close</button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-brand-500/10 text-3xl text-brand-700">
                {photoUrl ? (
                  <img src={photoUrl} alt="Profile avatar" className="h-full w-full object-cover" />
                ) : (
                  <span>{profileInitials(name)}</span>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">User</p>
                <p className="text-xl font-semibold text-slate-950">{name || 'Guest donor'}</p>
                <p className="rounded-full bg-brand-500/10 px-3 py-1 text-sm font-medium text-brand-700">Blood type: {bloodType}</p>
              </div>
            </div>

            <div className="mt-8 space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Achievements</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{rewards.badges.length ? 'Unlocked badges' : 'No badges yet'}</p>
                </div>
                <span className="rounded-full bg-brand-500/10 px-3 py-1 text-sm text-brand-700">{rewards.points} points</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {rewards.badges.length ? (
                  rewards.badges.map((badge) => (
                    <span key={badge} className="rounded-full bg-brand-500/10 px-3 py-1 text-sm text-brand-700">{badge}</span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">Complete your first donation to earn badges.</p>
                )}
              </div>
              <p className="text-sm text-slate-500">Next milestone: {nextBadge}</p>
            </div>

            <div className="mt-8 space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Profile details</p>
              <label className="flex flex-col gap-2 text-sm text-slate-700">
                Name
                <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
              </label>
              <label className="flex flex-col gap-2 text-sm text-slate-700">
                Blood type
                <select value={bloodType} onChange={(e) => setBloodType(e.target.value)} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500">
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm text-slate-700">
                Photo
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700" />
              </label>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" onClick={handleSaveProfile} className="rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">Save profile</button>
                <button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-5 py-3 text-sm text-slate-700 transition hover:bg-slate-100">Close</button>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-950">Donation history</h3>
                  <p className="mt-1 text-sm text-slate-500">Your past appointments and completed donations.</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{donations.length} records</span>
              </div>
              <div className="mt-5 space-y-4">
                {donations.length === 0 ? (
                  <p className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">No donation history yet. Submit a donation to start tracking your impact.</p>
                ) : (
                  donations.map((donation, index) => (
                    <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-slate-950">{donation.name || 'Anonymous'}</p>
                          <p className="text-sm text-slate-600">{donation.bloodType || 'Unknown blood type'} • {donation.location || 'Unknown location'}</p>
                        </div>
                        <span className="text-sm text-slate-500">{donation.createdAt ? new Date(donation.createdAt).toLocaleDateString() : 'Date unknown'}</span>
                      </div>
                      {donation.date || donation.time ? (
                        <p className="mt-2 text-sm text-slate-700">Planned donation: {donation.date || 'any day'} {donation.time ? `at ${donation.time}` : ''}</p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6">
              <h3 className="text-xl font-semibold text-slate-950">Milestones</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total donations</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">{rewards.donationCount}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Points earned</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">{rewards.points}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
