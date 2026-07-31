import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [reminders, setReminders] = useState([
    {
      id: 1,
      day: '14',
      month: 'OCT',
      title: 'Metformin - Morning Dose',
      desc: 'Take with breakfast at 8:00 AM',
      borderClass: 'border-secondary',
      bgClass: 'bg-secondary-fixed text-on-secondary-fixed',
      opacityClass: '',
    },
    {
      id: 2,
      day: '14',
      month: 'OCT',
      title: 'Weekly Blood Sugar Check',
      desc: 'Fast for 8 hours before test',
      borderClass: 'border-outline',
      bgClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
      opacityClass: 'opacity-60',
    },
  ]);

  const handleAddReminder = () => {
    const newRem = {
      id: Date.now(),
      day: '15',
      month: 'OCT',
      title: 'Blood Pressure Monitor',
      desc: 'Measure at 6:00 PM',
      borderClass: 'border-primary',
      bgClass: 'bg-primary-fixed text-on-primary-fixed',
      opacityClass: '',
    };
    setReminders([...reminders, newRem]);
  };

  const handleSignOut = () => {
    navigate('/');
  };

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen pb-32 md:pb-0">
      {/* Top App Bar */}
      <header className="w-full top-0 sticky bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)] z-40">
        <div className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-2 hover:opacity-80 transition-opacity active:scale-95 transition-transform"
              id="menu-btn"
            >
              <span className="material-symbols-outlined text-primary text-2xl">menu</span>
            </button>
            <Link to="/" className="font-headline-md text-headline-md-mobile md:text-headline-md text-primary dark:text-inverse-primary tracking-tight hover:opacity-80 transition-opacity">
              MediGuide AI
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <button className="material-symbols-outlined text-primary p-2 hover:opacity-80 transition-opacity active:scale-95 transition-transform">
              notifications
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-container">
              <img
                className="w-full h-full object-cover"
                alt="Patient Profile avatar"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAmSpbwK8aPvwnY0bwoq0f_jVVdaZYptwD9cqqepTh56A4I_eZDIC1h6mbZkR6POlnPe3BLKdnbwf7r1m9ITyqLXjLSg7rQYlvtTz8saQwSNUJtM6rj3aRK3_wkt8LNwnSRLkJVTIzDAuv3W_lIHCfBqRYCgd3jmSlJwXD3y7le1eg-D7FTKkMrE0p00M0BX6IYvOLp3zBrOs7Dc3Jcl0bcgZnlZ-dBWftVAlNbHpFKqM--H_pH-ip6"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Side Navigation Overlay */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 opacity-100"
          id="side-nav-overlay"
        ></div>
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-surface z-[60] transition-transform duration-300 ease-in-out shadow-2xl p-6 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        id="side-nav"
      >
        <div className="flex items-center justify-between mb-8">
          <span className="font-headline-md text-primary">Menu</span>
          <button onClick={() => setIsMenuOpen(false)} className="material-symbols-outlined text-on-surface-variant">
            close
          </button>
        </div>
        <nav className="space-y-4">
          <Link
            to="/dashboard"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-4 p-3 rounded-xl bg-primary-container text-on-primary-container font-label-md"
          >
            <span className="material-symbols-outlined">dashboard</span> Dashboard
          </Link>
          <a
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md"
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            <span className="material-symbols-outlined">medical_information</span> Medical Records
          </a>
          <a
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md"
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            <span className="material-symbols-outlined">video_library</span> Video Education
          </a>
          <a
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md"
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            <span className="material-symbols-outlined">calendar_today</span> Appointments
          </a>
          <div className="pt-6 border-t border-outline-variant">
            <Link
              to="/complete-profile"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md"
            >
              <span className="material-symbols-outlined">settings</span> Settings
            </Link>
            <button
              onClick={handleSignOut}
              className="w-full text-left flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-error font-label-md"
            >
              <span className="material-symbols-outlined">logout</span> Sign Out
            </button>
          </div>
        </nav>
      </aside>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8">
        {/* Hero Section */}
        <section className="mb-10 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-headline-xl text-headline-lg-mobile md:text-headline-xl text-on-background">
                Hello, Liyana 👋
              </h2>
              <p className="text-on-surface-variant font-body-lg mt-2">
                Welcome back to your health journey. Here's what's happening today.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-secondary-container text-on-secondary-container rounded-full font-label-md">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                Health Profile 85% Complete
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* 1. Upload Prescription (Highlighted Action) */}
          <div className="col-span-12 md:col-span-7 lg:col-span-8 bg-primary-container text-on-primary-container rounded-[20px] p-8 shadow-md relative overflow-hidden group cursor-pointer active:scale-95 transition-transform duration-300">
            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <span className="bg-on-primary-container/20 text-on-primary-container px-3 py-1 rounded-full text-caption mb-4 inline-block font-label-md">
                    RECOMMENDED ACTION
                  </span>
                  <h3 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg mb-2">
                    Upload Prescription
                  </h3>
                  <p className="text-on-primary-container/80 max-w-md font-body-md mb-6">
                    Let our AI analyze your new medication and generate a personalized video guide for your treatment plan.
                  </p>
                  <button className="bg-surface text-primary px-6 py-3 rounded-full font-label-md flex items-center gap-2 hover:bg-primary-fixed-dim transition-colors">
                    <span className="material-symbols-outlined">cloud_upload</span> Start Analysis
                  </button>
                </div>
                <span className="material-symbols-outlined text-8xl opacity-10 absolute -right-4 -bottom-4 rotate-12 transition-transform group-hover:rotate-0 duration-500">
                  description
                </span>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-transparent to-transparent opacity-50"></div>
          </div>

          {/* 2. My Generated Videos */}
          <div className="col-span-12 md:col-span-5 lg:col-span-4 bg-surface-container-highest rounded-[20px] p-8 shadow-sm flex flex-col border border-outline-variant hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-surface rounded-2xl">
                <span className="material-symbols-outlined text-primary text-3xl">play_circle</span>
              </div>
              <span className="text-primary font-label-md group-hover:underline cursor-pointer">View All</span>
            </div>
            <h3 className="font-headline-md mb-2">My Generated Videos</h3>
            <p className="text-on-surface-variant font-body-md mb-4">You have 3 new health insights videos waiting.</p>
            <div className="space-y-3 mt-auto">
              <div className="flex items-center gap-4 bg-surface p-3 rounded-xl border border-outline-variant/30">
                <div className="w-16 h-10 bg-surface-dim rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-surface-variant">smart_display</span>
                </div>
                <div className="flex-1">
                  <p className="text-caption font-label-md text-on-surface truncate">Diabetes Meds Guide</p>
                  <p className="text-[10px] text-on-surface-variant">2:45 • Analysis Complete</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Upcoming Reminders */}
          <div className="col-span-12 md:col-span-6 bg-surface-container-low rounded-[20px] p-8 shadow-sm border border-outline-variant hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                alarm
              </span>
              <h3 className="font-headline-md">Upcoming Reminders</h3>
            </div>
            <div className="space-y-4">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className={`flex items-center gap-4 bg-white p-4 rounded-2xl border-l-4 ${rem.borderClass} shadow-sm ${rem.opacityClass}`}
                >
                  <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl ${rem.bgClass}`}>
                    <span className="text-caption font-bold">{rem.day}</span>
                    <span className="text-[10px] uppercase font-bold">{rem.month}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-label-md text-on-surface">{rem.title}</h4>
                    <p className="text-caption text-on-surface-variant">{rem.desc}</p>
                  </div>
                  <button className="material-symbols-outlined text-outline">more_vert</button>
                </div>
              ))}
            </div>
            <button
              onClick={handleAddReminder}
              className="w-full mt-6 py-3 border-2 border-dashed border-outline-variant rounded-xl text-on-surface-variant font-label-md hover:bg-surface-variant transition-colors"
            >
              + Add New Reminder
            </button>
          </div>

          {/* 4. Health History */}
          <div className="col-span-12 md:col-span-6 bg-surface rounded-[20px] p-8 shadow-sm border border-outline-variant relative overflow-hidden">
            <h3 className="font-headline-md mb-6">Health History</h3>
            <div className="space-y-6">
              <div className="relative pl-8 border-l-2 border-primary-fixed pb-6 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary ring-4 ring-primary-fixed"></div>
                <div>
                  <span className="text-caption text-primary font-bold">OCT 10, 2023</span>
                  <h4 className="font-label-md text-on-surface mt-1">Prescription Uploaded</h4>
                  <p className="text-caption text-on-surface-variant">New analysis for Dr. Smith's referral.</p>
                </div>
              </div>
              <div className="relative pl-8 border-l-2 border-primary-fixed pb-6 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-outline-variant"></div>
                <div>
                  <span className="text-caption text-on-surface-variant font-bold">SEP 28, 2023</span>
                  <h4 className="font-label-md text-on-surface mt-1">Lab Results Analysis</h4>
                  <p className="text-caption text-on-surface-variant">Cholesterol report reviewed by AI Assistant.</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="text-primary font-label-md flex items-center gap-1 hover:gap-2 transition-all">
                View Full History <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
            {/* Abstract UI decoration */}
            <div className="absolute -right-10 -bottom-10 opacity-5">
              <span className="material-symbols-outlined text-[180px]">history</span>
            </div>
          </div>
        </div>

        {/* Featured Health Metric Card */}
        <section className="mt-8">
          <div className="bg-surface-bright rounded-[20px] p-6 border border-primary-fixed-dim shadow-sm flex flex-col md:flex-row items-center gap-8">
            <div className="w-full md:w-1/3 aspect-video rounded-xl overflow-hidden shadow-inner bg-surface-dim">
              <img
                className="w-full h-full object-cover"
                alt="Health metrics chart"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCfqQzokB-haAhh4JXwFatp5eMjZA1Fadg2XPQKzUTr68YEUlJLLA2JCf7Yr-4lfPWxmav8QOPOfAenlXhaouAr8qDa6P6Agq7u549xZlyyMpSSjh7CUM1OMOu1DMJuaH2BLdaYNH8KofKXtbvpzFGxuVRXfXr_sfuYiQuFpEeP6Z9s8sz0oY6kLeLVknLLNqjF4Sn_Yx6tyMRoEhQvjbEJRA01Z535APaFiwYxjNdMnVwWeK98b_Sg"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-secondary">trending_up</span>
                <span className="text-secondary font-label-md">Wellness Progress</span>
              </div>
              <h3 className="font-headline-md text-on-surface">Consistency is Key, Liyana!</h3>
              <p className="text-on-surface-variant font-body-md mt-2">
                Your adherence to the prescribed morning routine has improved by 12% this week. Keep up the great work to
                reach your target energy levels.
              </p>
              <div className="mt-4 w-full bg-surface-variant h-3 rounded-full overflow-hidden">
                <div className="bg-secondary h-full" style={{ width: '72%' }}></div>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-caption text-on-surface-variant">Current Goal: 75% Adherence</span>
                <span className="text-caption text-secondary font-bold">72% Progress</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar (Mobile only) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-surface border-t border-outline-variant shadow-[0px_-4px_12px_rgba(0,0,0,0.05)] rounded-t-xl">
        <Link
          className="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full px-4 py-1 active:scale-90 transition-transform duration-200"
          to="/dashboard"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            home
          </span>
          <span className="font-label-md text-caption">Home</span>
        </Link>
        <a
          className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200"
          href="#"
          onClick={(e) => e.preventDefault()}
        >
          <span className="material-symbols-outlined">cloud_upload</span>
          <span className="font-label-md text-caption">Upload</span>
        </a>
        <a
          className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200"
          href="#"
          onClick={(e) => e.preventDefault()}
        >
          <span className="material-symbols-outlined">play_circle</span>
          <span className="font-label-md text-caption">Videos</span>
        </a>
        <Link
          className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200"
          to="/complete-profile"
        >
          <span className="material-symbols-outlined">person</span>
          <span className="font-label-md text-caption">Profile</span>
        </Link>
      </nav>

      {/* Floating Action Button (FAB) */}
      <button className="fixed bottom-24 right-6 md:bottom-10 md:right-10 bg-primary text-on-primary w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center hover:shadow-2xl transition-all active:scale-90 z-40 group">
        <span className="material-symbols-outlined text-3xl">add</span>
        <span className="absolute right-full mr-4 bg-on-background text-surface px-3 py-1 rounded-lg text-caption font-label-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
          New Analysis
        </span>
      </button>
    </div>
  );
}
