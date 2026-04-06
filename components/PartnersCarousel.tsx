
import React from 'react';

const PARTNERS = [
  { name: 'Porsche', icon: 'fa-porsche', text: 'PORSCHE' },
  { name: 'Mercedes-Benz', icon: 'fa-car-side', text: 'MERCEDES-BENZ' },
  { name: 'Range Rover', icon: 'fa-truck-pickup', text: 'RANGE ROVER' },
  { name: 'Royal Air Maroc', icon: 'fa-plane-departure', text: 'ROYAL AIR MAROC' },
  { name: 'BMW', icon: 'fa-car', text: 'BMW' },
  { name: 'CMI', icon: 'fa-credit-card', text: 'CMI MOROCCO' },
  { name: 'Four Seasons', icon: 'fa-hotel', text: 'FOUR SEASONS' },
  { name: 'Hyatt', icon: 'fa-building', text: 'HYATT REGENCY' },
];

const PartnersCarousel: React.FC = () => {
  return (
    <section className="py-20 bg-white overflow-hidden border-y border-gray-50">
      <div className="max-w-7xl mx-auto px-4 mb-10 text-center">
        <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-2">Strategic Alliances</p>
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Trusted by Global Leaders</h2>
      </div>

      <div className="relative flex overflow-hidden group">
        {/* Gradient Masks for Fading Edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

        {/* Scrolling Track */}
        <div className="flex animate-scroll-track whitespace-nowrap group-hover:[animation-play-state:paused]">
          {/* Double the array for seamless loop */}
          {[...PARTNERS, ...PARTNERS].map((partner, idx) => (
            <div 
              key={idx} 
              className="flex items-center gap-4 px-12 transition-all duration-500 opacity-30 grayscale hover:opacity-100 hover:grayscale-0 cursor-default"
            >
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-blue-600 border border-gray-100 shadow-sm">
                <i className={`fas ${partner.icon} text-lg`}></i>
              </div>
              <span className="text-sm font-black text-gray-900 tracking-widest">{partner.text}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scroll-track {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-track {
          animation: scroll-track 40s linear infinite;
        }
      `}</style>
    </section>
  );
};

export default PartnersCarousel;
