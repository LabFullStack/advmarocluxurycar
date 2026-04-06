import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';

const Sitemap: React.FC = () => {
  const { l } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-[160px] md:pt-[200px]">
      <h1 className="text-4xl font-black mb-12">Sitemap</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
              <h2 className="text-xl font-bold mb-6 text-blue-600">Main Navigation</h2>
              <ul className="space-y-4">
                  <li><Link to={l('/home')} className="text-gray-600 hover:text-blue-600 font-medium">Home Page</Link></li>
                  <li><Link to={l('/cars')} className="text-gray-600 hover:text-blue-600 font-medium">Browse All Cars</Link></li>
                  <li><Link to={l('/contact')} className="text-gray-600 hover:text-blue-600 font-medium">Contact Us</Link></li>
                  <li><Link to={l('/login')} className="text-gray-600 hover:text-blue-600 font-medium">Customer Login</Link></li>
                  <li><Link to={l('/register')} className="text-gray-600 hover:text-blue-600 font-medium">New User Registration</Link></li>
              </ul>
          </div>
          <div>
              <h2 className="text-xl font-bold mb-6 text-blue-600">User Dashboard</h2>
              <ul className="space-y-4">
                  <li><Link to={l('/dashboard')} className="text-gray-600 hover:text-blue-600 font-medium">Tenant Panel</Link></li>
                  <li><Link to={l('/dashboard')} className="text-gray-600 hover:text-blue-600 font-medium">Reservation Management</Link></li>
                  <li><Link to={l('/dashboard')} className="text-gray-600 hover:text-blue-600 font-medium">Document Uploads</Link></li>
                  <li><Link to={l('/dashboard')} className="text-gray-600 hover:text-blue-600 font-medium">Contract Archive</Link></li>
              </ul>
          </div>
          <div>
              <h2 className="text-xl font-bold mb-6 text-blue-600">Legal & Support</h2>
              <ul className="space-y-4">
                  <li><Link to={l('/faq')} className="text-gray-600 hover:text-blue-600 font-medium">Frequently Asked Questions</Link></li>
                  <li><Link to={l('/conditions')} className="text-gray-600 hover:text-blue-600 font-medium">Terms of Service</Link></li>
                  <li><Link to={l('/privacy')} className="text-gray-600 hover:text-blue-600 font-medium">Privacy Policy</Link></li>
              </ul>
          </div>
      </div>
    </div>
  );
};

export default Sitemap;