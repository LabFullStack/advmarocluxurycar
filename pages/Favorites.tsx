import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Car, User } from '../types';
import CarCard from '../components/CarCard';
import { useFavorites } from '../hooks/useFavorites';
import { useLanguage } from '../App';

interface FavoritesProps {
  user: User | null;
}

const Favorites: React.FC<FavoritesProps> = ({ user }) => {
  const [favoriteCars, setFavoriteCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const { favoriteIds } = useFavorites();
  const { lang, t, l } = useLanguage();

  useEffect(() => {
    const fetchFavoriteCars = async () => {
      if (favoriteIds.length === 0) {
        setFavoriteCars([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('cars')
          .select('*')
          .in('id', favoriteIds);

        if (error) throw error;
        setFavoriteCars(data || []);
      } catch (err) {
        console.error('Error fetching favorite cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavoriteCars();
  }, [favoriteIds]);

  return (
    <div className="bg-[#F9FAFB] min-h-screen pb-32 pt-[120px] md:pt-[160px]">
      {/* Header Section */}
      <section className="bg-gray-950 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/5 mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div data-aos="fade-right">
             <span className="text-blue-500 font-black uppercase tracking-[0.5em] text-[10px] mb-4 block">Personal Curation</span>
             <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-4 uppercase leading-none">
               {t('favoritesTitle')}
             </h1>
             <p className="text-gray-400 font-medium text-lg max-w-xl">
               Manage your hand-picked selection of premium Moroccan mobility assets.
             </p>
          </div>
        </div>
      </section>

      {/* Grid Section */}
      <section className="max-w-7xl mx-auto px-6 -mt-12 relative z-20">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 border-t-2 border-blue-600 rounded-full animate-spin"></div>
            <p className="mt-6 text-gray-400 font-black uppercase text-[10px] tracking-widest">Synchronizing Vault...</p>
          </div>
        ) : favoriteCars.length === 0 ? (
          <div className="bg-white rounded-[48px] p-20 text-center border border-gray-100 shadow-xl" data-aos="zoom-in">
             <div className="w-24 h-24 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto mb-10 border border-gray-100 shadow-inner">
                <i className="far fa-heart text-3xl text-gray-200"></i>
             </div>
             <h2 className="text-3xl font-black text-gray-900 tracking-tighter mb-4">{t('noFavorites')}</h2>
             <p className="text-gray-400 font-medium mb-12 max-w-sm mx-auto leading-relaxed">
               Start building your dream fleet by clicking the heart icon on any vehicle from our premium collection.
             </p>
             <Link 
               to={l('/cars')} 
               className="inline-flex items-center gap-4 px-12 py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition shadow-2xl shadow-blue-500/20 active:scale-95"
             >
               Explore Fleet <i className="fas fa-arrow-right"></i>
             </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {favoriteCars.map((car, idx) => (
              <div key={car.id} data-aos="fade-up" data-aos-delay={idx * 50} className="flex flex-col">
                <CarCard car={car} user={user} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Favorites;