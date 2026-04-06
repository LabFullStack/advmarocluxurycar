import React, { useState } from 'react';
import emailjs from 'https://esm.sh/@emailjs/browser';

const Contact: React.FC = () => {
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    reason: '',
    subject: '',
    message: ''
  });

  const [status, setStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [isMapOpen, setIsMapOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('SUBMITTING');

    const SERVICE_ID = 'service_5f7cqt8'; 
    const TEMPLATE_ID = 'template_9vxamfj';
    const PUBLIC_KEY = 'fPeyCheeatrU0dnL8';

    const templateParams = {
      from_name: formState.fullName,
      from_email: formState.email,
      phone: formState.phone,
      message: formState.message,
      to_name: 'ADV MAROC LUXURY CAR Support'
    };

    try {
      const result = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      if (result.status === 200) {
        setStatus('SUCCESS');
        setFormState({ fullName: '', email: '', phone: '', reason: '', subject: '', message: '' });
      } else {
        throw new Error('EmailJS Error');
      }
    } catch (err) {
      console.error('EmailJS Failure:', err);
      setStatus('ERROR');
    }
  };

  return (
    <div className="bg-white min-h-screen font-['Inter'] relative overflow-x-hidden">
      {/* 1. Page Header */}
      <section className="relative py-24 bg-gray-950 overflow-hidden text-center">
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div data-aos="fade-down">
            <h2 className="text-blue-500 font-black uppercase tracking-[0.5em] text-[10px] mb-6">Concierge Desk</h2>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-8 uppercase">CONTACT US</h1>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg font-light leading-relaxed">
              We’re here to facilitate your journey. Reach out for bespoke bookings, technical support, or global partnerships.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Contact Grid */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
          
          <div className="lg:col-span-7" data-aos="fade-right">
            <div className="bg-white rounded-[40px] p-8 md:p-12 border border-gray-100 shadow-xl">
              <div className="mb-12">
                <h3 className="text-3xl font-black text-gray-900 tracking-tighter mb-4">Official Inquiry</h3>
                <p className="text-gray-500 font-medium">Our concierge team routes requests with high priority.</p>
              </div>

              {status === 'SUCCESS' ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8">
                    <i className="fas fa-check text-xl"></i>
                  </div>
                  <h4 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">Message Received</h4>
                  <button onClick={() => setStatus('IDLE')} className="text-blue-600 font-black uppercase text-xs tracking-widest">Send Another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input type="text" required placeholder="Full Name" value={formState.fullName} onChange={(e) => setFormState({...formState, fullName: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 outline-none font-semibold text-sm transition-all" />
                    <input type="email" required placeholder="Email Address" value={formState.email} onChange={(e) => setFormState({...formState, email: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 outline-none font-semibold text-sm transition-all" />
                  </div>
                  <textarea rows={6} required placeholder="Message Details..." value={formState.message} onChange={(e) => setFormState({...formState, message: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 outline-none font-semibold text-sm transition-all resize-none"></textarea>
                  <button type="submit" disabled={status === 'SUBMITTING'} className="w-full py-5 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-[0.2em] hover:bg-blue-700 transition shadow-xl shadow-blue-500/10">
                    {status === 'SUBMITTING' ? 'TRANSMITTING...' : 'SEND MESSAGE'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-12" data-aos="fade-left">
            <div className="space-y-10">
              {[
                { title: "Direct Support", info: "+212 6 63 07 70 70", sub: "24/7 Concierge", icon: "fa-phone" },
                { title: "Email Node", info: "advmaroc.luxurycar@outlook.com", sub: "Global Response", icon: "fa-envelope" },
                { title: "Agadir Terminal", info: "Residence Yasmine, Bloc B1 N° 41 QI", sub: "Main Hub", icon: "fa-location-dot" }
              ].map((item, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <i className={`fas ${item.icon}`}></i>
                  </div>
                  <div>
                    <h4 className="text-gray-900 font-black tracking-tight mb-1 uppercase text-sm">{item.title}</h4>
                    <p className="text-gray-900 font-bold">{item.info}</p>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-widest">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <button onClick={() => setIsMapOpen(true)} className="w-full py-5 border-2 border-gray-100 text-gray-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition">
              Launch Interactive Map
            </button>
          </div>
        </div>
      </section>

      {/* GOOGLE MAP MODAL */}
      {isMapOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-fade-in">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-md" onClick={() => setIsMapOpen(false)}></div>
          <div className="relative bg-white w-full max-w-5xl h-[80vh] rounded-[40px] shadow-3xl overflow-hidden flex flex-col">
            <div className="p-6 flex justify-between items-center border-b border-gray-100 bg-white">
               <span className="font-black uppercase tracking-widest text-[10px] text-gray-400">Agadir HQ Terminal Location</span>
               <button onClick={() => setIsMapOpen(false)} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"><i className="fas fa-times text-lg"></i></button>
            </div>
            <div className="flex-grow">
               <iframe 
                 src="https://maps.google.com/maps?q=30.418357463420413,-9.5767444023855&z=17&output=embed" 
                 width="100%" 
                 height="100%" 
                 style={{ border: 0 }} 
                 allowFullScreen={true} 
                 loading="lazy" 
                 referrerPolicy="no-referrer-when-downgrade"
               ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contact;