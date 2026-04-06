
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User } from '../types';
import { supabase } from '../lib/supabase';
import { useLanguage, BRAND_NAME } from '../App';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasBookings, setHasBookings] = useState(false);
  const { t, l } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const JOTFORM_URL = "https://form.jotform.com/260165670846563";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user && user.role === 'TENANT') {
      const checkBookings = async () => {
        const { count } = await supabase
          .from('reservations')
          .select('*', { count: 'exact', head: true })
          .eq('created_by_user_id', user.id);
        setHasBookings((count || 0) > 0);
      };
      checkBookings();
    } else {
      setHasBookings(false);
    }
  }, [user]);

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
    navigate(l('/home'));
  };

  const navLinks = [
    { name: t('home'), path: l('/home') },
    { name: t('fleet'), path: l('/cars') },
    { name: 'VIP Services', path: l('/vip'), icon: 'fa-crown text-amber-500' },
    { name: t('about'), path: l('/about') },
    { name: t('contact'), path: l('/contact') }
  ];

  const showPortal = user && (user.role === 'ADMIN' || (user.role === 'TENANT' && hasBookings));

  return (
    <header className="w-full z-[100]">
      {/* 1. TOP INFORMATION BAR (Desktop Only) */}
      <div className="hidden lg:block bg-gray-50 border-b border-gray-100 h-9">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center">
          <div className="flex items-center gap-6">
            <a href="tel:+212663077070" className="flex items-center gap-2 text-[11px] font-bold text-gray-500 hover:text-blue-600 transition-colors">
              <i className="fas fa-phone-alt text-blue-500"></i>
              <span>+212 6 63 07 70 70</span>
            </a>
            <div className="w-px h-3 bg-gray-200"></div>
            <a href="mailto:advmaroc.luxurycar@outlook.com" className="flex items-center gap-2 text-[11px] font-bold text-gray-500 hover:text-blue-600 transition-colors">
              <i className="fas fa-envelope text-blue-500"></i>
              <span>advmaroc.luxurycar@outlook.com</span>
            </a>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <i className="fas fa-location-dot text-blue-500"></i>
              <span>Agadir Main Terminal</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-900 rounded-full border border-gray-800 shadow-sm transition-transform hover:scale-105 duration-300">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
              <span className="text-[9px] font-black text-white uppercase tracking-widest">Support Active 24/7</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR */}
      <nav 
        className={`sticky top-0 w-full transition-all duration-200 border-b ${
          isScrolled ? 'bg-white shadow-md border-transparent' : 'bg-white border-gray-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-[60px] md:h-[72px]">
            
            {/* LOGO & TAGLINE */}
            <div className="flex-shrink-0 flex items-center">
              <Link to={l('/home')} className="flex flex-col group leading-none">
                <span className="text-lg md:text-xl font-black tracking-tighter text-gray-900 group-hover:text-blue-600 transition-colors uppercase">
                  {BRAND_NAME}<span className="text-blue-600">.</span>
                </span>
                <span className="text-[7px] md:text-[8px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-0.5">
                  Where Trust Meets Every Mile
                </span>
              </Link>
            </div>

            {/* DESKTOP NAV */}
            <div className="hidden lg:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 text-[13px] font-semibold tracking-tight transition-colors rounded-lg flex items-center gap-2 ${
                    location.pathname === link.path 
                      ? 'text-blue-600 bg-blue-50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {link.icon && <i className={`fas ${link.icon} text-[10px]`}></i>}
                  {link.name}
                </Link>
              ))}
            </div>

            {/* ACTIONS */}
            <div className="hidden lg:flex items-center space-x-4">
              <a 
                href={JOTFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all shadow-lg shadow-blue-500/10 active:scale-95"
              >
                <i className="fas fa-calendar-check text-sm"></i>
                Online Booking Form
              </a>

              {user ? (
                <div className="flex items-center space-x-4 border-l border-gray-100 pl-4">
                  {showPortal && (
                    <Link 
                      to={l('/dashboard')} 
                      className="text-[13px] font-bold text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      {t('myPortal')}
                    </Link>
                  )}
                  <button 
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-rose-600 transition-colors"
                    title="Logout"
                  >
                    <i className="fas fa-sign-out-alt"></i>
                  </button>
                </div>
              ) : (
                <Link 
                  to={l('/login')} 
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-gray-900/10 active:scale-95"
                >
                  <i className="fas fa-user-circle text-sm"></i>
                  {t('login')}
                </Link>
              )}
            </div>

            {/* MOBILE TOGGLE */}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all"
                aria-label="Toggle menu"
              >
                <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div 
          className={`lg:hidden fixed inset-0 z-[110] bg-white transition-transform duration-300 ease-in-out transform ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex justify-between items-center h-[60px] px-4 border-b border-gray-100">
              <div className="flex flex-col leading-none">
                <span className="text-xl font-black tracking-tighter text-gray-900 uppercase">{BRAND_NAME}<span className="text-blue-600">.</span></span>
                <span className="text-[6px] font-bold text-gray-400 uppercase tracking-widest">Where Trust Meets Every Mile</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 text-gray-600"><i className="fas fa-times text-xl"></i></button>
            </div>

            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-4 px-4 py-4 rounded-xl text-lg font-bold ${
                    location.pathname === link.path ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                  }`}
                >
                  {link.icon && <i className={`fas ${link.icon}`}></i>}
                  {link.name}
                </Link>
              ))}
              
              <div className="pt-6 mt-6 border-t border-gray-50 flex flex-col gap-4">
                <a 
                  href={JOTFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 px-4 py-5 bg-blue-600 text-white rounded-2xl text-lg font-black uppercase tracking-widest mx-4 shadow-xl shadow-blue-500/20"
                >
                  <i className="fas fa-calendar-check"></i>
                  Online Booking Form
                </a>

                {user ? (
                  <>
                    {showPortal && (
                      <Link 
                        to={l('/dashboard')} 
                        onClick={() => setIsOpen(false)}
                        className="block px-4 py-4 text-lg font-bold text-gray-900"
                      >
                        {t('myPortal')}
                      </Link>
                    )}
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-4 text-lg font-bold text-rose-600"
                    >
                      Logout Session
                    </button>
                  </>
                ) : (
                  <Link 
                    to={l('/login')} 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-3 px-4 py-5 bg-gray-900 text-white rounded-2xl text-lg font-black uppercase tracking-widest mx-4"
                  >
                    <i className="fas fa-user-circle"></i>
                    {t('login')}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
