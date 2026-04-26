"use client";

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0c1324] flex items-center justify-center relative overflow-hidden font-[family-name:var(--font-inter)]">
      
      {/* Ambient Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-[50vw] h-[50vw] bg-[#cc003c]/20 blur-[120px] rounded-full"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-[50vw] h-[50vw] bg-[#4f46e5]/20 blur-[120px] rounded-full"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-24 flex flex-col items-center">
        
        {/* Header */}
        <div className="text-center mb-16 lg:mb-24 flex flex-col items-center">
          <div className="w-20 h-20 bg-[#2e3447]/30 backdrop-blur-xl rounded-xl flex items-center justify-center mb-8 shadow-[0_8px_32px_0_rgba(2,6,23,0.3)] outline outline-1 outline-[#464555]/15">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c3c0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
              <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
              <path d="M12 6l-3.5 3.5" /><path d="M12 6l3.5 3.5" />
            </svg>
          </div>
          <h1 className="font-black text-5xl md:text-7xl lg:text-8xl tracking-[-0.04em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-[#c7c4d8] mb-6 leading-tight">
            SevaSync
          </h1>
          <p className="uppercase tracking-[0.1em] text-[#c7c4d8] text-sm md:text-base font-medium max-w-2xl mx-auto">
            Smart Emergency Resource Allocation Platform
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Victim Card */}
          <Link href="/victim-view" className="group">
            <div className="relative w-full rounded-xl bg-[#151b2d] p-8 lg:p-12 text-left transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-2 hover:shadow-[0_48px_48px_-12px_rgba(204,0,60,0.15)] outline outline-1 outline-[#464555]/15 hover:outline-[#cc003c]/30">
              <div className="absolute inset-0 bg-gradient-to-br from-[#cc003c]/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-16 h-16 rounded-lg bg-[#070d1f] flex items-center justify-center mb-8 outline outline-1 outline-[#464555]/15 group-hover:bg-[#cc003c]/10 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ffb3b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                    <path d="M7.5 7.5l-1.5-1.5l-3 3l1.5 1.5" /><path d="M18 18l1.5 1.5l-3 3l-1.5-1.5" /><path d="M16.5 7.5l1.5-1.5l3 3l-1.5 1.5" /><path d="M6 18l-1.5 1.5l3 3l1.5-1.5" /><path d="M3 12h2" /><path d="M19 12h2" /><path d="M12 3v2" /><path d="M12 19v2" />
                  </svg>
                </div>
                <div className="flex-grow">
                  <h2 className="font-black text-3xl tracking-[-0.04em] text-[#dce1fb] mb-4 group-hover:text-[#ffb3b6] transition-colors">I Need Help</h2>
                  <p className="font-medium text-[#c7c4d8] text-lg leading-relaxed mb-8">
                    Request immediate assistance or extraction. Priority routing for critical situations.
                  </p>
                </div>
                <div className="inline-flex items-center justify-center px-6 py-4 rounded-lg bg-[#cc003c] text-white uppercase tracking-[0.1em] font-medium text-sm transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] group-hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]">
                  Request Rescue
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 ml-2"><path d="M5 12h14" /><path d="M13 18l6-6" /><path d="M13 6l6 6" /></svg>
                </div>
              </div>
            </div>
          </Link>

          {/* Volunteer Card */}
          <Link href="/volunteer-view" className="group">
            <div className="relative w-full rounded-xl bg-[#151b2d] p-8 lg:p-12 text-left transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-2 hover:shadow-[0_48px_48px_-12px_rgba(79,70,229,0.15)] outline outline-1 outline-[#464555]/15 hover:outline-[#4f46e5]/30">
              <div className="absolute inset-0 bg-gradient-to-br from-[#4f46e5]/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-16 h-16 rounded-lg bg-[#070d1f] flex items-center justify-center mb-8 outline outline-1 outline-[#464555]/15 group-hover:bg-[#4f46e5]/10 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c3c0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                    <path d="M16 6.28a8 8 0 0 1 4 6.72c0 4.42-4 8-8 8s-8-3.58-8-8a8 8 0 0 1 4-6.72" /><path d="M12 2v4" /><circle cx="12" cy="13" r="3" />
                  </svg>
                </div>
                <div className="flex-grow">
                  <h2 className="font-black text-3xl tracking-[-0.04em] text-[#dce1fb] mb-4 group-hover:text-[#c3c0ff] transition-colors">I Am A Volunteer</h2>
                  <p className="font-medium text-[#c7c4d8] text-lg leading-relaxed mb-8">
                    Access deployment orders, logistical support, and real-time operational mapping.
                  </p>
                </div>
                <div className="inline-flex items-center justify-center px-6 py-4 rounded-lg bg-gradient-to-r from-[#c3c0ff] to-[#4f46e5] text-[#070d1f] uppercase tracking-[0.1em] font-medium text-sm transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)] group-hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.6)]">
                  Join the Force
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 ml-2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
                </div>
              </div>
            </div>
          </Link>

        </div>
      </div>
    </div>
  );
}
