
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=2000',
    h1: 'Drive Your Dreams with ADV MAROC LUXURY CAR',
    h2: 'The most prestigious car rental service in Morocco. 4K Quality Vehicles.',
  },
  {
    image: 'https://images.unsplash.com/photo-1542362567-b055002b91f4?auto=format&fit=crop&q=80&w=2000',
    h1: 'Luxury Meets Performance',
    h2: 'Experience the thrill of the world\'s most powerful engines.',
  },
  {
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=2000',
    h1: 'Rent the Impossible',
    h2: 'Exclusive access to rare supercars and luxury SUVs.',
  },
  {
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=2000',
    h1: 'Unmatched Excellence',
    h2: 'Seamless booking, impeccable service, unforgettable memories.',
  },
  {
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=2000',
    h1: 'Redefining Travel Standards',
    h2: 'Your journey deserves the ultimate comfort and safety.',
  },
];

const HeroSlider: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[85vh] overflow-hidden bg-black">
      {slides.map((slide, index) => (
        <div 
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === current ? 'opacity-100' : 'opacity-0'}`}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center scale-105 transition-transform duration-[6000ms] ease-linear"
            style={{ backgroundImage: `url(${slide.image})`, transform: index === current ? 'scale(1)' : 'scale(1.1)' }}
          >
            <div className="absolute inset-0 bg-black/40" />
          </div>
          <div className="relative h-full flex items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl text-white">
              <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight leading-tight animate-fade-in-up">
                {slide.h1}
              </h1>
              <p className="text-xl md:text-2xl mb-10 text-gray-100 leading-relaxed font-light opacity-90">
                {slide.h2}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/en/cars" className="flex items-center px-8 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-2xl shadow-blue-500/30 transform hover:-translate-y-1">
                  <i className="fas fa-car mr-2"></i> View Fleet
                </Link>
                <Link to="/en/register" className="flex items-center px-8 py-4 bg-white text-gray-900 rounded-xl font-bold hover:bg-gray-100 transition shadow-xl transform hover:-translate-y-1">
                  <i className="fas fa-id-card mr-2"></i> Join ADV MAROC LUXURY CAR
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-3">
        {slides.map((_, i) => (
          <button 
            key={i} 
            onClick={() => setCurrent(i)}
            className={`w-12 h-1.5 rounded-full transition-all duration-300 ${i === current ? 'bg-blue-600 w-16' : 'bg-white/50 hover:bg-white'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
