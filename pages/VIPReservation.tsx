
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import emailjs from 'https://esm.sh/@emailjs/browser';
import { useLanguage } from '../App';
import { VIPRequest } from '../types';

/**
 * ADV MAROC LUXURY CAR VIP RESERVATION PAGE
 * A luxury-themed, high-conversion terminal for bespoke concierge requests.
 * Synchronizes with Supabase 'vip_requests' table and dispatches EmailJS alerts.
 */
const VIPReservation: React.FC = () => {
  const { t, lang, l } = useLanguage();
  
  // FORM STATE: Optimized for Private & Corporate synchronization
  const [form, setForm] = useState<Partial<VIPRequest>>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    client_type: 'individual',
    company_name: '',
    service_type: 'airport',
    other_service: '',
    notes: '',
    status: 'new'
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [serverError, setServerError] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // VALIDATION PROTOCOL
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.first_name?.trim()) newErrors.first_name = 'Identity required';
    if (!form.last_name?.trim()) newErrors.last_name = 'Heritage name required';
    if (!form.email?.includes('@')) newErrors.email = 'Valid email node required';
    if (!form.phone?.trim()) newErrors.phone = 'Direct line required';
    if (form.client_type === 'company' && !form.company_name?.trim()) newErrors.company_name = 'Entity identifier required';
    if (form.service_type === 'other' && !form.other_service?.trim()) newErrors.other_service = 'Specify service details';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // SUBMISSION LOGIC: DATABASE SYNC + EMAIL ESCALATION
  const handleVipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    setStatus('IDLE');
    setServerError('');

    try {
      // 1. ARCHIVE TO SUPABASE (vip_requests registry)
      const { error: dbError } = await supabase
        .from('vip_requests')
        .insert([{
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          phone: form.phone,
          client_type: form.client_type,
          company_name: form.client_type === 'company' ? form.company_name : null,
          service_type: form.service_type,
          other_service: form.service_type === 'other' ? form.other_service : null,
          notes: form.notes,
          status: 'new',
          created_at: new Date().toISOString()
        }]);

      if (dbError) {
        console.error('Database Insertion Error Details:', dbError);
        throw new Error(dbError.message || 'Registry sync failed.');
      }

      // 2. DISPATCH EMAILJS NOTIFICATION
      const SERVICE_ID = 'service_5f7cqt8'; 
      const TEMPLATE_ID = 'template_9vxamfj';
      const PUBLIC_KEY = 'fPeyCheeatrU0dnL8';

      const emailParams = {
        from_name: `${form.first_name} ${form.last_name} [VIP]`,
        from_email: form.email,
        phone: form.phone,
        subject: `VIP CONCIERGE REQUEST: ${form.service_type.toUpperCase()}`,
        message: `
          SERVICE TYPE: ${form.service_type} ${form.other_service ? '(' + form.other_service + ')' : ''}
          CLIENT TYPE: ${form.client_type} ${form.company_name ? '- Company: ' + form.company_name : ''}
          NOTES: ${form.notes || 'N/A'}
          ---
          DISPATCHED VIA ADV MAROC LUXURY CAR VIP TERMINAL
        `,
        to_name: 'ADV MAROC LUXURY CAR VIP Team'
      };

      try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, emailParams, PUBLIC_KEY);
      } catch (emailErr) {
        console.warn('Email dispatch failed, but registry sync succeeded:', emailErr);
      }

      // 3. ACTIVATE SUCCESS PROTOCOL
      setStatus('SUCCESS');
      
      setForm({
        first_name: '', last_name: '', email: '', phone: '',
        client_type: 'individual', company_name: '',
        service_type: 'airport', other_service: '', notes: '', status: 'new'
      });
    } catch (err: any) {
      console.error('Critical VIP Registry Sync Error:', err);
      setServerError(err.message || 'Transmission failed. Check network integrity.');
      setStatus('ERROR');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'SUCCESS') {
    return (
      <div className="min-h-screen bg-[#030405] flex items-center justify-center p-6 font-['Inter']">
        <div className="max-w-3xl w-full text-center bg-white rounded-[64px] p-16 md:p-24 shadow-[0_40px_120px_rgba(0,0,0,0.6)] border border-amber-500/20 animate-fade-in-up">
           <div className="w-28 h-28 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-12 shadow-2xl shadow-amber-200/30 relative">
              <div className="absolute inset-0 bg-amber-500/20 rounded-full animate-ping opacity-30"></div>
              <i className="fas fa-crown text-4xl text-amber-500 relative z-10"></i>
           </div>
           <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter uppercase mb-6">VIP Protocol Activated</h2>
           <div className="w-20 h-1.5 bg-amber-500 mx-auto mb-10 rounded-full"></div>
           <p className="text-gray-500 text-lg md:text-xl font-medium leading-relaxed mb-12 max-w-xl mx-auto">
             Transmission successful. Your bespoke mobility request has been secured in our elite registry. A ADV MAROC LUXURY CAR concierge agent will synchronize with you in under <span className="text-gray-900 font-black">15 minutes</span>.
           </p>
           <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => setStatus('IDLE')}
                className="px-10 py-5 bg-gray-950 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-amber-600 transition-all shadow-2xl active:scale-95"
              >
                Submit New Request
              </button>
              <a 
                href={l('/home')}
                className="px-10 py-5 bg-gray-50 text-gray-400 border border-gray-100 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-gray-100 hover:text-gray-900 transition-all active:scale-95"
              >
                Return to Home
              </a>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030405] font-['Inter'] relative overflow-hidden py-24">
      {/* Background Visual Depth */}
      <div className="absolute top-0 right-0 w-[900px] h-[900px] bg-amber-500/5 rounded-full blur-[180px] -mr-64 -mt-64 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[700px] h-[700px] bg-blue-600/5 rounded-full blur-[180px] -ml-64 -mb-64 pointer-events-none"></div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        
        {/* HEADER */}
        <div className="text-center mb-24" data-aos="fade-down">
           <div className="inline-flex items-center gap-3 px-6 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full backdrop-blur-xl mb-10">
              <i className="fas fa-crown text-amber-500 text-[10px]"></i>
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.5em]">Executive Mobility Node</span>
           </div>
           <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.8] tracking-tighter mb-10 uppercase">
             VIP <br />
             <span className="text-amber-500">CONCIERGE</span>
           </h1>
           <p className="text-gray-400 text-xl md:text-2xl font-light max-w-2xl mx-auto leading-relaxed opacity-80">
             The Kingdom's elite mobility gateway. Secure chauffeur services, private transfers, and bespoke fleet logistics.
           </p>
        </div>

        {/* RESERVATION TERMINAL */}
        <div className="bg-white rounded-[64px] shadow-[0_60px_150px_-20px_rgba(0,0,0,0.7)] overflow-hidden border border-white/10" data-aos="fade-up">
           <div className="grid grid-cols-1 lg:grid-cols-12">
              
              {/* Sidebar Branding */}
              <div className="lg:col-span-4 bg-gray-950 p-12 md:p-16 text-white flex flex-col justify-between border-r border-white/5">
                 <div>
                    <h3 className="text-2xl font-black tracking-tight mb-12 uppercase text-amber-500">Service Protocol</h3>
                    <ul className="space-y-10">
                       {[
                         { icon: 'fa-user-tie', title: 'Expert Chauffeurs', desc: 'Elite multilingual professionals.' },
                         { icon: 'fa-shield-halved', title: 'Absolute Discretion', desc: 'Secure diplomatic-grade transport.' },
                         { icon: 'fa-bolt', title: '15m Response', desc: 'Guaranteed rapid sync protocol.' }
                       ].map((p, i) => (
                         <li key={i} className="flex gap-5 items-start group">
                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 text-amber-500 group-hover:bg-amber-500 group-hover:text-gray-950 transition-all duration-300">
                               <i className={`fas ${p.icon} text-sm`}></i>
                            </div>
                            <div>
                               <h4 className="text-[11px] font-black uppercase tracking-widest text-amber-500 mb-1.5">{p.title}</h4>
                               <p className="text-[10px] text-gray-500 font-medium leading-relaxed uppercase tracking-tighter">{p.desc}</p>
                            </div>
                         </li>
                       ))}
                    </ul>
                 </div>
                 
                 <div className="pt-12 border-t border-white/10 mt-16">
                    <div className="flex items-center gap-3 mb-4">
                       <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                       <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Global Node Active</span>
                    </div>
                    <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest leading-relaxed">
                       ADV MAROC LUXURY CAR Concierge supports operations in all regions of the Kingdom.
                    </p>
                 </div>
              </div>

              {/* Form Content */}
              <div className="lg:col-span-8 p-12 md:p-20 bg-white">
                 <form onSubmit={handleVipSubmit} className="space-y-12">
                    
                    {/* identity sync */}
                    <div className="space-y-10">
                       <div className="flex items-center gap-4 mb-8">
                          <span className="text-[10px] font-black bg-gray-950 text-white px-3 py-1 rounded-md">01</span>
                          <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Primary Registry</h4>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                             <input 
                               type="text" 
                               value={form.first_name}
                               onChange={e => setForm({...form, first_name: e.target.value})}
                               className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.first_name ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`} 
                               placeholder="e.g. Leonardo"
                             />
                             {errors.first_name && <p className="text-[8px] text-rose-500 font-black uppercase tracking-widest ml-1">{errors.first_name}</p>}
                          </div>
                          <div className="space-y-3">
                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                             <input 
                               type="text" 
                               value={form.last_name}
                               onChange={e => setForm({...form, last_name: e.target.value})}
                               className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.last_name ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`} 
                               placeholder="e.g. Da Vinci"
                             />
                             {errors.last_name && <p className="text-[8px] text-rose-500 font-black uppercase tracking-widest ml-1">{errors.last_name}</p>}
                          </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Secure Email</label>
                             <input 
                               type="email" 
                               value={form.email}
                               onChange={e => setForm({...form, email: e.target.value})}
                               className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.email ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`} 
                               placeholder="vip@domain.com"
                             />
                          </div>
                          <div className="space-y-3">
                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp / Phone</label>
                             <input 
                               type="tel" 
                               value={form.phone}
                               onChange={e => setForm({...form, phone: e.target.value})}
                               className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.phone ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`} 
                               placeholder="+212 6..."
                             />
                          </div>
                       </div>
                    </div>

                    {/* classification */}
                    <div className="space-y-10">
                       <div className="flex items-center gap-4 mb-8">
                          <span className="text-[10px] font-black bg-gray-950 text-white px-3 py-1 rounded-md">02</span>
                          <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Classification</h4>
                       </div>
                       
                       <div className="space-y-6">
                          <div className="grid grid-cols-2 gap-4">
                             <button 
                               type="button" 
                               onClick={() => setForm({...form, client_type: 'individual'})}
                               className={`py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${form.client_type === 'individual' ? 'bg-gray-950 text-white border-gray-950 shadow-xl' : 'bg-gray-50 text-gray-400 border-transparent hover:bg-gray-100'}`}
                             >
                               Private Guest
                             </button>
                             <button 
                               type="button" 
                               onClick={() => setForm({...form, client_type: 'company'})}
                               className={`py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${form.client_type === 'company' ? 'bg-gray-950 text-white border-gray-950 shadow-xl' : 'bg-gray-50 text-gray-400 border-transparent hover:bg-gray-100'}`}
                             >
                               Corporate Entity
                             </button>
                          </div>
                          
                          {form.client_type === 'company' && (
                            <div className="animate-fade-in-up space-y-3">
                               <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Entity Legal Name</label>
                               <input 
                                 type="text" 
                                 value={form.company_name}
                                 onChange={e => setForm({...form, company_name: e.target.value})}
                                 className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.company_name ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`}
                                 placeholder="e.g. Global Tech S.A.R.L."
                               />
                            </div>
                          )}
                       </div>
                    </div>

                    {/* logistics node */}
                    <div className="space-y-10">
                       <div className="flex items-center gap-4 mb-8">
                          <span className="text-[10px] font-black bg-gray-950 text-white px-3 py-1 rounded-md">03</span>
                          <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Logistics Node</h4>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Service Type</label>
                             <select 
                               value={form.service_type}
                               onChange={e => setForm({...form, service_type: e.target.value as any})}
                               className="w-full p-5 rounded-2xl bg-gray-50 border border-transparent focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none appearance-none"
                             >
                                <option value="airport">Airport VIP Arrival</option>
                                <option value="city">Inter-City Chauffeur</option>
                                <option value="hourly">Dedicated Hourly Pool</option>
                                <option value="other">Bespoke Logistics</option>
                             </select>
                          </div>
                          
                          {form.service_type === 'other' && (
                            <div className="space-y-3 animate-fade-in-up">
                               <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Bespoke Details</label>
                               <input 
                                 type="text" 
                                 value={form.other_service}
                                 onChange={e => setForm({...form, other_service: e.target.value})}
                                 className={`w-full p-5 rounded-2xl bg-gray-50 border ${errors.other_service ? 'border-rose-500' : 'border-transparent'} focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none`}
                                 placeholder="Specify requirements..."
                               />
                            </div>
                          )}
                       </div>

                       <div className="space-y-3">
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Operational Notes / Itinerary</label>
                          <textarea 
                             rows={4}
                             value={form.notes}
                             onChange={e => setForm({...form, notes: e.target.value})}
                             className="w-full p-5 rounded-2xl bg-gray-50 border border-transparent focus:border-amber-500 focus:bg-white transition-all font-bold text-sm outline-none resize-none"
                             placeholder="Flight numbers, vehicle preferences, or scheduling details..."
                          />
                       </div>
                    </div>

                    <div className="pt-10">
                       {status === 'ERROR' && (
                         <div className="mb-8 p-6 bg-rose-50 border-l-4 border-rose-500 text-rose-700 rounded-3xl text-xs font-black uppercase tracking-widest flex items-center gap-4 animate-fade-in-right">
                           <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                             <i className="fas fa-exclamation-triangle"></i>
                           </div>
                           <span>{serverError}</span>
                         </div>
                       )}
                       
                       <button 
                         type="submit" 
                         disabled={loading}
                         className="w-full py-7 bg-amber-500 text-gray-950 rounded-[32px] font-black text-sm uppercase tracking-[0.4em] shadow-2xl shadow-amber-500/30 hover:bg-gray-950 hover:text-white transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-4"
                       >
                          {loading ? (
                             <i className="fas fa-circle-notch fa-spin text-xl"></i>
                          ) : (
                             <>
                                <i className="fas fa-paper-plane"></i>
                                Transmit VIP Request
                             </>
                          )}
                       </button>
                       <p className="text-center text-[9px] font-black text-gray-400 uppercase tracking-widest mt-10 opacity-50">
                          Authorized requests are governed by the ADV MAROC LUXURY CAR VIP Service Charter.
                       </p>
                    </div>
                 </form>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default VIPReservation;
