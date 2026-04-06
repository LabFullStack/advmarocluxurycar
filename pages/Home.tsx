
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import HeroBanner from '../components/HeroBanner';
import CarCard from '../components/CarCard';
import CarCardSkeleton from '../components/CarCardSkeleton';
import { supabase } from '../lib/supabase';
import { Car, User } from '../types';
import { useLanguage, WHATSAPP_NUMBER, BRAND_NAME } from '../App';

interface HomeProps {
  user: User | null;
}

const Home: React.FC<HomeProps> = ({ user }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [minPrice, setMinPrice] = useState<number>(400);
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const { t, l } = useLanguage();
  const navigate = useNavigate();

  const WHATSAPP_MESSAGE = encodeURIComponent(`Hello ${BRAND_NAME} Team, I am interested in securing a premium vehicle from your Agadir fleet. Could you please assist me with availability and a personalized quote? Thank you.`);
  const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

  const fetchCars = async () => {
    setLoading(true);
    const { data } = await supabase.from('cars').select();
    setTimeout(() => {
      if (data) setCars(data);
      setLoading(false);
    }, 800);
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const availableBrands = useMemo(() => {
    const brands = Array.from(new Set(cars.map(c => c.marque)));
    return brands.sort();
  }, [cars]);

  useEffect(() => {
    if (!loading && cars.length > 0) {
      setIsSyncing(true);
      const timer = setTimeout(() => setIsSyncing(false), 500);
      return () => clearTimeout(timer);
    }
  }, [minPrice, maxPrice, selectedBrands]);

  useEffect(() => {
    setVisibleCount(6);
  }, [minPrice, maxPrice, selectedBrands]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const allFilteredCars = useMemo(() => {
    return cars.filter(car => {
      const matchesPrice = car.daily_price >= minPrice && car.daily_price <= maxPrice;
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(car.marque);
      return matchesPrice && matchesBrand;
    });
  }, [cars, minPrice, maxPrice, selectedBrands]);

  const displayedCars = useMemo(() => {
    return allFilteredCars.slice(0, visibleCount);
  }, [allFilteredCars, visibleCount]);

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), maxPrice - 50);
    setMinPrice(value);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(e.target.value), minPrice + 50);
    setMaxPrice(value);
  };

  const loadMore = () => {
    setVisibleCount(prev => prev + 6);
  };

  return (
    <div className="space-y-24 pb-32 relative">
      <HeroBanner />

      {/* STRATEGIC AGADIR SEO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div data-aos="fade-right">
            <h2 className="text-blue-600 font-black uppercase tracking-[0.4em] text-[11px] mb-6 block">
              Global Standards
            </h2>
            <h3 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter mb-10 leading-[1.1] uppercase">
              RELIABLE CAR SERVICE <br /> IN <span className="text-blue-600">AGADIR.</span>
            </h3>
            <p className="text-gray-500 text-lg font-medium leading-relaxed mb-10">
              At {BRAND_NAME}, we've redefined car rental in Agadir. Our platform combines high-yield logistics with the agility of a premium digital concierge. Every asset undergoes rigorous maintenance.
            </p>
            
            <ul className="space-y-8">
              {[
                { title: "Precision Fleet", desc: "Access 2025 Kia and Dacia models with absolute integrity.", icon: "fa-car-side", color: "text-blue-600" },
                { title: "Digital Registry", desc: "100% paperless e-contracting secured by professional standards.", icon: "fa-fingerprint", color: "text-emerald-500" },
                { title: "Airport Logistics", desc: "Direct delivery at Al-Massira terminal in minutes.", icon: "fa-plane-departure", color: "text-amber-500" }
              ].map((item, i) => (
                <li key={i} className="flex gap-6 group">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xl border border-gray-100 flex items-center justify-center flex-shrink-0 group-hover:bg-gray-900 transition-all duration-300">
                    <i className={`fas ${item.icon} ${item.color}`}></i>
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-lg uppercase tracking-tight mb-1">{item.title}</h4>
                    <p className="text-gray-500 text-sm font-medium">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="relative" data-aos="fade-left">
            <div className="p-4 bg-white rounded-[48px] border border-gray-100 shadow-3xl overflow-hidden group">
              <img 
                src="https://wrknyszqnwnnqzcarodo.supabase.co/storage/v1/object/public/drivama/sections/Reliable%20car%20service%20in%20Agadir.575z.png" 
                alt="Agadir Professional Service" 
                className="w-full h-auto rounded-[40px] object-cover aspect-[4/5] transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHATSAPP INSTANT BOOKING SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-emerald-600 rounded-[48px] p-10 md:p-16 relative overflow-hidden group shadow-2xl shadow-emerald-500/20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-[100px] pointer-events-none transition-transform duration-700 group-hover:scale-110"></div>
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="text-center lg:text-left">
               <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 mb-6">
                  <i className="fab fa-whatsapp text-white text-xs"></i>
                  <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Instant Reservation</span>
               </div>
               <h2 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-6 uppercase leading-none">
                 BOOK VIA <span className="opacity-70">WHATSAPP</span>
               </h2>
               <p className="text-emerald-50 text-lg font-medium max-w-xl opacity-90 leading-relaxed">
                 Skip the registry and talk directly to our Agadir concierge team. Instant availability checks and personalized fleet recommendations.
               </p>
            </div>
            <a 
              href={WHATSAPP_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-12 py-6 bg-white text-emerald-600 rounded-3xl font-black text-xs uppercase tracking-[0.3em] hover:bg-gray-900 hover:text-white transition-all shadow-xl active:scale-95 flex items-center gap-4 group/btn"
            >
              Start Chat Now
              <i className="fas fa-paper-plane transition-transform group-hover/btn:translate-x-1"></i>
            </a>
          </div>
        </div>
      </section>

      {/* VIP CONCIERGE CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-900 rounded-[48px] overflow-hidden relative group">
           <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542362567-b055002b91f4?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-20 transition-transform duration-1000 group-hover:scale-105"></div>
           <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent"></div>
           
           <div className="relative z-10 p-12 md:p-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                 <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 mb-8">
                    <i className="fas fa-crown text-amber-500 text-xs"></i>
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Concierge Excellence</span>
                 </div>
                 <h2 className="text-4xl md:text-6xl font-black text-white leading-[1.1] tracking-tighter mb-8 uppercase">
                    VIP CHAUFFEUR <br /> & <span className="text-amber-500">PRIVATE TRANSFERS</span>
                 </h2>
                 <p className="text-gray-400 text-lg md:text-xl font-medium leading-relaxed mb-10 max-w-lg">
                    Not looking to drive? Sit back and experience Morocco in absolute comfort. Our elite chauffeur node provides point-to-point airport transfers and full-day bespoke itineraries.
                 </p>
                 <Link 
                   to={l('/vip')}
                   className="inline-flex items-center gap-4 px-10 py-5 bg-amber-500 text-gray-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all shadow-2xl active:scale-95"
                 >
                   Request VIP Service <i className="fas fa-paper-plane"></i>
                 </Link>
              </div>
              
              <div className="hidden lg:grid grid-cols-2 gap-4">
                 <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
                    <i className="fas fa-plane-arrival text-amber-500 text-2xl mb-4"></i>
                    <h4 className="text-white font-black text-sm uppercase mb-2">Airport Node</h4>
                    <p className="text-gray-500 text-xs font-medium">Terminal pickup & luggage assistance.</p>
                 </div>
                 <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 mt-8">
                    <i className="fas fa-shield-halved text-amber-500 text-2xl mb-4"></i>
                    <h4 className="text-white font-black text-sm uppercase mb-2">Elite Safety</h4>
                    <p className="text-gray-500 text-xs font-medium">Professional multilingual drivers.</p>
                 </div>
                 <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
                    <i className="fas fa-clock text-amber-500 text-2xl mb-4"></i>
                    <h4 className="text-white font-black text-sm uppercase mb-2">24/7 Priority</h4>
                    <p className="text-gray-500 text-xs font-medium">Always available for urgent bookings.</p>
                 </div>
                 <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 mt-8">
                    <i className="fas fa-star text-amber-500 text-2xl mb-4"></i>
                    <h4 className="text-white font-black text-sm uppercase mb-2">Full Itinerary</h4>
                    <p className="text-gray-500 text-xs font-medium">Custom multi-city travel solutions.</p>
                 </div>
              </div>
           </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-950 rounded-[48px] p-12 md:p-24 relative overflow-hidden text-center">
          <div className="relative z-10">
            <h2 className="text-amber-500 font-black uppercase tracking-[0.4em] text-[11px] mb-8">Professional Protocol</h2>
            <h3 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-16 uppercase">
              The <span className="text-blue-500">{BRAND_NAME}</span> Ecosystem
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              {[
                { step: "01", title: "Selection", desc: "Browse our real-time digital inventory.", icon: "fa-mouse-pointer" },
                { step: "02", title: "Verification", desc: "Secure identity verification via our vault.", icon: "fa-id-card" },
                { step: "03", title: "E-Signing", desc: "Finalize your agreement legally.", icon: "fa-file-contract" },
                { step: "04", title: "Handover", desc: "Collect your asset at the airport.", icon: "fa-car-side" }
              ].map((step, i) => (
                <div key={i} className="group" data-aos="fade-up" data-aos-delay={i * 100}>
                  <div className="w-16 h-16 rounded-2xl mx-auto mb-8 flex items-center justify-center text-xl bg-white/5 text-white border border-white/10 group-hover:bg-blue-600 transition-all duration-500">
                    <i className={`fas ${step.icon}`}></i>
                  </div>
                  <h4 className="text-white font-black text-lg mb-3 tracking-tight uppercase">{step.title}</h4>
                  <p className="text-gray-400 text-xs font-medium leading-relaxed px-4 opacity-70">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col mb-16" data-aos="fade-right">
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-[0.3em] mb-6 border border-blue-100 w-fit">Registry</span>
            <h3 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter uppercase">THE CORE COLLECTION</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <aside className="lg:col-span-1 space-y-8">
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm sticky top-24">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                   <i className="fas fa-sliders text-blue-600"></i> Filter Registry
                </p>
                <div className="mb-8">
                   <div className="flex items-baseline gap-1.5 mb-6 text-gray-900 font-black">
                      <span className="text-2xl">{minPrice} - {maxPrice}</span>
                      <span className="text-[10px] uppercase text-blue-600">MAD</span>
                   </div>
                   <div className="relative h-1 w-full bg-gray-100 rounded-full">
                      <div className="absolute h-full bg-blue-600 rounded-full" style={{ left: `${((minPrice - 400) / 2600) * 100}%`, right: `${100 - ((maxPrice - 400) / 2600) * 100}%` }} />
                      <input type="range" min="400" max="3000" step="10" value={minPrice} onChange={handleMinChange} className="absolute w-full -top-2.5 appearance-none bg-transparent cursor-pointer pointer-events-auto" />
                      <input type="range" min="400" max="3000" step="10" value={maxPrice} onChange={handleMaxChange} className="absolute w-full -top-2.5 appearance-none bg-transparent cursor-pointer pointer-events-auto" />
                   </div>
                </div>
                <div className="flex flex-col gap-2">
                   {availableBrands.map(brand => (
                    <button key={brand} onClick={() => toggleBrand(brand)} className={`w-full text-left px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedBrands.includes(brand) ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}>{brand}</button>
                   ))}
                </div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {(loading || isSyncing) ? (
                Array.from({ length: 6 }).map((_, idx) => <CarCardSkeleton key={idx} />)
              ) : displayedCars.length > 0 ? (
                displayedCars.map((car, idx) => (
                  <div key={car.id} data-aos="fade-up" data-aos-delay={idx * 50}>
                    <CarCard car={car} user={user} hideBadges={true} />
                  </div>
                ))
              ) : (
                <div className="col-span-full py-32 text-center bg-white rounded-[32px] border border-dashed border-gray-200">
                   <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">No assets match parameters</p>
                </div>
              )}
            </div>

            {allFilteredCars.length > visibleCount && (
              <div className="mt-16 flex justify-center" data-aos="fade-up">
                <button 
                  onClick={loadMore}
                  className="px-12 py-5 bg-white border-2 border-gray-900 text-gray-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-gray-900 hover:text-white transition-all shadow-xl active:scale-95 flex items-center gap-4"
                >
                  Load Remaining Collection
                  <i className="fas fa-chevron-down animate-bounce text-[8px]"></i>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FLOATING WHATSAPP BUTTON */}
      <div className="fixed bottom-8 right-8 z-[100] group animate-fade-in-up">
         <div className="absolute -top-12 right-0 bg-white px-4 py-2 rounded-xl shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Chat with Concierge</p>
         </div>
         <a 
           href={WHATSAPP_URL} 
           target="_blank" 
           rel="noopener noreferrer"
           className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-gray-900 transition-all duration-500 active:scale-90 relative"
         >
            <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20 group-hover:hidden"></div>
            <i className="fab fa-whatsapp text-3xl relative z-10"></i>
         </a>
      </div>
    </div>
  );
};

export default Home;
