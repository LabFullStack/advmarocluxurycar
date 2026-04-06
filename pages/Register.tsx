import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../App';
import bcrypt from 'https://esm.sh/bcryptjs@2.4.3';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { l } = useLanguage();
  const LOGO_URL = 'https://wrknyszqnwnnqzcarodo.supabase.co/storage/v1/object/public/drivama/logo/trustedwheels_logoType.png';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', formData.email)
        .single();
      
      if (existingUser) {
        throw new Error('An account with this email already exists.');
      }

      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(formData.password, salt);
      
      const { error: insertError } = await supabase.from('users').insert({
        full_name: formData.fullName,
        email: formData.email,
        password_hash: hashedPassword,
        role: 'TENANT',
        phone: formData.phone,
        is_active: true
      });

      if (insertError) throw insertError;

      await new Promise(resolve => setTimeout(resolve, 800));
      
      navigate(l('/login'), { state: { message: 'Account created! Please sign in.' } });
    } catch (err: any) {
      setError(err.message || 'Error creating account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Right Side: Visuals & Info */}
      <div className="hidden md:flex md:w-1/2 bg-blue-600 relative overflow-hidden order-last">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1542362567-b055002b91f4?auto=format&fit=crop&q=80&w=1200" 
            alt="Supercar" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center p-20 text-white h-full">
          <div data-aos="fade-left">
            <h2 className="text-5xl font-black mb-8 leading-tight">Join the Elite Circle of Drivers.</h2>
            
            <div className="space-y-12">
              <div className="bg-white/10 backdrop-blur-md p-8 rounded-[32px] border border-white/20">
                <div className="flex gap-6 items-start">
                  <div className="w-14 h-14 bg-white text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl shadow-xl">
                    <i className="fas fa-bolt"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Instant Verification</h3>
                    <p className="text-blue-100 opacity-80 leading-relaxed">Submit your documents once and get approved for any vehicle in our fleet in minutes.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-8 rounded-[32px] border border-white/20">
                <div className="flex gap-6 items-start">
                  <div className="w-14 h-14 bg-white text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl shadow-xl">
                    <i className="fas fa-star"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Member Rewards</h3>
                    <p className="text-blue-100 opacity-80 leading-relaxed">Enjoy exclusive weekend rates, free delivery, and priority access to new fleet additions.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-16 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i+20}`} className="w-12 h-12 rounded-full border-4 border-blue-600 object-cover" alt="User" />
                ))}
              </div>
              <p className="text-sm font-medium text-blue-50">Join <span className="font-black">12k+</span> satisfied tenants worldwide.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Left Side: Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16">
        <div className="max-w-md w-full" data-aos="fade-right">
          <div className="mb-10 flex flex-col items-center">
            <Link to={l('/')} className="mb-10 group transition-transform hover:scale-105">
              <div className="flex items-center justify-center">
                <img 
                  src={LOGO_URL} 
                  alt="ADV MAROC LUXURY CAR Logotype" 
                  className="h-24 md:h-32 w-auto object-contain" 
                />
              </div>
            </Link>
            <h1 className="text-4xl font-black text-gray-900 mb-4 text-center">Create Account</h1>
            <p className="text-gray-500 text-center">Sign up to start renting the world's finest cars.</p>
          </div>

          <form className="space-y-5" onSubmit={handleRegister}>
            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl text-xs font-bold border border-red-100 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i> {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <div className="relative group">
                <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type="text" 
                  required
                  placeholder="John Doe"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50" 
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <div className="relative group">
                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type="email" 
                  required
                  placeholder="john@example.com"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50" 
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
              <div className="relative group">
                <i className="fas fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type="tel" 
                  required
                  placeholder="+212 6xx xxx xxx"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50" 
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative group">
                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"></i>
                <input 
                  type="password" 
                  required
                  placeholder="Minimum 8 characters"
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition bg-gray-50/50" 
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <div className="py-4">
              <p className="text-xs text-gray-500 leading-relaxed text-center">
                By clicking Register, you agree to our <Link to={l('/conditions')} className="text-blue-600 font-bold">Terms of Service</Link> and <Link to={l('/privacy')} className="text-blue-600 font-bold">Privacy Policy</Link>.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="flex items-center justify-center w-full py-5 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-100 active:scale-[0.98] disabled:bg-gray-400"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin mr-2"></i>
                  Securing Profile...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus mr-2"></i>
                  Register Account
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-gray-500">
              Already have an account? <Link to={l('/login')} className="text-blue-600 font-bold hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;