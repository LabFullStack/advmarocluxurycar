import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { useLanguage } from '../App';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Welcome to Adv Maroc Luxury Car. I am your digital concierge. How can I assist you with your Agadir mobility requirements today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { lang } = useLanguage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: {
          systemInstruction: `
            You are the "ADV MAROC LUXURY CAR Digital Assistant", a professional concierge for a premium car rental agency in Agadir, Morocco.
            Tone: Formal, helpful, efficient, and elite.
            Language: ${lang === 'FR' ? 'French' : 'English'}.
            Key Information:
            - Fleet: High-end 2025 models (Kia Sportage, Dacia Duster, etc.).
            - Requirements: Age 20-70, Driver's license held for 2+ years.
            - Services: Airport delivery (Al-Massira), 24/7 support, VIP chauffeur.
            - Booking: Users can book via the website "Registry" or WhatsApp.
            - Location: Based in Agadir, Morocco.
            Respond concisely. If you don't know something, offer to connect them to the WhatsApp concierge.
          `,
          temperature: 0.7,
        },
      });

      const aiText = response.text || "I apologize, our sync node is experiencing latency. Please reach out via WhatsApp for immediate assistance.";
      setMessages(prev => [...prev, { role: 'assistant', content: aiText }]);
    } catch (error) {
      console.error("AI Node Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Our digital systems are currently under maintenance. Please contact us via phone for urgent bookings." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-8 left-8 z-[110] font-['Inter']">
      {/* CHAT WINDOW */}
      <div 
        className={`absolute bottom-20 left-0 w-[320px] sm:w-[380px] bg-white rounded-[32px] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.3)] border border-gray-100 overflow-hidden transition-all duration-500 transform origin-bottom-left ${
          isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-75 opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-6 bg-gray-950 text-white flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center relative">
                 <i className="fas fa-robot text-sm"></i>
                 <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-gray-950"></div>
              </div>
              <div>
                 <h4 className="text-xs font-black uppercase tracking-widest">AI Concierge</h4>
                 <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-tighter">Online & Ready</p>
              </div>
           </div>
           <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white transition-colors">
              <i className="fas fa-times"></i>
           </button>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="h-[350px] overflow-y-auto p-6 space-y-6 bg-gray-50/50 no-scrollbar"
        >
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-[13px] font-medium leading-relaxed shadow-sm ${
                msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-700 border border-gray-100 rounded-bl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-bl-none flex gap-1">
                 <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                 <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-3">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your inquiry..."
            className="flex-grow bg-gray-50 border-none rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          <button 
            type="submit"
            disabled={isTyping}
            className="w-11 h-11 bg-gray-900 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all shadow-lg active:scale-90 disabled:opacity-50"
          >
            <i className="fas fa-paper-plane text-xs"></i>
          </button>
        </form>
      </div>

      {/* FLOATING BUTTON */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-4 bg-gray-950 text-white pl-6 pr-4 py-4 rounded-full shadow-2xl hover:bg-blue-600 transition-all duration-500 active:scale-95 border border-white/10"
      >
        <span className="text-[10px] font-black uppercase tracking-[0.3em] whitespace-nowrap">Online Chat</span>
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-blue-600 transition-colors">
          <i className={`fas ${isOpen ? 'fa-times' : 'fa-headset'} text-sm`}></i>
        </div>
        <div className="absolute top-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-4 border-gray-950 animate-pulse"></div>
      </button>
    </div>
  );
};

export default ChatWidget;