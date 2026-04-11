
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../App';

const HeroBanner: React.FC = () => {
  const { lang, t, l } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="relative min-h-[85vh] w-full bg-[#030712] overflow-hidden flex items-center">
      {/* 1. Cinematic Background Layer */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-ken-burns opacity-60"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=2400')`,
          }}
        ></div>
        
        {/* Atmospheric Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#030712] via-[#030712]/80 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Content Column */}
          <div className="lg:col-span-8" data-aos="fade-right" data-aos-duration="1200">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-md mb-8">
              <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Verified Mobility Node</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] tracking-tighter mb-8 uppercase">
              Car Rental in <span className="text-blue-500">Agadir</span> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-blue-500">Made Easy</span> with <br />
              ADV MAROC LUXURY CAR.
            </h1>
            
            <p className="text-lg md:text-xl text-gray-300 max-w-2xl font-medium opacity-90 leading-relaxed mb-12 border-l-2 border-blue-500/30 pl-6">
              ADV MAROC LUXURY CAR is your local car rental agency in Agadir, offering well-maintained vehicles, flexible pickup, and honest prices you can trust.
            </p>
            
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 md:gap-5">
              <button 
                onClick={() => navigate(l('/cars'))}
                className="px-8 py-5 bg-blue-600 text-white rounded-xl font-black text-[13px] uppercase tracking-widest hover:bg-white hover:text-blue-600 transition-all shadow-2xl shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-4"
              >
                Explore Fleet
                <i className="fas fa-car-side text-xs"></i>
              </button>

              <button 
                onClick={() => navigate(l('/vip'))}
                className="px-8 py-5 bg-amber-500 text-gray-950 rounded-xl font-black text-[13px] uppercase tracking-widest hover:bg-gray-950 hover:text-amber-500 transition-all shadow-2xl shadow-amber-500/20 active:scale-95 flex items-center justify-center gap-4"
              >
                VIP Transfer
                <i className="fas fa-crown text-xs text-blue-500"></i>
              </button>

              <button 
                onClick={() => navigate(l('/about'))}
                className="px-8 py-5 bg-transparent text-white border-2 border-white/20 rounded-xl font-black text-[13px] uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
