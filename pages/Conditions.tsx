import React from 'react';
import { Link } from 'react-router-dom';

const Conditions: React.FC = () => {
  return (
    <div className="bg-white min-h-screen pt-[120px] md:pt-[160px]">
      {/* Header Section */}
      <div className="bg-gray-950 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/5 mix-blend-overlay"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6">Terms of Service</h1>
          <p className="text-gray-400 font-medium uppercase tracking-[0.3em] text-xs">Last Updated: May 2024</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="prose prose-blue max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">01</span>
              Agreement to Terms
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              By accessing or using the ADV MAROC LUXURY CAR platform, you agree to be bound by these Terms of Service and all applicable laws and regulations in the Kingdom of Morocco. These terms constitute a legally binding agreement between you and ADV MAROC LUXURY CAR regarding your use of our premium vehicle rental services.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">02</span>
              User Eligibility
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              To rent a vehicle through ADV MAROC LUXURY CAR, you must:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 mb-4">
              <li>Be at least 21 years of age (25 for high-performance supercars).</li>
              <li>Possess a valid Moroccan or International driving license held for at least 2 years.</li>
              <li>Provide valid identification (CIN for Moroccans, Passport for international visitors).</li>
              <li>Maintain a verified profile on our digital platform.</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">03</span>
              Booking and Payments
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              All reservations are subject to availability and verification of documentation. Rental rates are calculated per 24-hour period. A security deposit (caution) is required for every rental, the amount of which varies based on the vehicle category. Payments must be settled via our secure digital gateway or approved corporate accounts.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">04</span>
              Insurance and Liability
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our fleet is covered by comprehensive insurance. However, the tenant remains liable for the deductible (franchise) amount in case of an at-fault accident or theft. Specific "Zero-Deductible" packages are available for purchase during the booking process.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">05</span>
              Prohibited Use
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Vehicles must not be used:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 mb-4">
              <li>For racing, off-roading (unless specified for 4x4 vehicles), or illegal activities.</li>
              <li>To transport more passengers than the vehicle's legal capacity.</li>
              <li>By any driver not explicitly authorized in the digital rental agreement.</li>
              <li>To transport hazardous or prohibited materials.</li>
            </ul>
          </section>

          <div className="mt-16 p-8 bg-gray-50 rounded-[32px] border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <p className="font-black text-gray-900 mb-1">Questions about our terms?</p>
              <p className="text-sm text-gray-500">Our legal team is here to provide clarity.</p>
            </div>
            <Link to="/en/contact" className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Conditions;