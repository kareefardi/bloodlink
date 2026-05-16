import React, { useEffect, useState } from 'react';
import DonateForm from './DonateForm';
import AdminList from './AdminList';
import EmergencyButton from './EmergencyButton';
import RequestsList from './RequestsList';
import SmartDonor from './SmartDonor';
import HospitalLocator from './HospitalLocator';
import DonationHistory from './DonationHistory';
import RewardsPanel from './RewardsPanel';
import UserProfile from './UserProfile';
import ProfileSummary from './ProfileSummary';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBFX8QeDzN3EgCwZscJa0SxU4ejHninHNs",
  authDomain: "bloodlink-8cfb1.firebaseapp.com",
  projectId: "bloodlink-8cfb1",
  storageBucket: "bloodlink-8cfb1.firebasestorage.app",
  messagingSenderId: "173057930411",
  appId: "1:173057930411:web:ad270610cf5d0df2b933ee"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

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

function getProfileFromStorage(): ProfileState {
  try {
    const storedName = localStorage.getItem('profileName') || 'Guest donor';
    const storedBlood = localStorage.getItem('profileBloodType') || 'O+';
    const storedPhoto = localStorage.getItem('profilePhoto');
    const rewardsRaw = localStorage.getItem('rewards') || '{}';
    const parsedRewards = JSON.parse(rewardsRaw);

    return {
      name: storedName,
      bloodType: storedBlood,
      photoUrl: storedPhoto || null,
      rewards: {
        points: typeof parsedRewards.points === 'number' ? parsedRewards.points : 0,
        donationCount: typeof parsedRewards.donationCount === 'number' ? parsedRewards.donationCount : 0,
        badges: Array.isArray(parsedRewards.badges) ? parsedRewards.badges : []
      }
    };
  } catch {
    return {
      name: 'Guest donor',
      bloodType: 'O+',
      photoUrl: null,
      rewards: { points: 0, donationCount: 0, badges: [] }
    };
  }
}

function App() {
  const [showForm, setShowForm] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profileState, setProfileState] = useState<ProfileState>(getProfileFromStorage());

  function refreshProfileState() {
    setProfileState(getProfileFromStorage());
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(239,68,68,0.18),_transparent_40%),_linear-gradient(180deg,_#ffffff_0%,_#071b3a_100%)] text-slate-950">
      <header className="mx-auto max-w-6xl px-6 py-8 sm:px-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <a href="/" aria-label="Home" className="inline-flex items-center">
              <img src="/icons/logo.svg" alt="BloodLink logo" className="h-12 w-12" />
            </a>
            <div>
              <button onClick={() => setShowProfile(true)} aria-label="Open profile" className="text-left">
                <p className="text-sm uppercase tracking-[0.3em] text-brand-700">BLOODLINK</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
                  BLOODLINK
                </h1>
                <p className="mt-1 text-sm text-slate-700">One donation can save a life</p>
              </button>
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <button onClick={() => setShowForm(true)} className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700 md:mt-0">
              Donate
            </button>
            <button onClick={() => setShowProfile(true)} className="mt-6 text-sm text-slate-700 underline-offset-2 hover:underline">Profile</button>
            <button onClick={() => setShowRequests(true)} className="mt-6 text-sm text-rose-600 underline-offset-2 hover:underline">Requests</button>
            <button onClick={() => setShowAdmin(true)} className="mt-6 text-sm text-slate-700 underline-offset-2 hover:underline">Admin</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-8">
        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.85fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-rose-50/90 px-4 py-1 text-sm text-brand-700 shadow-sm">
              Connect donors, clinics, and communities.
            </span>
            <p className="max-w-2xl text-lg leading-8 text-slate-700">
              BLOODLINK makes blood donation easy with quick registration, donor matching, and local drive updates. Turn compassion into impact with one tap.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/30 backdrop-blur-md">
                <h2 className="text-xl font-semibold text-slate-950">Find nearby centers</h2>
                <p className="mt-3 text-sm text-slate-600">Discover blood drives, donation centers, and mobile clinics near you.</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/30 backdrop-blur-md">
                <h2 className="text-xl font-semibold text-slate-950">Track blood needs</h2>
                <p className="mt-3 text-sm text-slate-600">See the most needed blood types and help communities in real time.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-2xl shadow-slate-200/40 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-500/10 text-brand-700">
                <span className="text-2xl">🩸</span>
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-brand-700">BLOODLINK App</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">Your personal donation companion</h2>
              </div>
            </div>
            <div className="mt-8 space-y-4 text-slate-700">
              <p>Keep your donation history, appointment reminders, and blood type card in one place.</p>
              <p>Receive urgent alerts from hospitals and join group drives with friends and family.</p>
            </div>
          </div>
        </section>

        <ProfileSummary profile={profileState} onOpenProfile={() => setShowProfile(true)} />

        <SmartDonor />
        <HospitalLocator />
        <DonationHistory />
        <RewardsPanel />

        <section className="mt-16 grid gap-6 lg:grid-cols-3">
          {[
            {
              title: 'Quick signup',
              description: 'Register in seconds and let LifeDrop connect you to donation chances nearby.'
            },
            {
              title: 'Verified centers',
              description: 'Only trusted blood banks and clinics appear in the app, with real-time availability.'
            },
            {
              title: 'Donation tracking',
              description: 'Track your past donations and safety waiting periods automatically.'
            }
          ].map((item) => (
            <article key={item.title} className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/30 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-slate-950">{item.title}</h3>
              <p className="mt-3 text-slate-600">{item.description}</p>
            </article>
          ))}
        </section>

        <section className="mt-16 rounded-[2.5rem] bg-[#fef2f2]/95 p-8 text-slate-950 shadow-2xl shadow-rose-200/70 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-brand-700">Ready to help?</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Join a blood drive or schedule a donation today.</h2>
            </div>
            <button onClick={() => setShowForm(true)} className="inline-flex rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700">
              Donate now
            </button>
          </div>
        </section>
      </main>
      <DonateForm open={showForm} onClose={() => setShowForm(false)} onSaved={refreshProfileState} />
      <UserProfile open={showProfile} onClose={() => setShowProfile(false)} onSave={refreshProfileState} />
      <AdminList open={showAdmin} onClose={() => setShowAdmin(false)} />
      <RequestsList open={showRequests} onClose={() => setShowRequests(false)} />
      <EmergencyButton onOpenRequests={() => setShowRequests(true)} />
    </div>
  );
}

export default App;
