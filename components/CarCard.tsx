
import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { Car, User } from '../types';
import { useCurrency, useLanguage } from '../App';
import { useFavorites } from '../hooks/useFavorites';

interface CarCardProps {
  car: Car;
  user?: User | null;
  hideBadges?: boolean;
}

const CarCard: React.FC<CarCardProps> = ({ car, user, hideBadges }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const { formatPrice } = useCurrency();
  const { lang, t, l } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();

  const allImages = useMemo(() => {
    return [car.image_url, ...(car.image_urls || [])].filter(Boolean);
  }, [car.image_url, car.image_urls]);

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev + 1) % allImages.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const handleViewDetails = () => {
    const languagePrefix = lang.toLowerCase();
    navigate(`/${languagePrefix}/cars/${car.modele}/${car.marque}`);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      navigate(l('/login'), { 
        state: { 
          from: location.pathname, 
          intent: 'FAVORITE',
          carName: `${car.marque} ${car.modele}`
        } 
      });
      return;
    }
    
    toggleFavorite(car.id);
  };

  // PROFESSIONAL STATUS STYLING
  const getStatusStyles = (status: string) => {
    switch(status) {
      case 'AVAILABLE': 
        return 'bg-white/90 text-emerald-700 border-emerald-100 shadow-emerald-500/10';
      case 'RESERVED': 
        return 'bg-white/90 text-blue-700 border-blue-100 shadow-blue-500/10';
      case 'RENTED': 
        return 'bg-white/90 text-gray-500 border-gray-100';
      case 'MAINTENANCE': 
        return 'bg-white/90 text-rose-700 border-rose-100 shadow-rose-500/10';
      default: 
        return 'bg-white/90 text-gray-500 border-gray-100';
    }
  };

  const priceObj = formatPrice(car.daily_price);
  const favorited = isFavorite(car.id);

  const ModalPortal = () => {
    if (!isInfoOpen) return null;

    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-10 font-['Inter']">
        <div 
          className="absolute inset-0 bg-gray-950/60 backdrop-blur-2xl animate-fade-in"
          onClick={() => setIsInfoOpen(false)}
        ></div>

        <div className="relative bg-white w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-[48px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] border border-white/20 animate-fade-in-up flex flex-col">
          
          <div className="px-10 py-8 border-b border-gray-100 flex justify-between items-center bg-white/95 backdrop-blur-md sticky top-0 z-20">
             <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-500/20">
                  <i className="fas fa-file-invoice text-xl"></i>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em]">{car.marque}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em]">{car.modele}</span>
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">{t('infoModalTitle')}</h2>
                </div>
             </div>
             <button 
               onClick={() => setIsInfoOpen(false)}
               className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all border border-gray-100 group"
             >
               <i className="fas fa-times text-lg group-hover:rotate-90 transition-transform"></i>
             </button>
          </div>

          <div className="flex-grow overflow-y-auto no-scrollbar p-10 space-y-12">
             <section>
               <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-xl bg-gray-950 text-white flex items-center justify-center text-xs">01</div>
                  <h4 className="font-black text-gray-900 text-sm uppercase tracking-[0.2em]">{t('infoDriverReq')}</h4>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { icon: 'fa-id-card', label: t('infoId'), sub: 'Valid Passport / CNIE', color: 'text-blue-500' },
                    { icon: 'fa-id-badge', label: t('infoLicense'), sub: 'Held min. 2 years', color: 'text-amber-500' },
                    { icon: 'fa-credit-card', label: t('infoCreditCard'), sub: 'Physical Card Required', color: 'text-emerald-500' }
                  ].map((item, i) => (
                    <div key={i} className="p-8 rounded-[32px] bg-gray-50 border border-gray-100 flex flex-col items-center text-center group hover:bg-white hover:shadow-2xl hover:shadow-gray-200/50 transition-all duration-500">
                       <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                          <i className={`fas ${item.icon} ${item.color} text-lg`}></i>
                       </div>
                       <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest mb-1">{item.label}</p>
                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.sub}</p>
                    </div>
                  ))}
               </div>
             </section>

             <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-gray-950 rounded-[40px] p-10 text-white relative overflow-hidden shadow-3xl shadow-gray-400/20">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                   <div className="relative z-10">
                      <div className="flex justify-between items-start mb-10">
                         <div>
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2">{t('infoDepositTitle')}</p>
                            <h3 className="text-4xl font-black tracking-tighter">{t('infoDepositValue')}</h3>
                         </div>
                         <div className="flex gap-4 text-2xl opacity-40">
                            <i className="fab fa-cc-visa"></i>
                            <i className="fab fa-cc-mastercard"></i>
                         </div>
                      </div>
                      <p className="text-xs font-medium text-gray-400 leading-relaxed mb-8">
                         {t('infoDepositDesc')}
                      </p>
                      <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                         <i className="fas fa-ban text-rose-500"></i>
                         <p className="text-[9px] font-black uppercase tracking-widest text-rose-400">Debit Cards & Cash Strictly Prohibited</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <div className="p-8 rounded-[40px] border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-xl transition-all">
                      <div className="flex items-center gap-4 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-500"><i className="fas fa-shield-heart"></i></div>
                         <h4 className="font-black text-gray-900 text-xs uppercase tracking-[0.2em]">{t('infoFranchiseTitle')}</h4>
                      </div>
                      <p className="text-[10px] font-medium text-gray-500 leading-relaxed">
                         {t('infoFranchiseDesc')}
                      </p>
                   </div>
                   <div className="p-8 rounded-[40px] border border-emerald-100 bg-emerald-50/20 hover:bg-white hover:shadow-xl transition-all">
                      <div className="flex items-center gap-4 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-500"><i className="fas fa-infinity"></i></div>
                         <h4 className="font-black text-emerald-700 text-xs uppercase tracking-[0.2em]">{t('infoMileageTitle')}</h4>
                      </div>
                      <p className="text-[10px] font-medium text-emerald-600/70 leading-relaxed">
                         {t('infoMileageDesc')}
                      </p>
                   </div>
                </div>
             </section>
          </div>

          <div className="px-10 py-8 bg-gray-50 border-t border-gray-100 flex gap-4">
             <button 
               onClick={() => setIsInfoOpen(false)}
               className="flex-grow py-5 bg-gray-900 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.4em] hover:bg-blue-600 transition-all shadow-2xl active:scale-95"
             >
               {t('close')}
             </button>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className="group bg-white rounded-[40px] overflow-hidden border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-700 flex flex-col h-full min-h-[520px] w-full relative">
      
      {/* 1. IMAGE STAGE with Professional Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 shrink-0">
        
        {/* REFINED STATUS BADGE (Pulsing Modern Style) */}
        {!hideBadges && (
          <div className={`absolute top-4 left-4 z-10 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-xl transition-all duration-500 group-hover:scale-105 border backdrop-blur-md flex items-center gap-2 ${getStatusStyles(car.status)}`}>
            {car.status === 'AVAILABLE' && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>}
            {car.status}
          </div>
        )}

        {/* Favorite Trigger */}
        <button 
          onClick={handleToggleFavorite}
          className={`absolute top-4 right-4 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 backdrop-blur-md border ${
            favorited 
            ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/20 scale-110' 
            : 'bg-white/90 text-gray-400 border-white hover:text-rose-500 hover:scale-110'
          }`}
        >
          <i className={`fa-heart ${favorited ? 'fas animate-[pulse_1s_infinite]' : 'far'} text-sm`}></i>
        </button>

        {/* REFINED ELITE BADGE (Midnight Gold Style) */}
        {!hideBadges && (
          <div className="absolute bottom-4 left-4 z-10">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-900/90 text-white text-[8px] font-black uppercase tracking-[0.2em] rounded-xl shadow-2xl backdrop-blur-xl border border-amber-500/30 animate-fade-in-right">
                <i className="fas fa-crown text-amber-500 text-[10px]"></i>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-500">DRIVAMA ELITE</span>
             </div>
          </div>
        )}

        {/* Carousel Controls */}
        {allImages.length > 1 && (
          <div className="absolute inset-0 z-10 flex items-center justify-between px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
              onClick={handlePrevImage}
              className="w-10 h-10 rounded-full bg-gray-950 text-white flex items-center justify-center hover:bg-blue-600 transition-all shadow-2xl active:scale-90"
            >
              <i className="fas fa-chevron-left text-xs"></i>
            </button>
            <button 
              onClick={handleNextImage}
              className="w-10 h-10 rounded-full bg-gray-950 text-white flex items-center justify-center hover:bg-blue-600 transition-all shadow-2xl active:scale-90"
            >
              <i className="fas fa-chevron-right text-xs"></i>
            </button>
          </div>
        )}

        {allImages.length > 1 && (
          <div className="absolute bottom-4 right-4 z-10 flex gap-1.5">
            {allImages.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 rounded-full transition-all duration-500 ${idx === currentImgIndex ? 'w-5 bg-white' : 'w-1 bg-white/40'}`}
              />
            ))}
          </div>
        )}

        {!imageLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 animate-pulse">
            <i className="fas fa-car-side text-gray-200 text-4xl mb-2"></i>
          </div>
        )}
        
        <img 
          src={allImages[currentImgIndex] || 'https://via.placeholder.com/800x600?text=Premium+Fleet'} 
          alt={`${car.marque} ${car.modele}`}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="absolute inset-0 bg-blue-950/0 group-hover:bg-blue-950/10 transition-colors duration-700" />
      </div>
      
      {/* 2. CONTENT AREA */}
      <div className="p-7 flex-1 flex flex-col">
        
        <div className="flex justify-between items-start mb-1">
           <p className="text-blue-600 text-[10px] font-black uppercase tracking-[0.3em]">{car.marque}</p>
        </div>

        <h3 className="text-2xl font-black text-gray-900 leading-tight tracking-tighter mb-4 group-hover:text-blue-600 transition-colors">
          {car.modele}
        </h3>

        <div className="flex items-center gap-2 mb-6">
           <i className="fas fa-location-dot text-emerald-500 text-xs"></i>
           <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Agadir Terminal • Free Delivery</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="flex flex-col items-center p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
            <i className="fas fa-gas-pump text-gray-400 text-xs mb-2"></i>
            <span className="text-[9px] font-black text-gray-700 uppercase">{car.fuel_type === 'Electric' ? 'EV' : 'Fuel'}</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
            <i className="fas fa-microchip text-gray-400 text-xs mb-2"></i>
            <span className="text-[9px] font-black text-gray-700 uppercase">{car.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
            <i className="fas fa-users text-gray-400 text-xs mb-2"></i>
            <span className="text-[9px] font-black text-gray-700 uppercase">{car.seats} Seat</span>
          </div>
        </div>

        <button 
          onClick={() => setIsInfoOpen(true)}
          className="flex items-center gap-2 text-[10px] font-black text-gray-400 hover:text-blue-600 uppercase tracking-widest mb-6 transition-colors group/info"
        >
          <i className="fas fa-shield-check text-emerald-500"></i>
          <span className="border-b border-dotted border-gray-300 group-hover/info:border-blue-600">Rental Policies</span>
        </button>
        
        <div className="mt-auto pt-6 border-t border-gray-100 flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total price per day</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 tracking-tighter">{priceObj.value}</span>
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">{priceObj.symbol}</span>
              </div>
            </div>
            
            <div className="text-right">
               <div className="flex items-center gap-2 text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">
                  <i className="fas fa-bolt-lightning text-[10px]"></i>
                  Instant
               </div>
            </div>
          </div>
          
          <button 
            onClick={handleViewDetails}
            disabled={car.status === 'MAINTENANCE'}
            className={`w-full py-5 rounded-[22px] transition-all duration-500 font-black text-[12px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-2xl active:scale-95 ${
              car.status !== 'MAINTENANCE' 
              ? 'bg-gray-900 text-white hover:bg-blue-600 shadow-gray-900/20 hover:shadow-blue-500/30' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200 shadow-none'
            }`}
          >
            <span>{lang === 'EN' ? 'View Details' : 'Consulter Détails'}</span>
            <i className={`fas ${car.status !== 'MAINTENANCE' ? 'fa-arrow-right-long' : 'fa-lock'} text-sm`}></i>
          </button>
        </div>
      </div>
      <ModalPortal />
    </div>
  );
};

export default CarCard;
