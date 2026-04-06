
import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { User, Reservation, Tenant, Document } from '../types';
import { useCurrency, useLanguage } from '../App';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface TenantDashboardProps {
  user: User;
}

const TenantDashboard: React.FC<TenantDashboardProps> = ({ user }) => {
  const [reservations, setReservations] = useState<any[]>([]);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { formatPrice } = useCurrency();
  const { l, t } = useLanguage();
  const location = useLocation();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentUploadType, setCurrentUploadType] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const [profileForm, setProfileForm] = useState({
    phone: '',
    address: '',
    license_expiry: '',
    driver_license_number: ''
  });

  const [hasAcceptedLegal, setHasAcceptedLegal] = useState(() => {
    return localStorage.getItem(`legal_accepted_${user.email}`) === 'true';
  });

  const notify = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  useEffect(() => {
    const state = location.state as any;
    if (state?.notification) {
      notify(state.notification.type, state.notification.message);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const fetchData = async () => {
    try {
      const { data: tenantData } = await supabase.from('tenants').select('*').eq('email', user.email).single();
      if (tenantData) {
        setTenant(tenantData);
        setProfileForm({
          phone: tenantData.phone || '',
          address: tenantData.address || '',
          license_expiry: tenantData.license_expiry || '',
          driver_license_number: tenantData.driver_license_number || ''
        });
      }

      const { data: resData } = await supabase
        .from('reservations')
        .select('*, cars(*)')
        .or(`tenant_id.eq.${tenantData?.id},created_by_user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });
      
      setReservations(resData || []);

      if (tenantData) {
          const { data: docData } = await supabase.from('documents').select('*').eq('belongs_to_id', tenantData.id).eq('belongs_to_type', 'TENANT');
          setDocs(docData || []);
      }
    } catch (err) {
      console.error("Dashboard sync error:", err);
      notify('error', 'Synchronisation failed. Reconnecting...');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  useEffect(() => {
    if (isSignModalOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [isSignModalOpen]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY) - rect.top;
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  };

  const stopDrawing = () => { setIsDrawing(false); };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const saveSignature = async () => {
    if (!canvasRef.current || !tenant) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const pixelData = context?.getImageData(0, 0, canvas.width, canvas.height).data;
    const isBlank = pixelData ? !pixelData.some(channel => channel !== 0) : true;

    if (isBlank) {
        notify('error', 'Please provide a signature before securing.');
        return;
    }

    setUploading('SIGNATURE');
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Signature capture failed."));
          }
        }, 'image/png', 1.0);
      });

      const fileName = `tenants/${tenant.id}/signature_${Date.now()}.png`;
      const filePath = `documents/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('drivama').upload(filePath, blob as any, { contentType: 'image/png', upsert: true });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('drivama').getPublicUrl(filePath);
      
      const existingSign = docs.find(d => d.type === 'SIGNATURE' || (d.type === 'OTHER' && d.file_url.includes('signature_')));
      if (existingSign) { await supabase.from('documents').delete().eq('id', existingSign.id); }

      const docPayload = { file_url: publicUrl, belongs_to_type: 'TENANT', belongs_to_id: tenant.id, uploaded_by_user_id: user.id, uploaded_at: new Date().toISOString() };
      let { data: newDoc, error: dbError } = await supabase.from('documents').insert({ ...docPayload, type: 'SIGNATURE' as any }).select().single();
      if (dbError && dbError.message.toLowerCase().includes('check constraint')) {
          const retry = await supabase.from('documents').insert({ ...docPayload, type: 'OTHER' as any }).select().single();
          newDoc = retry.data; dbError = retry.error;
      }
      if (dbError) throw dbError;
      if (newDoc) { setDocs(prev => [...prev.filter(d => d.id !== existingSign?.id), newDoc]); setIsSignModalOpen(false); notify('success', `Digital Identity Secured.`); fetchData(); }
    } catch (err: any) {
      notify('error', 'Database Sync Failed: ' + (err.message || 'Unknown error'));
    } finally { setUploading(null); }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant) return;
    setUpdatingProfile(true);
    try {
      const { error } = await supabase.from('tenants').update({ phone: profileForm.phone, address: profileForm.address, license_expiry: profileForm.license_expiry, driver_license_number: profileForm.driver_license_number }).eq('id', tenant.id);
      if (error) throw error;
      notify('success', 'Profile Synchronized Successfully.');
      fetchData();
    } catch (err: any) { notify('error', 'Update failed: ' + err.message); }
    finally { setUpdatingProfile(false); }
  };

  const triggerUpload = (type: string) => {
    if (!hasAcceptedLegal) {
      notify('info', 'Please accept the Legal Readiness protocol first.');
      return;
    }
    setCurrentUploadType(type);
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !tenant || !currentUploadType) return;
    setUploading(currentUploadType);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `tenants/${tenant.id}/${currentUploadType}_${Date.now()}.${fileExt}`;
      const filePath = `documents/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('drivama').upload(filePath, file as any);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('drivama').getPublicUrl(filePath);
      
      const { data: newDoc, error: dbError } = await supabase.from('documents').insert({ type: currentUploadType as any, file_url: publicUrl, belongs_to_type: 'TENANT', belongs_to_id: tenant.id, uploaded_by_user_id: user.id, uploaded_at: new Date().toISOString() }).select().single();
      if (dbError) throw dbError;
      setDocs(prev => [...prev, newDoc]);
      notify('success', `Document Secured. Registry ID: #${newDoc.id}`);
    } catch (err: any) { notify('error', 'Upload failed: ' + err.message); }
    finally { setUploading(null); setCurrentUploadType(null); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const getDocStatus = (type: string) => {
    if (type === 'SIGNATURE') { return docs.find(d => d.type === 'SIGNATURE' || (d.type === 'OTHER' && d.file_url.includes('signature_'))); }
    return docs.find(d => d.type === type);
  };

  const handleAcceptLegal = () => {
    setHasAcceptedLegal(true);
    localStorage.setItem(`legal_accepted_${user.email}`, 'true');
    setIsLegalModalOpen(false);
    notify('success', 'Legal Readiness Confirmed.');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Loading Secure Portal...</p>
        </div>
      </div>
    );
  }

  const isProfileComplete = !!(tenant?.phone && tenant?.address);
  const isVaultAuthorized = !!(docs.find(d => d.type === 'ID_CARD' || d.type === 'ID_PASSPORT') && docs.find(d => d.type === 'LICENSE'));
  const isSignatureSecured = !!getDocStatus('SIGNATURE');

  const VerificationProtocol = () => (
    <div className="mb-12 bg-white rounded-[48px] border border-blue-100 shadow-2xl shadow-blue-500/5 overflow-hidden" data-aos="fade-up">
       <div className="p-10 md:p-14 bg-gradient-to-br from-blue-600 to-blue-800 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
             <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 shadow-xl">
                   <i className="fas fa-shield-halved text-xl"></i>
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase leading-none">{t('verifyTitle')}</h2>
             </div>
             <p className="text-blue-50 text-lg md:text-xl font-medium max-w-2xl leading-relaxed opacity-90">
               {t('verifySub')}
             </p>
          </div>
       </div>
       
       <div className="p-10 md:p-14 grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { 
              step: '00', 
              title: t('step0Title'), 
              desc: t('step0Desc'), 
              status: hasAcceptedLegal,
              icon: 'fa-gavel',
              action: 'Review Legal Terms',
              onClick: () => setIsLegalModalOpen(true)
            },
            { 
              step: '01', 
              title: t('step1Title'), 
              desc: t('step1Desc'), 
              status: isProfileComplete,
              icon: 'fa-address-card',
              action: 'Complete Profile below'
            },
            { 
              step: '02', 
              title: t('step2Title'), 
              desc: t('step2Desc'), 
              status: isVaultAuthorized,
              icon: 'fa-cloud-arrow-up',
              action: 'Upload to Identity Vault'
            },
            { 
              step: '03', 
              title: t('step3Title'), 
              desc: t('step3Desc'), 
              status: isSignatureSecured,
              icon: 'fa-file-signature',
              action: 'Initialize Signature'
            }
          ].map((step, i) => (
            <div key={i} className={`flex flex-col h-full group ${!step.status ? 'opacity-100' : 'opacity-60'}`}>
               <div className="flex items-center justify-between mb-6">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${step.status ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-400 border border-gray-100'}`}>
                    {step.status ? <><i className="fas fa-check-circle mr-2"></i> Authorized</> : `Step ${step.step}`}
                  </span>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${step.status ? 'bg-emerald-500 text-white' : 'bg-blue-50 text-blue-600'}`}>
                    <i className={`fas ${step.icon}`}></i>
                  </div>
               </div>
               <h3 className="text-xl font-black text-gray-900 tracking-tight mb-2 uppercase">{step.title}</h3>
               <p className="text-gray-500 text-sm font-medium leading-relaxed flex-grow">{step.desc}</p>
               {!step.status && (
                 <button 
                  onClick={step.onClick}
                  className="mt-8 pt-6 border-t border-gray-50 flex items-center gap-3 text-blue-600 font-black text-[10px] uppercase tracking-widest animate-pulse w-full text-left"
                 >
                    <i className="fas fa-arrow-down"></i>
                    {step.action}
                 </button>
               )}
            </div>
          ))}
       </div>

       <div className="px-10 py-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
             <i className="fas fa-circle-info text-blue-600"></i>
             <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Legal Identity Compliance: E-IDAS & CNDP Protocol v2.4</p>
          </div>
          {hasAcceptedLegal && isProfileComplete && isVaultAuthorized && isSignatureSecured && (
            <Link to={l('/cars')} className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/20 active:scale-95">
              Protocol Complete — Browse Fleet <i className="fas fa-arrow-right ml-2"></i>
            </Link>
          )}
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-['Inter'] py-12 pt-[120px] md:pt-[160px] relative overflow-x-hidden">
      <div className="fixed top-24 right-8 z-[1000] flex flex-col gap-4 w-full max-sm pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className={`pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-2xl shadow-xl border backdrop-blur-xl animate-fade-in-right ${n.type === 'success' ? 'bg-emerald-600/90 text-white border-emerald-500' : n.type === 'error' ? 'bg-rose-600/90 text-white border-rose-500' : 'bg-blue-600/90 text-white border-blue-500'}`}>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
              <i className={`fas ${n.type === 'success' ? 'fa-check' : n.type === 'error' ? 'fa-exclamation' : 'fa-info'}`}></i>
            </div>
            <p className="text-[11px] font-black uppercase tracking-widest leading-relaxed">{n.message}</p>
            <button onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} className="ml-auto text-white/50 hover:text-white transition-colors"><i className="fas fa-times text-[10px]"></i></button>
          </div>
        ))}
      </div>

      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept="image/*,.pdf" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6" data-aos="fade-down">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">My Workspace</h1>
            <p className="text-gray-500 font-medium mt-1">Authorized Session for {user.full_name}.</p>
          </div>
          <div className="flex items-center gap-4">
             <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border backdrop-blur-sm ${tenant?.verified ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-amber-50 border-amber-100 text-amber-700'}`}>
                <i className={`fas ${tenant?.verified ? 'fa-check-circle' : 'fa-clock'} text-lg`}></i>
                <div className="text-left">
                   <p className="text-[10px] font-black uppercase tracking-widest leading-none">Status</p>
                   <p className="text-sm font-black">{tenant?.verified ? 'Verified Account' : 'Pending Approval'}</p>
                </div>
             </div>
          </div>
        </div>

        {reservations.length === 0 && <VerificationProtocol />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden" data-aos="fade-up">
              <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase">Rental History</h2>
                <span className="bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full">{reservations.length} Records</span>
              </div>
              <div className="p-8">
                {reservations.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <i className="fas fa-calendar-alt text-gray-300 text-2xl"></i>
                    </div>
                    <p className="text-gray-400 font-bold mb-6">No reservations found in your history.</p>
                    <Link to={l('/cars')} className="inline-flex items-center px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg">
                      Browse Fleet <i className="fas fa-arrow-right ml-2"></i>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reservations.map(res => {
                      const priceObj = formatPrice(res.total_price);
                      return (
                        <div key={res.id} className="group p-6 rounded-3xl border border-gray-100 flex flex-col sm:flex-row items-center gap-6 hover:bg-blue-50/30 transition-all">
                          <div className="w-24 h-18 rounded-2xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0">
                            <img src={res.cars?.image_url} className="w-full h-full object-cover" alt="" />
                          </div>
                          <div className="flex-grow text-center sm:text-left">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{res.cars?.marque}</p>
                            <p className="font-black text-gray-900 text-lg leading-none mb-2">{res.cars?.modele}</p>
                            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-medium text-gray-400">
                               <span className="flex items-center gap-1.5"><i className="fas fa-calendar-day"></i> {res.start_date}</span>
                               <span className="text-gray-200">|</span>
                               <span className="flex items-center gap-1.5"><i className="fas fa-clock"></i> {res.end_date}</span>
                            </div>
                          </div>
                          <div className="text-center sm:text-right flex flex-col items-center sm:items-end gap-3">
                            <p className="font-black text-gray-900 text-xl tracking-tighter">{priceObj.value} {priceObj.symbol}</p>
                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${res.status === 'CONFIRMED' || res.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : res.status === 'CANCELLED' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                              {res.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden" data-aos="fade-up" data-aos-delay="100">
              <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/30">
                <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase">Identity Credentials</h2>
                <p className="text-xs text-gray-400 font-medium mt-1 uppercase tracking-tighter">Ensure your data is accurate and up to date.</p>
              </div>
              <div className="p-8">
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Phone Contact</label>
                      <div className="relative"><i className="fas fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="tel" value={profileForm.phone} onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})} className="w-full pl-11 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition font-bold text-sm" placeholder="+212 6..." />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">License Expiry</label>
                      <div className="relative"><i className="fas fa-calendar-times absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="date" value={profileForm.license_expiry} onChange={(e) => setProfileForm({...profileForm, license_expiry: e.target.value})} className="w-full pl-11 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition font-bold text-sm" />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Residential Address</label>
                      <div className="relative"><i className="fas fa-map-marker-alt absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="text" value={profileForm.address} onChange={(e) => setProfileForm({...profileForm, address: e.target.value})} className="w-full pl-11 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition font-bold text-sm" placeholder="Full Address" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">Driver License ID</label>
                      <div className="relative"><i className="fas fa-id-badge absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="text" value={profileForm.driver_license_number} onChange={(e) => setProfileForm({...profileForm, driver_license_number: e.target.value})} className="w-full pl-11 pr-4 py-4 rounded-2xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition font-bold text-sm" placeholder="ID Number" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-4"><button type="submit" disabled={updatingProfile} className="w-full md:w-auto px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-600 transition shadow-xl disabled:opacity-50">{updatingProfile ? <i className="fas fa-circle-notch fa-spin"></i> : 'Update Registry Data'}</button></div>
                </form>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-8">
            {/* Identity Vault Section: Only show if tenant is NOT verified */}
            {!tenant?.verified && (
              <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden" data-aos="fade-left">
                <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/30">
                  <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase">Identity Vault</h2>
                  <p className="text-xs text-gray-400 font-medium mt-1 uppercase tracking-tighter">Official Document Verification Hub.</p>
                </div>
                <div className="p-8 space-y-4">
                  {!hasAcceptedLegal && (
                    <div className="p-6 bg-rose-50 border border-rose-100 rounded-3xl text-center mb-4">
                       <i className="fas fa-lock text-rose-500 text-2xl mb-4"></i>
                       <p className="text-[11px] font-black text-rose-700 uppercase tracking-widest">Legal readiness protocol required before uploads.</p>
                    </div>
                  )}
                  {[
                      { id: 'ID_CARD', label: 'Identity Card (CIN)', icon: 'fa-id-card' },
                      { id: 'ID_PASSPORT', label: 'Passport (International)', icon: 'fa-passport' },
                      { id: 'LICENSE', label: 'Driver License', icon: 'fa-id-badge' },
                      { id: 'SIGNATURE', label: 'Digital Signature', icon: 'fa-signature', required: true }
                  ].map(item => {
                    const uploadedDoc = getDocStatus(item.id);
                    const isSignature = item.id === 'SIGNATURE';
                    const isDisabled = !hasAcceptedLegal;
                    
                    return (
                      <div key={item.id} className={`p-5 rounded-3xl border transition-all ${uploadedDoc ? 'bg-emerald-50/50 border-emerald-100' : (item.required ? 'bg-rose-50/30 border-rose-100' : 'bg-gray-50 border-gray-100')} ${isDisabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${uploadedDoc ? 'bg-white text-emerald-600' : (item.required ? 'bg-white text-rose-500' : 'bg-white text-gray-400')}`}>
                              <i className={`fas ${item.icon}`}></i>
                            </div>
                            <div>
                              <p className="font-black text-gray-900 text-xs">{item.label}</p>
                              <p className={`text-[9px] font-black uppercase tracking-widest ${uploadedDoc ? 'text-emerald-600' : (item.required ? 'text-rose-500' : 'text-gray-400')}`}>
                                {uploadedDoc ? `ID: #${uploadedDoc.id}` : (item.required ? 'Required' : 'Pending')}
                              </p>
                            </div>
                          </div>
                          {uploadedDoc && <i className="fas fa-check-circle text-emerald-500"></i>}
                        </div>
                        
                        {!uploadedDoc && (
                          <button 
                            disabled={!!uploading || isDisabled}
                            onClick={() => isSignature ? setIsSignModalOpen(true) : triggerUpload(item.id)}
                            className={`w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition border ${
                              item.required 
                              ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700' 
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-blue-600 hover:text-white'
                            }`}
                          >
                            {uploading === item.id ? <i className="fas fa-spinner fa-spin"></i> : <><i className={`fas ${isSignature ? 'fa-pen-nib' : 'fa-upload'} mr-2`}></i> {isSignature ? 'Initialize Signature' : 'Upload Document'}</>}
                          </button>
                        )}
                        
                        {uploadedDoc && (
                          <div className="flex flex-col gap-3">
                             <div className="flex gap-2">
                               <a href={uploadedDoc.file_url} target="_blank" rel="noreferrer" className="flex-grow py-3 bg-white border border-emerald-100 rounded-xl text-center text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:bg-emerald-600 hover:text-white transition"><i className="fas fa-eye mr-2"></i> {isSignature ? 'View Signature' : 'View Document'}</a>
                               {isSignature && <button onClick={() => setIsSignModalOpen(true)} className="w-12 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-400 hover:text-blue-600 transition" title="Update Signature"><i className="fas fa-redo"></i></button>}
                             </div>
                             <p className="text-[9px] font-mono text-gray-400 text-center uppercase tracking-tighter">Registry Stamp: {new Date(uploadedDoc.uploaded_at).toLocaleString()}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="bg-blue-600 rounded-[32px] p-8 text-white shadow-2xl shadow-blue-500/20 relative overflow-hidden" data-aos="zoom-in">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <i className="fas fa-headset text-4xl mb-6 opacity-40"></i>
              <h3 className="text-xl font-black mb-3 leading-tight tracking-tight uppercase">Technical Support</h3>
              <p className="text-blue-50 text-xs leading-relaxed opacity-80 mb-8 uppercase tracking-tight">Experiencing difficulties with verification? Our support node is active 24/7.</p>
              <Link to={l('/contact')} className="inline-block w-full py-4 bg-white text-blue-600 rounded-2xl text-center font-black text-xs uppercase tracking-widest shadow-lg hover:bg-gray-50 transition">Open Support Ticket</Link>
            </div>
          </div>
        </div>
      </div>

      {/* LEGAL READINESS MODAL */}
      {isLegalModalOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-2xl" onClick={() => setIsLegalModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-4xl max-h-[85vh] rounded-[48px] shadow-3xl overflow-hidden flex flex-col animate-fade-in-up border border-gray-100">
             <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20"><i className="fas fa-gavel"></i></div>
                  <div>
                    <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-1">Mandatory Charter</h3>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">{t('legalBasisTitle')}</h2>
                  </div>
                </div>
                <button onClick={() => setIsLegalModalOpen(false)} className="w-12 h-12 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all"><i className="fas fa-times"></i></button>
             </div>
             
             <div className="flex-grow overflow-y-auto p-12 no-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {[
                    { icon: 'fa-user-clock', title: 'Age Criteria', text: t('legalAge') },
                    { icon: 'fa-users', title: 'Additional Drivers', text: t('legalDrivers') },
                    { icon: 'fa-hourglass-start', title: 'Rental Pulse', text: t('legalDuration') },
                    { icon: 'fa-calendar-check', title: 'Extensions', text: t('legalExtensions') },
                    { icon: 'fa-shield-halved', title: 'Insurance Node', text: t('legalInsurance') },
                    { icon: 'fa-money-bill-wave', title: 'Payment Settlement', text: t('legalPayment') },
                    { icon: 'fa-vault', title: 'Security Deposit', text: t('legalDeposit') },
                    { icon: 'fa-road', title: 'Mileage Radius', text: t('legalMileage') },
                    { icon: 'fa-landmark', title: 'Jurisdiction', text: t('legalJurisdiction') },
                    { icon: 'fa-file-signature', title: 'Registry', text: 'Documents must be verified through the Identity Vault before vehicle induction.' }
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-5 items-start">
                       <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 text-sm border border-blue-100 shadow-sm"><i className={`fas ${item.icon}`}></i></div>
                       <div>
                          <h4 className="font-black text-gray-900 text-xs uppercase tracking-widest mb-1.5">{item.title}</h4>
                          <p className="text-gray-500 text-[11px] font-medium leading-relaxed uppercase tracking-tighter">{item.text}</p>
                       </div>
                    </div>
                  ))}
                </div>
             </div>

             <div className="p-10 bg-gray-50 border-t border-gray-100">
                <button 
                  onClick={handleAcceptLegal}
                  className="w-full py-6 bg-blue-600 text-white rounded-[28px] font-black text-sm uppercase tracking-[0.4em] hover:bg-blue-700 transition shadow-2xl shadow-blue-500/20 active:scale-[0.98]"
                >
                  {t('acceptLegal')}
                </button>
                <p className="mt-6 text-center text-[9px] font-black text-gray-400 uppercase tracking-widest opacity-60">Legal Identity Compliance Protocol v2.4 — Authorized by ADV MAROC LUXURY CAR S.A.R.L.</p>
             </div>
          </div>
        </div>
      )}

      {/* SIGNATURE STUDIO MODAL */}
      {isSignModalOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-gray-950/40 backdrop-blur-xl" onClick={() => setIsSignModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-2xl rounded-[48px] shadow-3xl overflow-hidden animate-fade-in-up">
             <div className="p-10 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-2">Legal Authentication</h3>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Signature Studio</h2>
                </div>
                <button onClick={() => setIsSignModalOpen(false)} className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"><i className="fas fa-times"></i></button>
             </div>
             <div className="p-10 bg-gray-50 flex flex-col items-center">
                <div className="relative w-full aspect-[2/1] bg-white rounded-[32px] border-2 border-dashed border-gray-200 shadow-inner overflow-hidden group">
                   <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none"><i className="fas fa-signature text-[120px]"></i></div>
                   <canvas ref={canvasRef} onMouseDown={startDrawing} onMouseUp={stopDrawing} onMouseMove={draw} onMouseOut={stopDrawing} onTouchStart={startDrawing} onTouchEnd={stopDrawing} onTouchMove={draw} className="w-full h-full cursor-crosshair touch-none" />
                   <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-black text-gray-300 uppercase tracking-[0.3em] pointer-events-none">Authenticate with Signature</p>
                </div>
                <div className="mt-10 flex gap-6 w-full">
                   <button onClick={clearSignature} className="flex-grow py-5 bg-white border border-gray-100 rounded-[24px] font-black text-[10px] text-gray-400 uppercase tracking-widest hover:text-rose-600 transition">Clear Studio</button>
                   <button onClick={saveSignature} disabled={!!uploading} className="flex-grow py-5 bg-gray-900 text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition shadow-xl disabled:opacity-50">{uploading === 'SIGNATURE' ? <i className="fas fa-spinner fa-spin"></i> : 'Secure & Authorize'}</button>
                </div>
             </div>
             <div className="p-10 bg-white">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0"><i className="fas fa-shield-alt"></i></div>
                  <p className="text-[11px] font-medium text-gray-400 leading-relaxed uppercase tracking-tighter">By submitting this digital signature, you authorize ADV MAROC LUXURY CAR to apply this identifier to your official rental contracts. This digital record is stored securely in your Identity Vault.</p>
                </div>
             </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse-slow { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.8; transform: scale(0.98); } }
        .animate-pulse-slow { animation: pulse-slow 3s infinite ease-in-out; }
      `}</style>
    </div>
  );
};

export default TenantDashboard;
