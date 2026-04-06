import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { l } = useLanguage();

  return (
    <footer className="bg-[#08090a] text-white pt-24 pb-12 border-t border-white/5 relative overflow-hidden font-['Inter']">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Call To Action Section */}
        <div className="mb-20 p-10 md:p-14 rounded-[48px] bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col lg:flex-row justify-between items-center gap-10 shadow-3xl shadow-blue-500/20" data-aos="zoom-in">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter mb-4 uppercase leading-none">Experience ADV MAROC LUXURY CAR Excellence</h2>
            <p className="text-blue-100 font-medium text-lg opacity-90">Ready to secure your premium vehicle for the Moroccan road?</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <Link 
              to={l('/cars')} 
              className="px-12 py-5 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all shadow-xl text-center active:scale-95"
            >
              Book Now
            </Link>
            <Link 
              to={l('/contact')} 
              className="px-12 py-5 bg-blue-900/40 text-white border border-white/20 backdrop-blur-md rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-900/60 transition-all text-center active:scale-95"
            >
              Get a Quote
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-24">
          
          {/* Branding & Tagline */}
          <div className="lg:col-span-1">
            <Link to={l('/')} className="inline-flex flex-col mb-8 group">
              <span className="text-2xl font-black tracking-tighter text-white group-hover:text-blue-500 transition-colors">
                ADV MAROC LUXURY CAR<span className="text-blue-600">.</span>
              </span>
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.3em] mt-1">
                Where Trust Meets Every Mile
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-8 font-medium">
              ADV MAROC LUXURY CAR is Morocco's most reliable digital mobility agency. We provide secure, premium car rental solutions with a curated fleet and legally binding e-contracting across the Kingdom.
            </p>
            <div className="flex gap-4">
              <a href="#" aria-label="Follow us on Instagram" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all border border-white/5">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" aria-label="Connect on LinkedIn" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all border border-white/5">
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href="#" aria-label="Visit our Facebook" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all border border-white/5">
                <i className="fab fa-facebook-f"></i>
              </a>
            </div>
          </div>

          {/* SEO: Fleet Internal Links */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 mb-8 flex items-center gap-2">
              <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
              The Collection
            </h3>
            <ul className="space-y-4">
              <li><Link to={l('/cars')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Luxury Car Rental Agadir</Link></li>
              <li><Link to={l('/cars')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Premium SUV Hire</Link></li>
              <li><Link to={l('/cars')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Executive Sedan Fleet</Link></li>
              <li><Link to={l('/cars')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Sports Car Experience</Link></li>
              <li><Link to={l('/cars')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">VIP Chauffeur Service</Link></li>
            </ul>
          </div>

          {/* SEO: Local Hubs */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 mb-8 flex items-center gap-2">
              <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
              Strategic Hubs
            </h3>
            <ul className="space-y-4">
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Casablanca Airport Desk</Link></li>
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Marrakech City Center</Link></li>
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Tangier Med Port VIP</Link></li>
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Rabat Diplomatic Node</Link></li>
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Agadir Main Terminal</Link></li>
            </ul>
          </div>

          {/* Resources & Support */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 mb-8 flex items-center gap-2">
              <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
              Support Center
            </h3>
            <ul className="space-y-4">
              <li><Link to={l('/faq')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Booking Support (FAQ)</Link></li>
              <li><Link to={l('/conditions')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Rental Conditions</Link></li>
              <li><Link to={l('/privacy')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Data Privacy Policy</Link></li>
              <li><Link to={l('/sitemap')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Platform Sitemap</Link></li>
              <li><Link to={l('/contact')} className="text-gray-400 hover:text-white text-[13px] font-semibold transition-colors">Corporate Accounts</Link></li>
            </ul>
          </div>

          {/* Verified HQ */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 mb-8 flex items-center gap-2">
              <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
              Verified HQ
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4 items-start group">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 text-blue-500 border border-white/5 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <i className="fas fa-location-dot text-xs"></i>
                </div>
                <div className="text-[13px] text-gray-400 leading-relaxed group-hover:text-white transition-colors">
                  <p className="font-black text-white text-[9px] uppercase tracking-widest mb-1">Agadir Terminal</p>
                  RESIDENCE YASMINE 7 éme Etage<br />
                  BLOC B1 N° 41 QI Agadir, Maroc
                </div>
              </div>
              <div className="flex gap-4 items-center group">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 text-blue-500 border border-white/5 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <i className="fas fa-phone-alt text-xs"></i>
                </div>
                <div className="text-[13px] text-gray-400 font-bold group-hover:text-white transition-colors">
                  <p className="font-black text-white text-[9px] uppercase tracking-widest mb-1">24/7 Priority</p>
                  +212 6 63 07 70 70
                </div>
              </div>
              <div className="flex gap-4 items-center group">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 text-blue-500 border border-white/5 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <i className="fas fa-envelope text-xs"></i>
                </div>
                <p className="text-gray-400 text-[13px] font-bold group-hover:text-white transition-colors">
                  advmaroc.luxurycar@outlook.com
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Trust & Legal */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10">
          
          <div className="flex items-center gap-10 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
            <div className="flex items-center gap-5 text-2xl">
              <i className="fab fa-cc-visa" title="Visa Verified"></i>
              <i className="fab fa-cc-mastercard" title="Mastercard Secure"></i>
              <i className="fas fa-shield-halved text-xl" title="Secure Payment Gateway"></i>
            </div>
            <div className="h-6 w-px bg-white/10 hidden md:block"></div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">CNDP Verified</span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter">Data Sovereignty</span>
              </div>
              <i className="fas fa-fingerprint text-emerald-500/50"></i>
            </div>
          </div>

          <div className="text-center md:text-right">
            <p className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em] mb-1">
              © {currentYear} ADV MAROC LUXURY CAR S.A.R.L. — MOROCCO ELITE MOBILITY
            </p>
            <p className="text-gray-700 text-[9px] font-bold tracking-widest uppercase">
              Registered in Agadir, Kingdom of Morocco
            </p>
          </div>

          <div className="flex gap-8">
             <Link to={l('/conditions')} className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors">Terms</Link>
             <Link to={l('/privacy')} className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors">Privacy</Link>
             <Link to={l('/sitemap')} className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;