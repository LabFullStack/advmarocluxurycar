
import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { User } from './types';
import { authService } from './lib/auth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CarsListing from './pages/CarsListing';
import CarDetails from './pages/CarDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import PasswordReset from './pages/PasswordReset';
import About from './pages/About';
import Favorites from './pages/Favorites';
import TenantDashboard from './pages/TenantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';
import Sitemap from './pages/Sitemap';
import Conditions from './pages/Conditions';
import Privacy from './pages/Privacy';
import FAQ from './pages/FAQ';
import VIPReservation from './pages/VIPReservation';

// --- CONSTANTS ---
export const WHATSAPP_NUMBER = '212663077070';
export const BRAND_NAME = 'ADVMAROCLUXURYCAR';

export const handleWhatsAppInquiry = (message: string) => {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
};

// --- CURRENCY CONTEXT ---
type Currency = 'MAD' | 'EUR';
interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (madValue: number) => { value: string; symbol: string };
}
const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);
export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
};

// --- LANGUAGE CONTEXT ---
type Language = 'EN' | 'FR';
interface LanguageContextType {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
  l: (path: string) => string; 
}
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};

// --- FAVORITES CONTEXT ---
const STORAGE_KEY = 'ADVMAROCLUXURYCAR_favorites_v1';
interface FavoritesContextType {
  favoriteIds: number[];
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
}
export const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setFavoriteIds(parsed);
      } catch (e) {
        console.error("Failed to parse favorites", e);
      }
    }
  }, []);

  const toggleFavorite = useCallback((id: number) => {
    setFavoriteIds(prev => {
      const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: number) => favoriteIds.includes(id), [favoriteIds]);

  return (
    <FavoritesContext.Provider value={{ favoriteIds, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

const translations: Record<Language, Record<string, string>> = {
  EN: {
    home: 'Home',
    fleet: 'Fleet',
    about: 'About',
    favorites: 'Favorites',
    faq: 'FAQ',
    contact: 'Contact',
    login: 'Login',
    bookNow: 'Book Now',
    myPortal: 'My Portal',
    economy: 'Economy',
    suv: 'SUV',
    luxury: 'Luxury',
    automatic: 'Automatic',
    support247: '24/7 Support',
    securePayments: 'Secure Payments',
    heroH1: 'DRIVAMA: ELITE DIGITAL FLEET.',
    heroSub: 'Experience the next generation of premium car rental in Agadir. 100% digital verification, real-time logistics, and a curated luxury fleet at your fingertips.',
    pickupDate: 'Pickup Date',
    returnDate: 'Return Date',
    pickupTime: 'Time',
    searchFleet: 'Search Fleet',
    noHiddenFees: 'No Hidden Fees',
    secure3D: 'Secure Payments',
    trustedBy: 'Verified Assets',
    airportDelivery: 'Airport Delivery',
    importantInfo: 'Important Info',
    infoModalTitle: 'Important Information',
    infoDriverReq: 'Driver Requirements',
    infoPickupItems: 'To pick up the vehicle, you will need:',
    infoId: 'Passport or ID',
    infoLicense: 'Driver’s License',
    infoCreditCard: 'Credit Card',
    infoDepositTitle: 'Security Deposit',
    infoDepositValue: '16,000.00 MAD',
    infoDepositDesc: 'A refundable deposit will be pre-authorized. Debit cards and cash are not accepted.',
    infoAcceptedCards: 'Accepted Cards',
    infoFranchiseTitle: 'Franchise',
    infoFranchiseDesc: 'Standard insurance excess applies to all rentals.',
    infoMileageTitle: 'Mileage',
    infoMileageDesc: 'Unlimited distance available for your journey.',
    unlimitedKm: 'Unlimited kilometers',
    close: 'Close',
    loginToBookTitle: 'Authentication Required',
    loginToBookMsg: 'To maintain the integrity of our fleet, we require all guests to authenticate before securing a reservation.',
    loginToBookCTA: 'Verification Protocol',
    loginToFavTitle: 'Member Vault',
    loginToFavMsg: 'Your selection of favorites is managed within your secure member vault.',
    loginToFavCTA: 'Access Vault',
    forgotPassword: 'Forgot Password?',
    resetPassword: 'Reset Password',
    noFavorites: 'You have no favorites yet',
    favoritesTitle: 'My Favorites',
    reservationSuccessNotify: "Reservation secured! Visit your dashboard below to complete verification.",
    verifyTitle: 'Verification Protocol',
    verifySub: 'Welcome to DRIVAMA. Please complete your digital profile verification.',
    step0Title: 'Legal Readiness',
    step0Desc: 'Accept the mandatory Rental Legal Basis.',
    step1Title: 'Registry Sync',
    step1Desc: 'Complete your contact information.',
    step2Title: 'Asset Authorization',
    step2Desc: 'Upload your ID and License.',
    step3Title: 'Digital Identity',
    step3Desc: 'Secure your digital signature.',
    legalBasisTitle: 'Legal Basis',
    legalAge: 'Age: 20-70 years.',
    legalDrivers: 'Additional Drivers: Must be present.',
    legalDuration: 'Duration: Min 48 hours.',
    legalExtensions: 'Extensions: Agency must notify.',
    legalInsurance: 'Insurance: Police report required.',
    legalPayment: 'Payment: On delivery.',
    legalDeposit: 'Deposit: Mandatory.',
    legalMileage: 'Mileage: 300km/day limit.',
    legalJurisdiction: 'Jurisdiction: Agadir courts.',
    acceptLegal: 'I accept the Rental Terms',
    vipTitle: 'VIP Concierge',
    vipSubtitle: 'Bespoke Mobility',
    vipHeroCTA: 'VIP Concierge'
  },
  FR: {
    home: 'Accueil',
    fleet: 'Flotte',
    about: 'À Propos',
    favorites: 'Favoris',
    faq: 'Aide',
    contact: 'Contact',
    login: 'Connexion',
    bookNow: 'Réserver',
    myPortal: 'Mon Portail',
    economy: 'Éco',
    suv: 'SUV',
    luxury: 'Luxe',
    automatic: 'Auto',
    support247: 'Support 24/7',
    securePayments: 'Paiements Sécurisés',
    heroH1: 'DRIVAMA : FLOTTE DIGITALE D\'ÉLITE.',
    heroSub: 'Découvrez la nouvelle génération de location premium à Agadir. Vérification 100% digitale et flotte de luxe exclusive.',
    pickupDate: 'Date de départ',
    returnDate: 'Date de retour',
    pickupTime: 'Heure',
    searchFleet: 'Rechercher',
    noHiddenFees: 'Sans Frais Cachés',
    secure3D: 'Paiement Sécurisé',
    trustedBy: 'Actifs Vérifiés',
    airportDelivery: 'Livraison Aéroport',
    importantInfo: 'Infos importantes',
    infoModalTitle: 'Infos importantes',
    infoDriverReq: 'Exigences conducteur',
    infoPickupItems: 'Éléments requis :',
    infoId: 'Passeport ou CIN',
    infoLicense: 'Permis de conduire',
    infoCreditCard: 'Carte de crédit',
    infoDepositTitle: 'Dépôt de garantie',
    infoDepositValue: '16.000,00 MAD',
    infoDepositDesc: 'Un dépôt remboursable sera pré-autorisé.',
    infoAcceptedCards: 'Cartes acceptées',
    infoFranchiseTitle: 'Franchise',
    infoFranchiseDesc: 'La franchise d\'assurance standard s\'applique.',
    infoMileageTitle: 'Kilométrage',
    infoMileageDesc: 'Distance illimitée comprise.',
    unlimitedKm: 'Kilométrage illimité',
    close: 'Fermer',
    loginToBookTitle: 'Authentification Requise',
    loginToBookMsg: 'Afin de maintenir l\'intégrité de notre flotte, nous exigeons que tous les clients s\'authentifient.',
    loginToBookCTA: 'Vérification',
    loginToFavTitle: 'Espace Membre',
    loginToFavMsg: 'Vos favoris sont gérés dans votre espace sécurisé.',
    loginToFavCTA: 'Accéder',
    forgotPassword: 'Mot de passe oublié ?',
    resetPassword: 'Réinitialiser',
    noFavorites: 'Aucun favori',
    favoritesTitle: 'Mes Favoris',
    reservationSuccessNotify: "Réservation confirmée ! Visitez votre tableau de bord pour la vérification.",
    verifyTitle: 'Protocole de Vérification',
    verifySub: 'Bienvenue chez DRIVAMA. Veuillez compléter votre profil.',
    step0Title: 'État Juridique',
    step0Desc: 'Acceptez les bases juridiques de location.',
    step1Title: 'Sync Registre',
    step1Desc: 'Complétez vos coordonnées.',
    step2Title: 'Autorisation d\'Actifs',
    step2Desc: 'Téléchargez votre CIN et Permis.',
    step3Title: 'Identité Digitale',
    step3Desc: 'Sécurisez votre signature.',
    legalBasisTitle: 'Base Juridique',
    legalAge: 'Âge : 20-70 ans.',
    legalDrivers: 'Conducteurs : Présence requise.',
    legalDuration: 'Durée : Min 48 heures.',
    legalExtensions: 'Prolongations : Agence doit notifier.',
    legalInsurance: 'Assurance : PV requis.',
    legalPayment: 'Paiement : À la livraison.',
    legalDeposit: 'Caution : Obligatoire.',
    legalMileage: 'Kilométrage : 300km/jour.',
    legalJurisdiction: 'Jurisdiction : Tribunaux d’Agadir.',
    acceptLegal: 'J’accepte les conditions',
    vipTitle: 'Conciergerie VIP',
    vipSubtitle: 'Mobilité Sur Mesure',
    vipHeroCTA: 'Conciergerie VIP'
  }
};

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const { lang, setLang, t, l } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const pathParts = location.pathname.split('/');
    const urlLang = pathParts[1]?.toUpperCase();
    if (urlLang === 'FR' || urlLang === 'EN') {
      if (urlLang !== lang) setLang(urlLang as Language);
    } else if (location.pathname === '/' || location.pathname === '') {
      navigate('/en', { replace: true });
    }
  }, [location.pathname, lang, setLang, navigate]);

  useEffect(() => {
    const initAuth = async () => {
      const currentUser = await authService.verifySession();
      setUser(currentUser);
      setIsInitializing(false);
    };
    initAuth();
  }, []);

  const handleLogout = () => {
    authService.clearSession();
    setUser(null);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#030405] flex flex-col items-center justify-center">
        <div className="w-20 h-20 border-t-2 border-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="flex-grow">
        <Routes>
          <Route path="/:lang/*">
            <Route index element={<Home user={user} />} />
            <Route path="home" element={<Home user={user} />} />
            <Route path="cars" element={<CarsListing user={user} />} />
            <Route path="cars/:model/:marque" element={<CarDetails user={user} />} />
            <Route path="vip" element={<VIPReservation />} />
            <Route path="about" element={<About />} />
            <Route path="favorites" element={<Favorites user={user} />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login onLogin={setUser} />} />
            <Route path="register" element={<Register />} />
            <Route path="password-reset" element={<PasswordReset />} />
            <Route path="sitemap" element={<Sitemap />} />
            <Route path="conditions" element={<Conditions />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="faq" element={<FAQ />} />
            <Route 
              path="dashboard" 
              element={user ? (user.role === 'ADMIN' ? <AdminDashboard user={user} /> : <TenantDashboard user={user} />) : <Navigate to={`/${lang.toLowerCase()}/login`} />} 
            />
            <Route path="*" element={<Navigate to="home" replace />} />
          </Route>
          <Route path="/" element={<Navigate to="/en" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  const [currency, setCurrency] = useState<Currency>('MAD');
  const [lang, setLang] = useState<Language>('EN');

  const EXCHANGE_RATE = 11;
  const formatPrice = (madValue: number) => {
    if (currency === 'EUR') {
      return { 
        value: (madValue / EXCHANGE_RATE).toLocaleString(undefined, { maximumFractionDigits: 0 }), 
        symbol: '€' 
      };
    }
    return { value: madValue.toLocaleString(), symbol: 'MAD' };
  };

  const t = (key: string) => translations[lang][key] || key;
  const l = (path: string) => {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    return `/${lang.toLowerCase()}/${cleanPath}`;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, l }}>
      <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
        <FavoritesProvider>
          <HashRouter>
            <AppContent />
          </HashRouter>
        </FavoritesProvider>
      </CurrencyContext.Provider>
    </LanguageContext.Provider>
  );
};

export default App;
