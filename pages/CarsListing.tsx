import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { Car, User } from '../types';
import CarCard from '../components/CarCard';
import CarCardSkeleton from '../components/CarCardSkeleton';
import { useLanguage } from '../App';

interface CarsListingProps {
  user: User | null;
}

const CarsListing: React.FC<CarsListingProps> = ({ user }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [minPrice, setMinPrice] = useState<number>(400);
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedFuels, setSelectedFuels] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const { t } = useLanguage();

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

  const availableFuels = useMemo(() => {
    const fuels = Array.from(new Set(cars.map(c => c.fuel_type)));
    return fuels.sort();
  }, [cars]);

  useEffect(() => {
    if (!loading && cars.length > 0) {
      setIsSyncing(true);
      const timer = setTimeout(() => setIsSyncing(false), 500);
      return () => clearTimeout(timer);
    }
  }, [minPrice, maxPrice, selectedBrands, selectedFuels]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const toggleFuel = (fuel: string) => {
    setSelectedFuels(prev => 
      prev.includes(fuel) ? prev.filter(f => f !== fuel) : [...prev, fuel]
    );
  };

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), maxPrice - 50);
    setMinPrice(value);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(e.target.value), minPrice + 50);
    setMaxPrice(value);
  };

  const filteredCars = useMemo(() => {
    return cars.filter(c => {
      const matchesPrice = c.daily_price >= minPrice && c.daily_price <= maxPrice;
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(c.marque);
      const matchesFuel = selectedFuels.length === 0 || selectedFuels.includes(c.fuel_type);
      return matchesPrice && matchesBrand && matchesFuel;
    });
  }, [cars, minPrice, maxPrice, selectedBrands, selectedFuels]);

  const getFuelIcon = (fuel: string) => {
    switch(fuel.toLowerCase()) {
      case 'electric': return 'fa-bolt-lightning';
      case 'hybrid': return 'fa-leaf';
      case 'diesel': return 'fa-gas-pump';
      default: return 'fa-fire-flame-simple';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-screen bg-white">
      <div className="mb-16" data-aos="fade-right">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tighter uppercase leading-tight">EXPLORE THE<br /><span className="text-blue-600">DIGITAL FLEET</span></h1>
          <p className="text-gray-500 max-w-xl font-medium text-lg">Real-time inventory synchronization from the ADV MAROC LUXURY CAR core logistics engine.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
        
        {/* VERTICAL SIDEBAR FILTERS */}
        <aside className="lg:col-span-1 space-y-8 sticky top-24" data-aos="fade-up">
            
            {/* Price Filter Vertical Card */}
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm group">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                   <i className="fas fa-chart-line text-blue-600"></i> Pricing
                </p>
                
                <div className="mb-8">
                   <div className="flex items-baseline gap-1.5 mb-6 text-gray-900 font-black">
                      <span className="text-3xl tracking-tighter">{minPrice} - {maxPrice}</span>
                      <span className="text-[10px] uppercase text-blue-600">MAD</span>
                   </div>

                   <div className="relative h-1 w-full bg-gray-100 rounded-full">
                      <div 
                        className="absolute h-full bg-blue-600 rounded-full"
                        style={{ 
                          left: `${((minPrice - 400) / 2600) * 100}%`, 
                          right: `${100 - ((maxPrice - 400) / 2600) * 100}%` 
                        }}
                      />
                      <input 
                        type="range" min="400" max="3000" step="10"
                        value={minPrice}
                        onChange={handleMinChange}
                        className="absolute w-full -top-2.5 appearance-none bg-transparent cursor-pointer"
                      />
                      <input 
                        type="range" min="400" max="3000" step="10"
                        value={maxPrice}
                        onChange={handleMaxChange}
                        className="absolute w-full -top-2.5 appearance-none bg-transparent cursor-pointer"
                      />
                   </div>
                </div>
            </div>

            {/* Marque Filter Vertical Card */}
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                   <i className="fas fa-tag text-blue-600"></i> Heritage
                </p>
                <div className="flex flex-col gap-2">
                   {availableBrands.map(brand => (
                    <button 
                      key={brand}
                      onClick={() => toggleBrand(brand)}
                      className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-left transition-all ${selectedBrands.includes(brand) ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                    >
                      {brand}
                    </button>
                   ))}
                </div>
            </div>
        </aside>

        {/* RESULTS GRID CONTENT */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8 min-h-[500px]">
              {(loading || isSyncing) ? (
                Array.from({ length: 9 }).map((_, idx) => (
                  <div key={`skeleton-${idx}`}>
                    <CarCardSkeleton />
                  </div>
                ))
              ) : filteredCars.length > 0 ? (
                filteredCars.map((car, idx) => (
                  <div key={car.id} className="h-full flex flex-col" data-aos="fade-up" data-aos-delay={idx * 50}>
                    <CarCard car={car} user={user} hideBadges={true} />
                  </div>
                ))
              ) : (
                <div className="col-span-full py-32 text-center bg-white rounded-[40px] border border-dashed border-gray-200">
                   <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">No assets match parameters.</p>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarsListing;