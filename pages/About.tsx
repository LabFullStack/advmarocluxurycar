
import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';

const About: React.FC = () => {
  const { lang, t, l } = useLanguage();

  return (
    <div className="bg-white min-h-screen font-['Inter'] relative overflow-x-hidden">
      
      {/* 1. Elite Hero Section */}
      <section className="relative py-32 bg-gray-950 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=2400')" }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-gray-950/40 to-white"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div data-aos="fade-down">
            <h2 className="text-blue-500 font-black uppercase tracking-[0.5em] text-[10px] mb-6">Our DNA</h2>
            <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter mb-8 uppercase leading-[1.1]">
              REDEFINING <br />
              <span className="text-blue-600">MOROCCAN</span> MOBILITY.
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed opacity-90">
              ADV MAROC LUXURY CAR is a digital-first institution providing secure, premium mobility solutions across the Kingdom of Morocco.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Strategic Pillars */}
      <section className="max-w-7xl mx-auto px-6 -mt-16 relative z-20 mb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              title: "Digital Sovereignty", 
              desc: "100% paperless e-contracting compliant with professional privacy standards.", 
              icon: "fa-fingerprint",
              color: "bg-blue-600"
            },
            { 
              title: "Fleet Integrity", 
              desc: "A strictly curated inventory of premium vehicles, verified for mechanical perfection.", 
              icon: "fa-car-side",
              color: "bg-gray-900"
            },
            { 
              title: "Logistical Reach", 
              desc: "Strategic hubs in Agadir, Casablanca, and Marrakech ensuring real-time VIP delivery.", 
              icon: "fa-satellite",
              color: "bg-blue-600"
            }
          ].map((pillar, i) => (
            <div 
              key={i} 
              data-aos="fade-up" 
              data-aos-delay={i * 100}
              className={`p-10 rounded-[32px] ${pillar.color} text-white shadow-2xl group hover:-translate-y-1 transition-all duration-500`}
            >
              <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center mb-8 border border-white/20">
                <i className={`fas ${pillar.icon} text-xl`}></i>
              </div>
              <h3 className="text-xl font-black mb-4 tracking-tight uppercase">{pillar.title}</h3>
              <p className="text-blue-50/70 text-sm font-medium leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The Story Section */}
      <section className="max-w-7xl mx-auto px-6 mb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div data-aos="fade-right">
            <span className="text-blue-600 font-black uppercase tracking-[0.4em] text-[10px] mb-4 block">Our Origin</span>
            <h2 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tighter mb-10 leading-none">
              BEYOND THE <br /> TRADITIONAL <br /> <span className="text-blue-600">RENTAL.</span>
            </h2>
            <div className="space-y-6 text-gray-500 font-medium text-lg leading-relaxed">
              <p>
                Founded in the heart of **Agadir**, ADV MAROC LUXURY CAR emerged to solve a critical friction point: the lack of digital transparency and fleet consistency.
              </p>
              <p>
                Today, ADV MAROC LUXURY CAR manages a high-yield fleet across the Kingdom, utilizing AI-driven document verification to move guests from airport terminal to driver’s seat in under 5 minutes.
              </p>
            </div>
          </div>
          <div className="relative" data-aos="fade-left">
            <div className="p-4 bg-white rounded-[48px] border border-gray-100 shadow-3xl">
              <img 
                src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1200" 
                alt="Premium Car Rental Hub Morocco" 
                className="w-full h-auto rounded-[32px] shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Call To Action */}
      <section className="max-w-7xl mx-auto px-6 mb-32 text-center" data-aos="zoom-in">
        <div className="p-16 bg-gray-50 rounded-[48px] border border-gray-100">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter mb-8 uppercase">
            Ready to <span className="text-blue-600">Command</span> the Road?
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-lg mb-12 font-medium">
            Join the ADV MAROC LUXURY CAR ecosystem today and experience the future of premium mobility.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link to={l('/cars')} className="px-10 py-4 bg-blue-600 text-white rounded-xl font-black text-[12px] uppercase tracking-widest hover:bg-blue-700 transition shadow-xl shadow-blue-500/10">
              Browse Fleet
            </Link>
            <Link to={l('/contact')} className="px-10 py-4 bg-gray-900 text-white rounded-xl font-black text-[12px] uppercase tracking-widest hover:bg-gray-800 transition">
              Contact Concierge
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
