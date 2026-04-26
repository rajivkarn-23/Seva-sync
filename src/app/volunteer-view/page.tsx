"use client";

import { useEffect, useState } from "react";
import { MapPin, Loader2, X } from "lucide-react";
import dynamic from 'next/dynamic';
import { PREDEFINED_CATEGORIES } from "@/lib/constants";

const PickLocationMap = dynamic(() => import('@/components/VictimMap'), { 
  ssr: false, 
  loading: () => <div className="h-[200px] w-full bg-[#070d1f] animate-pulse rounded-xl" /> 
});

export default function VolunteerPortal() {
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'deployments' | 'leaderboard'>('deployments');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showCertificate, setShowCertificate] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    skills: [] as string[],
    coords: { lat: 25.600, lng: 85.130 }
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/volunteers').then(r => r.json()),
      fetch('/api/needs').then(r => r.json()),
      fetch('/api/leaderboard').then(r => r.json())
    ]).then(([volData, needsData, leaderboardData]) => {
      setVolunteers(volData);
      setNeeds(needsData);
      setLeaderboard(leaderboardData);
    });

    const source = new EventSource('/api/stream');
    source.onmessage = (event) => {
      const parsed = JSON.parse(event.data);
      if (parsed.type === 'VOLUNTEER_CREATED' || parsed.type === 'VOLUNTEER_ASSIGNED') {
        setVolunteers(prev => {
          const exists = prev.find(v => v.id === parsed.data.id);
          if (exists) return prev.map(v => v.id === parsed.data.id ? parsed.data : v);
          return [parsed.data, ...prev];
        });
      } else if (parsed.type === 'NEED_CREATED' || parsed.type === 'NEED_ASSIGNED') {
        setNeeds(prev => {
          const exists = prev.find(n => n.id === parsed.data.id);
          if (exists) return prev.map(n => n.id === parsed.data.id ? parsed.data : n);
          return [parsed.data, ...prev];
        });
      }
    };
    return () => source.close();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setRegistrationSuccess(false);
    setFormError(null);

    const phoneRegex = /^\+?[\d\s-]{10,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      setFormError("Please enter a valid mobile number (10-15 digits).");
      setIsSubmitting(false);
      return;
    }

    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${formData.coords.lat}&lon=${formData.coords.lng}`);
      const geoData = await geoRes.json();
      if (geoData.error) {
        setFormError("Invalid location. Please pinpoint a valid land address.");
        setIsSubmitting(false);
        return;
      }
    } catch(err) {
      console.warn("Geocoding check failed, bypassing validation.");
    }

    try {
      const payload = { name: formData.name, phone: formData.phone, coords: formData.coords, skills: formData.skills };
      const res = await fetch('/api/volunteers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        setRegistrationSuccess(true);
        setFormData({ name: "", phone: "", skills: [], coords: { lat: 25.600, lng: 85.130 } });
        setTimeout(() => setRegistrationSuccess(false), 5000);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const assignedVolunteers = volunteers.filter(v => v.status === 'ASSIGNED');
  const availableVolunteers = volunteers.filter(v => v.status === 'AVAILABLE');

  const rankColors = ['#fbbf24', '#94a3b8', '#b45309'];

  return (
    <div className="min-h-screen bg-[#0c1324] text-[#dce1fb] flex flex-col md:flex-row font-[family-name:var(--font-inter)]">
      
      {/* Mobile TopAppBar */}
      <header className="md:hidden sticky top-0 w-full z-50 bg-[#0c1324]/70 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(2,6,23,0.3)] flex justify-between items-center px-4 py-3">
        <div className="text-white font-black tracking-[-0.04em] uppercase text-xl">SEVASYNC</div>
      </header>

      {/* Side NavBar (Desktop) */}
      <nav className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-[#0c1324] border-r border-white/5 z-40">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-[#4f46e5] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <h1 className="text-[#4f46e5] font-black tracking-tight text-lg">COMMAND</h1>
              <p className="uppercase tracking-[0.1em] text-[10px] text-[#918fa1]">CENTER</p>
            </div>
          </div>
          <ul className="space-y-1">
            <li>
              <a className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#918fa1] hover:text-[#dce1fb] hover:bg-[#23293c] transition-all font-medium" href="/">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                Home
              </a>
            </li>
            <li>
              <a className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#4f46e5]/10 text-[#c3c0ff] border-r-4 border-[#4f46e5] font-medium" href="/volunteer-view">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                Personnel
              </a>
            </li>
            <li>
              <a className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#918fa1] hover:text-[#dce1fb] hover:bg-[#23293c] transition-all font-medium" href="/victim-view">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Emergency Portal
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 flex flex-col gap-6 w-full max-w-7xl mx-auto">
        
        {/* Page Header */}
        <header className="flex justify-between items-end pb-4 border-b border-white/5">
          <div>
            <h2 className="font-black text-2xl md:text-3xl tracking-[-0.04em]">VOLUNTEER OPERATIONS</h2>
            <p className="text-[#c7c4d8] text-sm mt-1 uppercase tracking-[0.1em]">Personnel Management & Dispatch</p>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-white/5 pb-2">
          <button 
            onClick={() => setActiveTab('deployments')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition uppercase tracking-wider ${activeTab === 'deployments' ? 'bg-[#4f46e5]/10 text-[#c3c0ff]' : 'text-[#918fa1] hover:text-[#dce1fb]'}`}
          >
            <MapPin className="w-4 h-4" /> Active Deployments
          </button>
          <button 
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition uppercase tracking-wider ${activeTab === 'leaderboard' ? 'bg-[#fbbf24]/10 text-[#fbbf24]' : 'text-[#918fa1] hover:text-[#dce1fb]'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            Gamification & Rewards
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Registration Form */}
          <section className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-[#151b2d] rounded-xl p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#4f46e5]/10 to-transparent pointer-events-none"></div>
              <h3 className="font-black text-xl tracking-tight text-[#e2dfff] mb-6 flex items-center gap-2 relative z-10">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#e2dfff" strokeWidth="2" className="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
                JOIN THE FORCE
              </h3>

              {registrationSuccess && (
                <div className="mb-6 p-4 bg-[#006e4b]/20 border border-[#4edea3]/30 rounded-xl text-[#4edea3] text-sm font-bold relative z-10">
                  Successfully registered! You are now on standby.
                </div>
              )}
              {formError && (
                <div className="mb-6 p-4 bg-[#93000a]/20 border border-[#ffb4ab]/30 rounded-xl text-[#ffb4ab] text-sm font-bold flex items-center gap-2 relative z-10">
                  <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-pulse" />
                  {formError}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-5 relative z-10">
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.1em] text-[#c7c4d8] font-bold">Full Name</label>
                  <input type="text" required placeholder="Enter operative name"
                    className="w-full bg-[#070d1f] border border-[#464555]/20 rounded-lg p-3 text-[#dce1fb] focus:border-[#4f46e5] focus:ring-1 focus:ring-[#4f46e5] transition-all"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.1em] text-[#c7c4d8] font-bold">Secure Comms (Phone)</label>
                  <input type="text" required placeholder="+91 98765 43210"
                    className="w-full bg-[#070d1f] border border-[#464555]/20 rounded-lg p-3 text-[#dce1fb] focus:border-[#4f46e5] focus:ring-1 focus:ring-[#4f46e5] transition-all"
                    value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-[0.1em] text-[#c7c4d8] font-bold block">Specialized Skills</label>
                  <div className="grid grid-cols-2 gap-2">
                    {PREDEFINED_CATEGORIES.map(cat => (
                      <label key={cat} className="flex items-center gap-2 bg-[#191f31] p-2 rounded-lg cursor-pointer hover:bg-[#23293c] transition-colors border border-[#464555]/10">
                        <input type="checkbox"
                          className="w-4 h-4 rounded border-[#464555] bg-[#070d1f] text-[#4f46e5] focus:ring-[#4f46e5]"
                          checked={formData.skills.includes(cat)}
                          onChange={(e) => {
                            if (e.target.checked) setFormData({...formData, skills: [...formData.skills, cat]});
                            else setFormData({...formData, skills: formData.skills.filter(s => s !== cat)});
                          }}
                        />
                        <span className="text-sm font-medium">{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  <label className="text-xs uppercase tracking-[0.1em] text-[#c7c4d8] font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Location Pinning
                  </label>
                  <div className="h-32 w-full rounded-lg overflow-hidden border border-[#464555]/20">
                    <PickLocationMap volunteers={[]} defaultLocation={formData.coords} onLocationSelect={(lat, lng) => setFormData({...formData, coords: {lat, lng}})} />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting}
                  className="w-full mt-4 bg-gradient-to-r from-[#4f46e5] to-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:brightness-110 active:scale-[0.98] transition-all uppercase tracking-wider text-sm flex justify-center items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4"/> : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  )}
                  Register Availability
                </button>
              </form>
            </div>
          </section>

          {/* Right Column: Dynamic Content */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            
            {activeTab === 'deployments' ? (
              <>
                {/* Active Deployments */}
                <div className="bg-[#151b2d] rounded-xl p-0 overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-[#464555]/15 flex justify-between items-center bg-[#070d1f]/50">
                    <h3 className="font-black text-xl tracking-tight flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#cc003c" className="w-5 h-5"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
                      ACTIVE DEPLOYMENTS
                    </h3>
                    <span className="bg-[#23293c] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-[#464555]/20">
                      {assignedVolunteers.length} Active Units
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#464555]/15 text-xs uppercase tracking-[0.1em] text-[#c7c4d8] bg-[#191f31]/30">
                          <th className="p-4 font-bold">Volunteer Unit</th>
                          <th className="p-4 font-bold">Core Skills</th>
                          <th className="p-4 font-bold">Assigned Mission</th>
                          <th className="p-4 font-bold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#464555]/10">
                        {assignedVolunteers.length === 0 ? (
                          <tr><td colSpan={4} className="p-16 text-center text-[#918fa1] font-medium">No units currently deployed.</td></tr>
                        ) : (
                          assignedVolunteers.map(vol => {
                            const activeNeed = needs.find(n => n.assignedVolunteerId === vol.id && n.status === 'ASSIGNED');
                            const initials = vol.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || '??';
                            return (
                              <tr key={vol.id} className="hover:bg-[#23293c]/50 transition-colors cursor-pointer">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-[#191f31] flex items-center justify-center text-[#e2dfff] font-bold border border-[#464555]/20 text-xs">{initials}</div>
                                    <div>
                                      <div className="font-bold text-sm">{vol.name}</div>
                                      <div className="text-xs text-[#c7c4d8]">{vol.phone}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="flex flex-wrap gap-1">
                                    {vol.skills?.map((skill: string) => (
                                      <span key={skill} className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#191f31] border border-[#464555]/20 text-[#c7c4d8]">
                                        {skill.split(' ')[0].toUpperCase()}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="text-sm font-medium">{activeNeed?.category || "Emergency Response"}</div>
                                  <div className="text-xs text-[#c7c4d8] mt-0.5 flex items-center gap-1 truncate max-w-[200px]">
                                    <MapPin className="w-3 h-3 inline" /> {activeNeed?.location || "Coordinates locked"}
                                  </div>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#cc003c]/20 border border-[#cc003c]/50 text-[#cc003c] text-[10px] font-bold uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#cc003c] animate-pulse"></span>
                                    🚨 URGENCY {activeNeed?.urgency || 5}/5
                                  </div>
                                  <div className="text-[9px] text-[#c7c4d8] mt-1 opacity-70 uppercase tracking-widest">(AI VALIDATED)</div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Standby Force */}
                <div className="bg-[#151b2d] rounded-xl p-0 overflow-hidden flex flex-col flex-1">
                  <div className="p-4 border-b border-[#464555]/15 bg-[#070d1f]/50 flex justify-between items-center">
                    <h3 className="font-black text-lg tracking-tight">STANDBY FORCE</h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4edea3]">
                      <span className="w-2 h-2 rounded-full bg-[#4edea3] shadow-[0_0_8px_rgba(78,222,163,0.6)] animate-pulse"></span>
                      {availableVolunteers.length.toLocaleString()} Available
                    </span>
                  </div>
                  <div className="p-4 overflow-y-auto max-h-[300px] space-y-2">
                    {availableVolunteers.slice(0, 30).map(vol => (
                      <div key={vol.id} className="bg-[#191f31] p-3 rounded-lg border border-[#464555]/10 flex justify-between items-center hover:bg-[#23293c] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-[#4edea3] shadow-[0_0_8px_rgba(78,222,163,0.6)]"></div>
                          <div>
                            <div className="font-bold text-sm">{vol.name}</div>
                            <div className="text-xs text-[#c7c4d8]">{vol.skills?.join(' • ') || 'General'}</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#e2dfff] border border-[#e2dfff]/30 px-3 py-1.5 rounded-md uppercase tracking-wider">Available</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Gamification & Rewards */}
                <div className="bg-[#151b2d] rounded-xl p-8 flex flex-col gap-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#4f46e5]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                  <div className="flex items-center gap-6 z-10">
                    <div className="w-20 h-20 rounded-full bg-[#2e3447] border-2 border-[#4f46e5] flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#4f46e5" className="w-10 h-10"><path d="M12 15l-2 5c-1-.4-2.2-.9-3-2s-1-3-1-5h12c0 2-.2 3.8-1 5s-2 1.6-3 2z"/><path d="M5 6.7c0-2.4 1.8-4.3 4-4.7C11 1.6 14 2.8 15 5l1 2H8L7 5.3C6.4 4 5 5 5 6.7z"/></svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-[-0.04em]">Impact Profile</h2>
                      <p className="text-[#c7c4d8] font-medium mt-1">Level 5 Hero</p>
                    </div>
                  </div>
                  <div className="z-10 bg-[#070d1f] rounded-lg p-6">
                    <div className="flex justify-between items-end mb-4">
                      <span className="text-sm font-bold uppercase tracking-[0.1em] text-[#c7c4d8]">Rescue Progress</span>
                      <span className="text-2xl font-black text-[#4edea3]">12 <span className="text-sm font-medium text-[#c7c4d8] uppercase tracking-wide">completed</span></span>
                    </div>
                    <div className="h-3 w-full bg-[#2e3447] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#c3c0ff] to-[#4f46e5] w-[75%] rounded-full shadow-[inset_0_0_8px_rgba(255,255,255,0.3)]"></div>
                    </div>
                    <p className="text-xs text-[#c7c4d8] mt-3 text-right">3 rescues until Level 6</p>
                  </div>
                  <button onClick={() => setShowCertificate({ name: "Demo Volunteer", rescuesCompleted: 12, points: 2950 })}
                    className="z-10 mt-4 w-full py-4 rounded-[12px] bg-gradient-to-r from-[#c3c0ff] to-[#4f46e5] text-[#070d1f] font-bold hover:shadow-[inset_0_0_20px_rgba(255,255,255,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 15l-2 5c-1-.4-2.2-.9-3-2s-1-3-1-5h12c0 2-.2 3.8-1 5s-2 1.6-3 2z"/><path d="M5 6.7c0-2.4 1.8-4.3 4-4.7C11 1.6 14 2.8 15 5l1 2H8L7 5.3C6.4 4 5 5 5 6.7z"/></svg>
                    View My Certificate
                  </button>
                </div>

                {/* National Leaderboard */}
                <h2 className="text-xl font-bold uppercase tracking-[0.1em] text-[#c7c4d8] mt-2">National Leaderboard</h2>
                <div className="flex flex-col gap-4">
                  {leaderboard.map((hw, idx) => (
                    <div key={hw.id} className="bg-[#151b2d] rounded-lg p-4 flex items-center gap-4 hover:bg-[#2e3447] transition-colors cursor-pointer relative overflow-hidden">
                      {idx < 3 && <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: rankColors[idx] }}></div>}
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-black" style={{ backgroundColor: `${rankColors[idx] || '#464555'}20`, color: rankColors[idx] || '#918fa1' }}>
                        {idx + 1}
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-bold">{hw.name}</h3>
                        <p className="text-xs uppercase tracking-wide text-[#c7c4d8]">{hw.rescuesCompleted} Rescues</p>
                      </div>
                      <div className="text-right">
                        <span className="block font-black" style={{ color: rankColors[idx] || '#918fa1' }}>{hw.points} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/80 backdrop-blur-[12px] p-4">
          <div className="bg-[#151b2d] max-w-3xl w-full rounded-xl shadow-[0_24px_48px_-12px_rgba(2,6,23,1)] overflow-hidden relative">
            <button onClick={() => setShowCertificate(null)} className="absolute top-4 right-4 text-[#c7c4d8] hover:text-white transition-colors z-20">
              <X className="w-6 h-6" />
            </button>
            <div className="p-2">
              <div className="border-2 border-[#4f46e5]/30 p-1 rounded-lg h-full">
                <div className="border border-[#4f46e5]/20 p-12 rounded flex flex-col items-center text-center relative overflow-hidden bg-[#070d1f]">
                  <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #4f46e5 10px, #4f46e5 20px)' }}></div>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#4f46e5" className="w-16 h-16 mb-6 z-10"><path d="M12 1l3.09 6.26L22 8.27l-5 4.87 1.18 6.88L12 16.77l-6.18 3.25L7 13.14 2 8.27l6.91-1.01L12 1z"/></svg>
                  <h2 className="text-4xl font-black tracking-[-0.04em] mb-2 z-10 uppercase">Certificate of Valor</h2>
                  <p className="text-[#c7c4d8] uppercase tracking-[0.2em] text-sm mb-12 z-10">Presented by SevaSync Command</p>
                  <p className="text-lg text-[#c7c4d8] mb-4 z-10">This certifies that</p>
                  <h3 className="text-3xl font-black text-[#4f46e5] mb-8 z-10">{showCertificate.name}</h3>
                  <p className="max-w-md mx-auto text-[#c7c4d8] leading-relaxed z-10 mb-16">
                    Has demonstrated exceptional dedication and service, successfully completing <strong className="text-white">{showCertificate.rescuesCompleted}</strong> active deployments, earning <strong className="text-[#c3c0ff]">{showCertificate.points} XP</strong>, and achieving the rank of <span className="text-white font-bold">Level 5 Hero</span>.
                  </p>
                  <div className="flex justify-between w-full max-w-lg z-10 px-8">
                    <div className="text-center">
                      <div className="w-32 border-b border-[#464555] mb-2 mx-auto"></div>
                      <span className="text-xs uppercase tracking-widest text-[#c7c4d8]">Director of Ops</span>
                    </div>
                    <div className="text-center">
                      <div className="w-32 border-b border-[#464555] mb-2 mx-auto text-[#c3c0ff] font-black italic">SevaSync Auth</div>
                      <span className="text-xs uppercase tracking-widest text-[#c7c4d8]">{new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[#0c1324] p-4 flex justify-end">
              <button onClick={() => window.print()}
                className="px-6 py-2 bg-[#4f46e5] hover:bg-indigo-600 text-white font-bold rounded-lg flex items-center gap-2 transition uppercase tracking-wider text-sm"
              >Print Certificate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
