import React from 'react';
import { Link } from 'react-router-dom';

const Privacy: React.FC = () => {
  return (
    <div className="bg-white min-h-screen pt-[120px] md:pt-[160px]">
      {/* Header Section */}
      <div className="bg-gray-950 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/5 mix-blend-overlay"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6">Privacy Policy</h1>
          <p className="text-gray-400 font-medium uppercase tracking-[0.3em] text-xs">Protecting Your Digital Identity</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="prose prose-blue max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <i className="fas fa-shield-halved text-blue-600"></i>
              Data Collection
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              To provide our premium rental service, ADV MAROC LUXURY CAR collects specific personal information, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 mb-4">
              <li>Contact details (Name, email, phone number).</li>
              <li>Verification documents (Copies of driving licenses and IDs).</li>
              <li>Payment information (Processed via encrypted 256-bit gateways).</li>
              <li>Location data (For vehicle delivery and logistics).</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <i className="fas fa-eye text-blue-600"></i>
              How We Use Your Data
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Your data is utilized strictly for:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 mb-4">
              <li>Processing and confirming your vehicle reservations.</li>
              <li>Verifying legal eligibility for vehicle operation.</li>
              <li>Communicating critical updates regarding your rental.</li>
              <li>Improving our SaaS platform's performance and UX.</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <i className="fas fa-lock text-blue-600"></i>
              Security Measures
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              ADV MAROC LUXURY CAR employs industry-standard security protocols. All document uploads are stored in an encrypted vault, and access is strictly limited to authorized verification personnel. We never sell your personal data to third parties.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-4">
              <i className="fas fa-user-check text-blue-600"></i>
              Your Rights
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Under Moroccan Data Protection Laws (CNDP), you have the right to access, rectify, or request the deletion of your personal data. You can manage your preferences directly through your Tenant Dashboard or by contacting our Data Protection Officer.
            </p>
          </section>

          <div className="mt-16 bg-blue-600 rounded-[40px] p-12 text-white text-center shadow-2xl shadow-blue-200">
            <h3 className="text-2xl font-black mb-4">Trust is Our Core Value</h3>
            <p className="text-blue-100 max-w-xl mx-auto mb-8 opacity-80">
              We are committed to maintaining the highest standards of data privacy. Your journey with us is not just about luxury, but also about peace of mind.
            </p>
            <Link to="/contact" className="inline-block px-10 py-4 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition">
              Inquire About Privacy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;