
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { authService } from '../lib/auth';
import { User } from '../types';
import { useLanguage, BRAND_NAME } from '../App';
import bcrypt from 'https://esm.sh/bcryptjs@2.4.3';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { l, t } = useLanguage();
  
  const state = location.state as any;
  const message = state?.message;
  const intent = state?.intent;
  const carName = state?.carName;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (fetchError || !user) {
        throw new Error('No account found with this email.');
      }

      if (!user.is_active) {
        throw new Error('This account has been deactivated.');
      }

      const passwordMatch = bcrypt.compareSync(password, user.password_hash);

      if (passwordMatch) {
        await authService.createSession(user, remember);
        onLogin(user);
        const from = state?.from || l('/home');
        navigate(from);
      } else {
        throw new Error('Invalid credentials. Please verify your password.');
      }
    } catch (err: any) {
      setError(err.message || 'An authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Side: Visuals & Info */}
      <div className="hidden md:flex md:w-1/2 bg-gray-900 relative overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200" 
          alt="Premium Car Interior" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent" />
        
        <div className="relative z-10 flex flex-col justify-end p-16 text-white h-full">
          <div data-aos="fade-up">
            <h2 className="text-5xl font-black mb-6 leading-tight">Your Premium Journey Starts Here.</h2>
            <p className="text-xl text-blue-100 mb-12 max-w-md leading-relaxed">
              Login to access your personalized dashboard, manage your luxury fleet, and view your digital contracts.
            </p>
            
            <div className="space-y-6">
              {[
                { icon: 'fa-shield-check', text: 'Secure 256-bit encrypted access' },
                { icon: 'fa-clock', text: 'Manage reservations 24/7' },
                { icon: 'fa-file-invoice', text: 'Instant contract generation' }
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-400/30">
                    <i className={`fas ${benefit.icon} text-blue-300`}></i>
                  </div>
                  <span className="font-medium text-blue-50">{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16">
        <div className="max-w-md w-full" data-aos="fade-left">
          
          {/* SPECIAL INTENT NOTIFICATIONS */}
          {(intent === 'RESERVATION' || intent === 'FAVORITE') && (
            <div className="mb-12 p-8 rounded-[32px] bg-blue-600 text-white shadow-3xl shadow-blue-500/20 animate-fade-in-up">
               <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                     <i className={`fas ${intent === 'RESERVATION' ? 'fa-lock-open' : 'fa-heart-circle-check'} text-blue-100`}></i>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-200 leading-none mb-1">
                      {intent === 'RESERVATION' ? t('loginToBookTitle') : t('loginToFavTitle')}
                    </h3>
                    <p className="text-xs font-black uppercase tracking-tight leading-none italic">{carName}</p>
                  </div>
               </div>
               <p className="text-[11px] font-medium leading-relaxed mb-6 opacity-90">
                 {intent === 'RESERVATION' ? t('loginToBookMsg') : t('loginToFavMsg')}
               </p>
               <div className="flex items-center gap-3 py-3 px-4 bg-white/10 rounded-xl border border-white/10">
                  <i className="fas fa-fingerprint text-emerald-400 text-sm"></i>
                  <span className="text-[9px] font-black uppercase tracking-widest">
                    {intent === 'RESERVATION' ? t('loginToBookCTA') : t('loginToFavCTA')}
                  </span>
               </div>
            </div>
          )}

          <div className="mb-12 flex flex-col items-center">
            <Link to={l('/')} className="mb-10 group transition-transform hover:scale-105">
              <div className="flex items-center justify-center">
                <span className="text-5xl font-black tracking-tighter text-gray-900 group-hover:text-blue-600 transition-colors uppercase">
                  {BRAND_NAME}<span className="text-blue-600">.</span>
                </span>
              </div>
            </Link>
            <h1 className="text-4xl font-black text-gray-900 mb-4 text-center">
              {intent ? 'Secure Your Asset' : 'Welcome Back'}
            </h1>
            <p className="text-gray-500 text-center">
              {intent ? 'Authenticate to access elite member features.' : 'Please enter your details to sign in.'}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            {message && !intent && (
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-100 flex items-center gap-2 mb-4">
                <i className="fas fa-check-circle"></i> {message}
              </div>
            )}
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg text-sm flex items-center gap-3">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <div className="relative group">
                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50/50 font-bold" 
                  placeholder="name@company.com"
                  required 
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-bold text-gray-700">Password</label>
                <Link to={l('/password-reset')} className="text-xs font-bold text-blue-600 hover:text-blue-700">Forgot Password?</Link>
              </div>
              <div className="relative group">
                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50/50 font-bold" 
                  placeholder="••••••••"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1"
                >
                  <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    checked={remember} 
                    onChange={(e) => setRemember(e.target.checked)}
                    className="sr-only" 
                  />
                  <div className={`w-10 h-6 rounded-full shadow-inner transition-colors ${remember ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                  <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow transition-transform ${remember ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
                <span className="ml-3 text-sm font-bold text-gray-700 group-hover:text-blue-600 transition-colors">Remember me for 30 days</span>
              </label>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="flex items-center justify-center w-full py-5 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-100 hover:shadow-blue-200 active:scale-[0.98] disabled:bg-gray-400 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin mr-2"></i>
                  Authenticating...
                </>
              ) : (
                <>
                  <i className={`fas ${intent ? 'fa-shield-halved' : 'fa-sign-in-alt'} mr-2`}></i>
                  {intent ? 'Sign In & Access' : `Sign In to ${BRAND_NAME}`}
                </>
              )}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-100 text-center">
            <p className="text-gray-500">
              New to the platform? <Link to={l('/register')} className="text-blue-600 font-bold hover:underline">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
