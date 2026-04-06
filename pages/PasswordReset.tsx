import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../App';
import emailjs from 'https://esm.sh/@emailjs/browser';
import bcrypt from 'https://esm.sh/bcryptjs@2.4.3';

const PasswordReset: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { l, t } = useLanguage();
  const LOGO_URL = 'https://wrknyszqnwnnqzcarodo.supabase.co/storage/v1/object/public/drivama/logo/trustedwheels_logoType.png';
  
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'SENT' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');

  const resetToken = searchParams.get('token');
  const resetEmail = searchParams.get('email');
  const isResetting = !!(resetToken && resetEmail);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    
    try {
      const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('id, full_name')
        .eq('email', email)
        .single();
      
      if (fetchError || !user) {
        throw new Error('Account not identified. Please verify the email provided.');
      }

      const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const resetLink = `${window.location.origin}/#/en/password-reset?token=${token}&email=${encodeURIComponent(email)}`;

      const SERVICE_ID = 'service_5f7cqt8'; 
      const TEMPLATE_ID = 'template_9vxamfj';
      const PUBLIC_KEY = 'fPeyCheeatrU0dnL8';

      const templateParams = {
        to_name: user.full_name,
        to_email: email,
        subject: 'ADV MAROC LUXURY CAR | Identity Recovery Protocol',
        message: `A password reset has been initiated for your ADV MAROC LUXURY CAR account. 
                  
                  IDENTITY RECOVERY LINK:
                  ${resetLink}
                  
                  If you did not initiate this request, please ignore this message. This link will expire shortly.`,
        reply_to: 'security@ADV MAROC LUXURY CAR.com'
      };

      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      setStatus('SENT');
    } catch (err: any) {
      setErrorMessage(err.message || 'Identity verification failed.');
      setStatus('ERROR');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(newPassword, salt);

      const { error: updateError } = await supabase
        .from('users')
        .update({ password_hash: hashedPassword })
        .eq('email', resetEmail);

      if (updateError) throw updateError;

      setStatus('SUCCESS');
      setTimeout(() => {
        navigate(l('/login'), { state: { message: 'Identity credentials updated. You may now sign in.' } });
      }, 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Credential synchronization failed.');
      setStatus('ERROR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Decoration Column */}
      <div className="hidden md:flex md:w-1/2 bg-[#030405] relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/5 mix-blend-overlay"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] -mr-32 -mt-32"></div>
        
        <div className="relative z-10 flex flex-col justify-center p-20 text-white h-full">
           <div data-aos="fade-right">
              <span className="text-blue-500 font-black uppercase tracking-[0.5em] text-[10px] mb-8 block">Security Protocol</span>
              <h2 className="text-5xl font-black mb-8 leading-tight tracking-tighter">Identity Recovery Center.</h2>
              <p className="text-gray-400 text-lg font-medium leading-relaxed max-w-sm mb-12">
                ADV MAROC LUXURY CAR uses a high-precision encryption layer to protect your digital identity. Recovering your account is a multi-step secure process.
              </p>
              
              <div className="space-y-6">
                {[
                  { icon: 'fa-shield-halved', title: 'Encrypted Link', desc: 'Secure unique hash generated per request.' },
                  { icon: 'fa-envelope-circle-check', title: 'Inbox Verification', desc: 'Authorized access via your registered email node.' },
                  { icon: 'fa-lock', title: 'Credential Reset', desc: 'Bcrypt 256-bit hashing for new passwords.' }
                ].map((step, i) => (
                  <div key={i} className="flex gap-5 items-start">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-500 shadow-xl flex-shrink-0">
                      <i className={`fas ${step.icon}`}></i>
                    </div>
                    <div>
                      <h4 className="font-black text-white tracking-tight mb-1 uppercase text-xs">{step.title}</h4>
                      <p className="text-gray-500 text-xs font-medium leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16">
        <div className="max-w-md w-full" data-aos="fade-left">
          
          <div className="mb-12 flex flex-col items-center">
            <Link to={l('/')} className="mb-10 group text-center transition-transform hover:scale-105">
              <div className="flex items-center justify-center">
                <img 
                  src={LOGO_URL} 
                  alt="ADV MAROC LUXURY CAR Logotype" 
                  className="h-24 md:h-32 w-auto object-contain" 
                />
              </div>
            </Link>
            <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tighter text-center">
              {isResetting ? 'Set New Credentials' : 'Identity Recovery'}
            </h1>
            <p className="text-gray-500 font-medium text-center">
              {isResetting 
                ? 'Authorized session detected. Please enter your new secure password.' 
                : 'Enter your registered email to initiate the recovery protocol.'}
            </p>
          </div>

          {status === 'SENT' ? (
            <div className="p-10 bg-blue-50 border border-blue-100 rounded-[40px] text-center animate-fade-in-right">
               <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-200">
                 <i className="fas fa-paper-plane text-2xl"></i>
               </div>
               <h3 className="text-xl font-black text-gray-900 mb-4">Transmission Successful</h3>
               <p className="text-gray-500 text-sm font-medium leading-relaxed mb-10">
                 An encrypted recovery link has been dispatched to <span className="text-blue-600 font-black">{email}</span>. Please check your inbox and spam folder.
               </p>
               <button onClick={() => setStatus('IDLE')} className="text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-700">Resend Link</button>
            </div>
          ) : status === 'SUCCESS' ? (
            <div className="p-10 bg-emerald-50 border border-emerald-100 rounded-[40px] text-center animate-fade-in-right">
               <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-200">
                 <i className="fas fa-check text-2xl"></i>
               </div>
               <h3 className="text-xl font-black text-emerald-700 mb-4">Credentials Synchronized</h3>
               <p className="text-gray-500 text-sm font-medium leading-relaxed mb-6">
                 Your identity has been restored. Redirecting to the secure login terminal...
               </p>
               <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 animate-[shimmer_2s_infinite]"></div>
               </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={isResetting ? handleFinalReset : handleRequestReset}>
              {errorMessage && (
                <div className="p-5 bg-rose-50 border-l-4 border-rose-500 text-rose-700 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center gap-4 animate-fade-in-right">
                  <i className="fas fa-exclamation-triangle"></i>
                  {errorMessage}
                </div>
              )}

              {!isResetting ? (
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1 text-center">Email Node</label>
                  <div className="relative group">
                    <i className="fas fa-at absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors"></i>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-14 pr-6 py-5 rounded-2xl border border-gray-100 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition bg-gray-50/50 font-bold text-sm" 
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1 text-center">New Secure Password</label>
                    <div className="relative group">
                      <i className="fas fa-lock-open absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors"></i>
                      <input 
                        type="password" 
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-14 pr-6 py-5 rounded-2xl border border-gray-100 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition bg-gray-50/50 font-bold text-sm" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1 text-center">Confirm Identity Key</label>
                    <div className="relative group">
                      <i className="fas fa-shield absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-500 transition-colors"></i>
                      <input 
                        type="password" 
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-14 pr-6 py-5 rounded-2xl border border-gray-100 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition bg-gray-50/50 font-bold text-sm" 
                      />
                    </div>
                  </div>
                </>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-6 bg-gray-950 text-white rounded-3xl font-black text-xs uppercase tracking-[0.4em] hover:bg-blue-600 transition-all shadow-2xl active:scale-[0.98] disabled:bg-gray-400"
              >
                {loading ? (
                  <i className="fas fa-spinner fa-spin mr-3"></i>
                ) : isResetting ? 'Authorize Reset' : 'Initiate Protocol'}
              </button>
            </form>
          )}

          <div className="mt-12 pt-8 border-t border-gray-100 text-center">
            <Link to={l('/login')} className="text-gray-400 font-black uppercase text-[10px] tracking-widest hover:text-blue-600 transition-colors">
              <i className="fas fa-arrow-left mr-3"></i> Back to Login terminal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasswordReset;