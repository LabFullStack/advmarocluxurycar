
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  items: FAQItem[];
}

const FAQ: React.FC = () => {
  const [activeItem, setActiveItem] = useState<string | null>(null);

  const categories: FAQCategory[] = [
    {
      title: "The ADV MAROC LUXURY CAR Ecosystem",
      items: [
        {
          question: "What differentiates ADV MAROC LUXURY CAR from standard rental services?",
          answer: "ADV MAROC LUXURY CAR is a premium SaaS-integrated mobility platform. Unlike traditional agencies, we offer 100% digital verification, real-time asset tracking, and a curated fleet of the latest luxury models specifically for the Kingdom's elite travelers and corporate executives."
        },
        {
          question: "Where is ADV MAROC LUXURY CAR available within Morocco?",
          answer: "Our operations cover all 12 regions of the Kingdom. From the business hubs of Casablanca and Tangier to the luxury retreats of Marrakech and the coastal stretches of Dakhla, our concierge service ensures your vehicle is delivered exactly where you need it."
        }
      ]
    },
    {
      title: "Asset Acquisition & Booking",
      items: [
        {
          question: "How long does the digital verification process take?",
          answer: "Our proprietary AI-driven verification engine processes documents in an average of 2.4 minutes. Once your ID and license are verified, they are stored in our secure vault for instant future bookings."
        },
        {
          question: "Can I request delivery to Mohammed V International Airport?",
          answer: "Absolutely. We specialize in VIP airport transfers. Your vehicle will be waiting at the terminal exit, handled by a professional concierge, ensuring you move from flight to driver's seat in minutes."
        }
      ]
    },
    {
      title: "Digital Security & Verification",
      items: [
        {
          question: "Is my personal data encrypted?",
          answer: "Yes. Every document uploaded to ADV MAROC LUXURY CAR is protected with 256-bit AES encryption. We adhere strictly to Moroccan CNDP regulations and international data privacy standards to ensure your identity remains private."
        },
        {
          question: "What documents are required for foreign nationals?",
          answer: "International visitors require a valid passport, an international driving permit (if their national license is not in Latin script), and a verified payment method. All can be scanned and uploaded directly through the app."
        }
      ]
    },
    {
      title: "Financials & Logistics",
      items: [
        {
          question: "Are there any hidden service fees?",
          answer: "Transparency is a core ADV MAROC LUXURY CAR value. The price quoted on the platform is the final price. This includes premium insurance, basic concierge fees, and all regional taxes."
        },
        {
          question: "What is the policy regarding security deposits?",
          answer: "A security deposit (caution) is required for all rentals to ensure asset integrity. This is processed as a temporary hold on your credit card and is automatically released within 48 hours of the vehicle's return and inspection."
        }
      ]
    }
  ];

  const toggleItem = (q: string) => {
    setActiveItem(activeItem === q ? null : q);
  };

  return (
    <div className="bg-[#030405] min-h-screen font-['Inter']">
      {/* Dynamic Header Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-blue-600/5 blur-[120px] rounded-full -top-24 -left-24"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-xl mb-8">
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Resource Center</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter mb-6">
            FREQUENTLY ASKED <br />
            <span className="text-blue-500 italic">QUESTIONS</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg font-medium">
            Everything you need to know about the Kingdom's most advanced mobility platform.
          </p>
        </div>
      </section>

      {/* FAQ Categories & Items */}
      <section className="max-w-4xl mx-auto px-6 pb-32">
        <div className="space-y-16">
          {categories.map((category, catIdx) => (
            <div key={catIdx} data-aos="fade-up" data-aos-delay={catIdx * 100}>
              <h2 className="text-xs font-black text-blue-500 uppercase tracking-[0.5em] mb-8 border-b border-white/5 pb-4">
                {category.title}
              </h2>
              
              <div className="space-y-4">
                {category.items.map((item, itemIdx) => (
                  <div 
                    key={itemIdx}
                    className={`group border rounded-[32px] transition-all duration-500 ${
                      activeItem === item.question 
                      ? 'bg-white/5 border-white/10' 
                      : 'bg-transparent border-white/5 hover:border-white/10'
                    }`}
                  >
                    <button 
                      onClick={() => toggleItem(item.question)}
                      className="w-full px-8 py-7 flex items-center justify-between text-left"
                    >
                      <span className={`text-lg font-bold transition-colors ${
                        activeItem === item.question ? 'text-white' : 'text-gray-400 group-hover:text-white'
                      }`}>
                        {item.question}
                      </span>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        activeItem === item.question ? 'bg-blue-600 text-white rotate-45' : 'bg-white/5 text-gray-50'
                      }`}>
                        <i className="fas fa-plus text-xs"></i>
                      </div>
                    </button>
                    
                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
                      activeItem === item.question ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                      <div className="px-8 pb-8 text-gray-400 leading-relaxed font-medium">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Support CTA */}
        <div className="mt-32 p-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-[48px] text-center shadow-2xl shadow-blue-500/20 relative overflow-hidden" data-aos="zoom-in">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <h3 className="text-3xl font-black text-white mb-4 tracking-tighter">Still have questions?</h3>
          <p className="text-blue-100 mb-10 max-w-xl mx-auto opacity-80 font-medium leading-relaxed">
            Our luxury concierge team is available 24/7 to handle specific requests, corporate inquiries, or technical support.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link 
              to="/contact" 
              className="px-10 py-5 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all shadow-xl"
            >
              Contact Support
            </Link>
            <a 
              href="tel:+212522000000" 
              className="px-10 py-5 bg-blue-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-900 transition-all border border-blue-400/20"
            >
              Call Concierge
            </a>
          </div>
        </div>
      </section>

      {/* Aesthetic Grain Overlay */}
      <div className="absolute inset-0 pointer-events-none z-30 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>
  );
};

export default FAQ;
