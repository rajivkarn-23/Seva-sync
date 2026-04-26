"use client";

import { useState, useEffect } from "react";
import { MapPin, Loader2 } from "lucide-react";
import dynamic from 'next/dynamic';
import { PREDEFINED_CATEGORIES } from "@/lib/constants";

const VictimMap = dynamic(() => import('@/components/VictimMap'), { 
  ssr: false, 
  loading: () => <div className="h-[400px] w-full bg-[#070d1f] animate-pulse rounded-xl" /> 
});

export default function VictimDashboard() {
  const [formData, setFormData] = useState({
    category: PREDEFINED_CATEGORIES[0],
    urgency: 5,
    location: "",
    coords: null as unknown as { lat: number, lng: number },
    description: "",
    required_skills: [] as string[],
  });
  
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [assignedStatus, setAssignedStatus] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/volunteers').then(r => r.json()),
      fetch('/api/needs').then(r => r.json())
    ]).then(([volData, needsData]) => {
      setVolunteers(volData.filter((v: any) => v.status === 'AVAILABLE'));
      setNeeds(needsData);
    });

    const source = new EventSource('/api/stream');
    source.onmessage = (event) => {
      const parsed = JSON.parse(event.data);
      if (parsed.type === 'VOLUNTEER_ASSIGNED') {
        const vol = parsed.data;
        setVolunteers(prev => prev.filter(v => v.id !== vol.id));
      } else if (parsed.type === 'VOLUNTEER_CREATED') {
        const vol = parsed.data;
        setVolunteers(prev => [...prev, vol]);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const form = e.target as HTMLFormElement;
      const descInput = form.elements.namedItem('description') as HTMLTextAreaElement;
      const payload = { ...formData, description: descInput.value };

      const res = await fetch('/api/needs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.assignedVolunteer) {
        setAssignedStatus({ volunteer: data.assignedVolunteer, need: data.need });
      } else {
        setAssignedStatus({ error: "Your request was logged, but no volunteers are nearby. We will keep searching.", need: data.need });
      }

      setFormData({
        category: PREDEFINED_CATEGORIES[0],
        urgency: 5, location: "",
        coords: null as unknown as { lat: number, lng: number },
        description: "", required_skills: [],
      });
      if (form) { form.reset(); }
      setIsSubmitting(false);

    } catch (e) {
      console.error(e);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1324] text-[#dce1fb] flex flex-col font-[family-name:var(--font-inter)]">
      {/* TopAppBar */}
      <header className="bg-[#0c1324]/70 backdrop-blur-xl sticky top-0 w-full z-50 shadow-[0_8px_32px_0_rgba(2,6,23,0.3)] flex justify-between items-center px-8 py-4">
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c3c0ff" strokeWidth="2" className="w-7 h-7">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span className="text-2xl font-black tracking-[-0.04em] text-white">SEVASYNC</span>
        </div>
        <nav className="hidden md:flex gap-8">
          <a className="text-[#918fa1] font-medium hover:text-white transition-colors uppercase tracking-[0.1em] text-[10px]" href="/">Home</a>
          <a className="text-[#918fa1] font-medium hover:text-white transition-colors uppercase tracking-[0.1em] text-[10px]" href="/volunteer-view">Volunteer Ops</a>
        </nav>
      </header>

      <main className="flex-grow container mx-auto px-4 py-12 max-w-7xl flex flex-col items-center">
        {/* Header Section */}
        <div className="w-full text-center mb-16 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#cc003c]/20 border border-[#cc003c] text-[#ffb3b6] uppercase text-sm font-bold tracking-[0.1em] mb-6 shadow-[0_0_24px_rgba(204,0,60,0.2)]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffb3b6" className="w-5 h-5 animate-pulse"><path d="M7.5 7.5l-1.5-1.5l-3 3l1.5 1.5M18 18l1.5 1.5l-3 3l-1.5-1.5M16.5 7.5l1.5-1.5l3 3l-1.5 1.5M6 18l-1.5 1.5l3 3l1.5-1.5M3 12h2m14 0h2M12 3v2m0 14v2"/></svg>
            Emergency Assistance Portal
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-[-0.04em] text-white">Request Immediate Help</h1>
        </div>

        {/* Dispatch Success Banner */}
        {assignedStatus && !assignedStatus.error && (
          <div className="w-full mb-8 animate-in slide-in-from-top-4 duration-500 bg-[#006e4b]/20 border border-[#4edea3]/30 rounded-xl p-6 flex items-start gap-4 shadow-[0_0_40px_rgba(78,222,163,0.15)]">
            <div className="p-2 rounded-full bg-[#006e4b] text-[#4edea3] mt-1 shadow-[0_0_16px_rgba(78,222,163,0.2)] shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#4edea3" className="w-6 h-6"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01" fill="none" stroke="#4edea3" strokeWidth="2"/></svg>
            </div>
            <div className="flex-grow">
              <h3 className="text-[#4edea3] font-black tracking-[-0.04em] text-lg uppercase">Volunteer Dispatched!</h3>
              <p className="text-[#c7c4d8] text-sm mt-1">
                <strong className="text-white">{assignedStatus.volunteer.name}</strong> is en route. Contact: <strong className="text-white">{assignedStatus.volunteer.phone}</strong>
              </p>
            </div>
            <button onClick={() => setAssignedStatus(null)} className="shrink-0 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-bold transition">
              Acknowledge
            </button>
          </div>
        )}

        {assignedStatus && assignedStatus.error && (
          <div className="w-full mb-8 bg-[#fbbf24]/10 border border-[#fbbf24]/40 rounded-xl p-6 text-[#fbbf24] flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" className="w-6 h-6 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {assignedStatus.error}
          </div>
        )}

        {/* 2-Column Layout */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column: Form */}
          <form onSubmit={handleSubmit} className="bg-[#2e3447]/80 backdrop-blur-[20px] rounded-[24px] p-8 border border-[#464555]/15 shadow-[0_24px_48px_-12px_rgba(2,6,23,0.5)]">
            <h2 className="text-2xl font-black tracking-[-0.04em] text-white mb-8 border-b border-[#464555]/15 pb-4">Emergency Details</h2>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block uppercase tracking-[0.1em] text-xs font-bold text-[#c7c4d8]">Emergency Category</label>
                <div className="relative">
                  <select 
                    className="w-full bg-[#070d1f] border-0 rounded-lg py-4 px-4 text-[#dce1fb] appearance-none focus:ring-2 focus:ring-[#4f46e5] focus:outline-none transition-shadow"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    {PREDEFINED_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c7c4d8" strokeWidth="2" className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"><path d="M6 9l6 6 6-6"/></svg>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block uppercase tracking-[0.1em] text-xs font-bold text-[#c7c4d8]">Situation Information</label>
                <textarea 
                  name="description"
                  placeholder="Describe the situation, number of people involved, and specific needs..."
                  className="w-full bg-[#070d1f] border-0 rounded-lg py-4 px-4 text-[#dce1fb] focus:ring-2 focus:ring-[#4f46e5] focus:outline-none transition-shadow resize-none"
                  rows={4}
                  defaultValue={formData.description}
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-[12px] bg-gradient-to-r from-[#cc003c] to-[#99002d] text-white font-black tracking-[-0.04em] text-xl py-5 px-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_16px_-4px_rgba(204,0,60,0.4)] hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.3),0_12px_24px_-6px_rgba(204,0,60,0.5)] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? <Loader2 className="animate-spin w-6 h-6"/> : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-6 h-6"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
                  )}
                  Request Immediate Help
                </button>
              </div>
            </div>
          </form>

          {/* Right Column: Map */}
          <div className="bg-[#151b2d] rounded-[24px] overflow-hidden border border-[#464555]/15 flex flex-col shadow-[0_16px_32px_-12px_rgba(2,6,23,0.4)]">
            <div className="p-6 border-b border-[#464555]/15 flex justify-between items-center bg-[#23293c]/50">
              <h2 className="text-lg font-black tracking-[-0.04em] text-white">Live Location Context</h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2e3447] border border-[#464555]/30 text-xs uppercase tracking-[0.1em] font-bold text-[#c7c4d8]">
                <span className="w-2 h-2 rounded-full bg-[#4edea3] animate-pulse"></span>
                GPS Active
              </span>
            </div>
            <div className="relative flex-grow min-h-[400px]">
              <VictimMap 
                volunteers={volunteers} 
                needs={needs}
                defaultLocation={formData.coords} 
                onLocationSelect={(lat, lng) => setFormData({...formData, coords: {lat, lng}})} 
                hideAILogic={true}
              />
            </div>
            <div className="p-4 border-t border-[#464555]/15">
              <p className="text-sm text-[#c7c4d8] flex items-center gap-1"><MapPin className="w-4 h-4 text-[#cc003c]"/> Tap the map to drop your exact emergency location.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
