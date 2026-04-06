
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { User, Car, Tenant, Document, Reservation, ReservationStatus, CarStatus } from '../types';
import { useCurrency } from '../App';

interface AdminDashboardProps {
  user: User;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface GlobalStats {
  totalCars: number;
  availableCars: number;
  totalReservations: number;
  activeReservations: number;
  totalTenants: number;
  totalRevenue: number;
}

const ITEMS_PER_PAGE = 4;

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState('cars');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { formatPrice } = useCurrency();
  
  const [stats, setStats] = useState<GlobalStats>({
    totalCars: 0,
    availableCars: 0,
    totalReservations: 0,
    activeReservations: 0,
    totalTenants: 0,
    totalRevenue: 0
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // --- CAR ADVANCED FILTERS ---
  const [carCategoryFilter, setCarCategoryFilter] = useState<string>('ALL');
  const [carFuelFilter, setCarFuelFilter] = useState<string>('ALL');
  const [carTransmissionFilter, setCarTransmissionFilter] = useState<string>('ALL');
  const [carStatusFilter, setCarStatusFilter] = useState<string>('ALL');

  // --- OTHER FILTERS ---
  const [tenantStatusFilter, setTenantStatusFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING'>('ALL');
  const [resStatusFilter, setResStatusFilter] = useState<'ALL' | ReservationStatus>('ALL');
  
  const [isCarModalOpen, setIsCarModalOpen] = useState(false);
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [isViewTenantOpen, setIsViewTenantOpen] = useState(false);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: number; type: 'car' | 'tenant' | 'reservation' } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // VIEW & EDIT STATES
  const [viewingTenant, setViewingTenant] = useState<Tenant | null>(null);
  const [tenantDocs, setTenantDocs] = useState<Document[]>([]);
  const [tenantReservations, setTenantReservations] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  const [editingReservation, setEditingReservation] = useState<any | null>(null);
  const [resEditStatus, setResEditStatus] = useState<ReservationStatus>('PENDING');
  const [resEditStart, setResEditStart] = useState('');
  const [resEditEnd, setResEditEnd] = useState('');
  const [resEditPrice, setResEditPrice] = useState(0);

  // --- FORM STATES ---
  const [editingCar, setEditingCar] = useState<Partial<Car> | null>(null);
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);

  const [editingTenant, setEditingTenant] = useState<Partial<Tenant> | null>(null);

  const notify = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const fetchGlobalStats = async () => {
    try {
      const [carsRes, resRes, tenantsRes] = await Promise.all([
        supabase.from('cars').select('status'),
        supabase.from('reservations').select('status, total_price'),
        supabase.from('tenants').select('id', { count: 'exact' })
      ]);

      if (carsRes.data && resRes.data) {
        const totalRev = resRes.data.reduce((acc, curr) => acc + (curr.total_price || 0), 0);
        setStats({
          totalCars: carsRes.data.length,
          availableCars: carsRes.data.filter(c => c.status === 'AVAILABLE').length,
          totalReservations: resRes.data.length,
          activeReservations: resRes.data.filter(r => r.status === 'PENDING' || r.status === 'CONFIRMED').length,
          totalTenants: tenantsRes.count || 0,
          totalRevenue: totalRev
        });
      }
    } catch (e) {
      console.error("Stats fetch error:", e);
    }
  };

  const fetchData = async (table: string) => {
    setLoading(true);
    try {
      let query;
      if (table === 'reservations') {
        query = supabase.from('reservations').select('*, cars(*), tenants(*)');
      } else if (table === 'tenants') {
        query = supabase.from('tenants').select('*');
      } else {
        query = supabase.from('cars').select('*');
      }

      const { data: tableData, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      setData(tableData || []);
      fetchGlobalStats();
    } catch (e: any) {
      notify('error', 'Sync Failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab]);

  const uploadToDrivama = async (file: File, path: string): Promise<string> => {
    const { error: uploadError } = await supabase.storage.from('drivama').upload(path, file as any, { upsert: true, cacheControl: '3600' });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from('drivama').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleMainFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMainImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setMainImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setGalleryFiles(prev => [...prev, ...files]);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => setGalleryPreviews(prev => [...prev, reader.result as string]);
        reader.readAsDataURL(file);
      });
    }
  };

  const removeGalleryFile = (index: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingGalleryImage = (url: string) => {
    setExistingGallery(prev => prev.filter(u => u !== url));
  };

  // --- ASSET ACTIONS ---
  const handleOpenCarForm = (car?: Car) => {
    setEditingCar(car || {
      matricule: '', marque: '', modele: '', fuel_type: 'Diesel', transmission: 'Automatic', 
      category: 'Economy', seats: 5, luggage: 2, year: new Date().getFullYear(), daily_price: 350, status: 'AVAILABLE'
    });
    setMainImagePreview(car?.image_url || null);
    setMainImageFile(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setExistingGallery(car?.image_urls || []);
    setIsCarModalOpen(true);
  };

  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCar) return;
    if (!editingCar.matricule || !editingCar.marque || !editingCar.modele) {
        notify('error', 'Identification fields are mandatory.');
        return;
    }
    setIsSubmitting(true);
    try {
      let finalImageUrl = editingCar.image_url || '';
      if (mainImageFile) {
        const path = `fleet/${Date.now()}_main_${mainImageFile.name.replace(/\s+/g, '_')}`;
        finalImageUrl = await uploadToDrivama(mainImageFile, path);
      }
      const newGalleryUrls = await Promise.all(galleryFiles.map(file => {
        const path = `fleet/${Date.now()}_gallery_${file.name.replace(/\s+/g, '_')}`;
        return uploadToDrivama(file, path);
      }));
      const finalGallery = [...existingGallery, ...newGalleryUrls];
      const carData = { 
        matricule: editingCar.matricule, marque: editingCar.marque, modele: editingCar.modele, 
        image_url: finalImageUrl, image_urls: finalGallery, fuel_type: editingCar.fuel_type, 
        transmission: editingCar.transmission, category: editingCar.category, seats: editingCar.seats, 
        luggage: editingCar.luggage, year: editingCar.year, daily_price: editingCar.daily_price, status: editingCar.status
      };
      const { error } = editingCar.id 
        ? await supabase.from('cars').update(carData).eq('id', editingCar.id)
        : await supabase.from('cars').insert([carData]);
      if (error) throw error;
      notify('success', `Fleet Asset Synchronized Successfully.`);
      setIsCarModalOpen(false);
      fetchData('cars');
    } catch (err: any) { notify('error', err.message); }
    finally { setIsSubmitting(false); }
  };

  // --- TENANT ACTIONS ---
  const handleOpenTenantForm = (tenant?: Tenant) => {
    setEditingTenant(tenant || {
      first_name: '', last_name: '', email: '', phone: '', address: '', 
      driver_license_number: '', license_expiry: '', verified: false
    });
    setIsTenantModalOpen(true);
  };

  const handleSaveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;
    setIsSubmitting(true);
    try {
      const payload = {
        first_name: editingTenant.first_name,
        last_name: editingTenant.last_name,
        email: editingTenant.email,
        phone: editingTenant.phone,
        address: editingTenant.address,
        driver_license_number: editingTenant.driver_license_number,
        license_expiry: editingTenant.license_expiry,
        verified: editingTenant.verified
      };
      const { error } = editingTenant.id 
        ? await supabase.from('tenants').update(payload).eq('id', editingTenant.id)
        : await supabase.from('tenants').insert([payload]);
      if (error) throw error;
      notify('success', `Member Profile Synchronized.`);
      setIsTenantModalOpen(false);
      fetchData('tenants');
    } catch (err: any) { notify('error', err.message); }
    finally { setIsSubmitting(false); }
  };

  const handleOpenTenantView = async (tenant: Tenant) => {
    setViewingTenant(tenant);
    setIsViewTenantOpen(true);
    setLoadingDocs(true);
    try {
      const [docsRes, resRes] = await Promise.all([
        supabase.from('documents').select('*').eq('belongs_to_id', tenant.id).eq('belongs_to_type', 'TENANT'),
        supabase.from('reservations').select('*, cars(*)').eq('tenant_id', tenant.id).order('created_at', { ascending: false })
      ]);
      setTenantDocs(docsRes.data || []);
      setTenantReservations(resRes.data || []);
    } catch (err) { console.error(err); } 
    finally { setLoadingDocs(false); }
  };

  const toggleTenantVerification = async (tenant: Tenant) => {
    const newStatus = !tenant.verified;
    try {
      const { error } = await supabase.from('tenants').update({ verified: newStatus }).eq('id', tenant.id);
      if (error) throw error;
      notify('success', `Verification ${newStatus ? 'Authorized' : 'Suspended'} for ${tenant.first_name}.`);
      setViewingTenant({ ...tenant, verified: newStatus });
      fetchData('tenants');
    } catch (err: any) {
      notify('error', err.message);
    }
  };

  // --- RESERVATION ACTIONS ---
  const handleOpenReservationModal = (res: any) => {
    setEditingReservation(res);
    setResEditStatus(res.status);
    setResEditStart(res.start_date);
    setResEditEnd(res.end_date);
    setResEditPrice(res.total_price);
    setIsReservationModalOpen(true);
  };

  useEffect(() => {
    if (editingReservation && resEditStart && resEditEnd) {
      const diff = Math.ceil((new Date(resEditEnd).getTime() - new Date(resEditStart).getTime()) / (1000 * 3600 * 24)) + 1;
      const dailyPrice = editingReservation.cars?.daily_price || 0;
      setResEditPrice(Math.max(diff * dailyPrice, dailyPrice));
    }
  }, [resEditStart, resEditEnd, editingReservation]);

  const handleSaveReservationUpdate = async () => {
    if (!editingReservation) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('reservations')
        .update({
          status: resEditStatus,
          start_date: resEditStart,
          end_date: resEditEnd,
          total_price: resEditPrice
        })
        .eq('id', editingReservation.id);

      if (error) throw error;
      notify('success', `Reservation #${editingReservation.id} Synchronized.`);
      setIsReservationModalOpen(false);
      fetchData('reservations');
    } catch (err: any) {
      notify('error', 'Update Failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (id: number, type: 'car' | 'tenant' | 'reservation') => {
    setItemToDelete({ id, type });
    setIsConfirmDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsSubmitting(true);
    try {
      const table = itemToDelete.type === 'car' ? 'cars' : itemToDelete.type === 'tenant' ? 'tenants' : 'reservations';
      const { error } = await supabase.from(table).delete().eq('id', itemToDelete.id);
      if (error) throw error;
      notify('success', `${itemToDelete.type.toUpperCase()} Expunged.`);
      setIsConfirmDeleteOpen(false);
      fetchData(activeTab);
    } catch (e: any) { notify('error', e.message); }
    finally { setIsSubmitting(false); setItemToDelete(null); }
  };

  const filteredData = useMemo(() => {
    let result = data;
    
    if (activeTab === 'cars') {
      if (carCategoryFilter !== 'ALL') result = result.filter(c => c.category === carCategoryFilter);
      if (carFuelFilter !== 'ALL') result = result.filter(c => c.fuel_type === carFuelFilter);
      if (carTransmissionFilter !== 'ALL') result = result.filter(c => c.transmission === carTransmissionFilter);
      if (carStatusFilter !== 'ALL') result = result.filter(c => c.status === carStatusFilter);
    } else if (activeTab === 'tenants') {
      if (tenantStatusFilter === 'VERIFIED') result = result.filter(t => t.verified);
      if (tenantStatusFilter === 'PENDING') result = result.filter(t => !t.verified);
    } else if (activeTab === 'reservations') {
      if (resStatusFilter !== 'ALL') result = result.filter(r => r.status === resStatusFilter);
    }

    if (!searchTerm) return result;
    const lowerSearch = searchTerm.toLowerCase();
    return result.filter(item => {
      if (activeTab === 'cars') return item.marque.toLowerCase().includes(lowerSearch) || item.modele.toLowerCase().includes(lowerSearch) || item.matricule.toLowerCase().includes(lowerSearch);
      if (activeTab === 'tenants') return (item.first_name?.toLowerCase() || '').includes(lowerSearch) || (item.last_name?.toLowerCase() || '').includes(lowerSearch) || (item.email?.toLowerCase() || '').includes(lowerSearch);
      if (activeTab === 'reservations') return (item.tenants?.first_name?.toLowerCase() || '').includes(lowerSearch) || (item.tenants?.last_name?.toLowerCase() || '').includes(lowerSearch) || (item.cars?.modele?.toLowerCase() || '').includes(lowerSearch);
      return true;
    });
  }, [data, searchTerm, activeTab, carCategoryFilter, carFuelFilter, carTransmissionFilter, carStatusFilter, tenantStatusFilter, resStatusFilter]);

  // RESET PAGE WHEN FILTERS CHANGE
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, carCategoryFilter, carFuelFilter, carTransmissionFilter, carStatusFilter, tenantStatusFilter, resStatusFilter]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);

  const resetFilters = () => {
    setCarCategoryFilter('ALL');
    setCarFuelFilter('ALL');
    setCarTransmissionFilter('ALL');
    setCarStatusFilter('ALL');
    setTenantStatusFilter('ALL');
    setResStatusFilter('ALL');
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] p-8 pt-32 font-['Inter'] relative overflow-x-hidden">
      
      <div className="fixed top-24 right-8 z-[1000] flex flex-col gap-4 w-80 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className={`pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-2xl shadow-xl border backdrop-blur-xl animate-fade-in-right ${n.type === 'success' ? 'bg-emerald-600/90 text-white border-emerald-500' : n.type === 'error' ? 'bg-rose-600/90 text-white border-rose-500' : 'bg-blue-600/90 text-white border-blue-500'}`}>
            <i className={`fas ${n.type === 'success' ? 'fa-check' : n.type === 'error' ? 'fa-exclamation-triangle' : 'fa-info'} text-sm`}></i>
            <p className="text-[11px] font-black uppercase tracking-widest leading-relaxed flex-grow">{n.message}</p>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div data-aos="fade-right">
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">Admin Workspace</h1>
            <p className="text-gray-400 font-medium text-sm tracking-tight mt-2 italic">Drivama Central Command Node.</p>
          </div>
          <div className="flex gap-4" data-aos="fade-left">
            {activeTab === 'cars' && (
              <button onClick={() => handleOpenCarForm()} className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition shadow-xl shadow-blue-500/10 active:scale-95">
                <i className="fas fa-plus mr-2"></i> Register New Asset
              </button>
            )}
            {activeTab === 'tenants' && (
              <button onClick={() => handleOpenTenantForm()} className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition shadow-xl shadow-emerald-500/10 active:scale-95">
                <i className="fas fa-user-plus mr-2"></i> Create Manual Member
              </button>
            )}
          </div>
        </div>

        {/* STATS TILES */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12" data-aos="fade-up">
          {[
            { label: 'Active Fleet', val: stats.totalCars, icon: 'fa-car-side', color: 'text-blue-600' },
            { label: 'Available', val: stats.availableCars, icon: 'fa-check-circle', color: 'text-emerald-500' },
            { label: 'Total Members', val: stats.totalTenants, icon: 'fa-users', color: 'text-gray-900' },
            { label: 'Yield Volume', val: `${stats.totalRevenue.toLocaleString()} MAD`, icon: 'fa-coins', color: 'text-amber-500' }
          ].map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex flex-col justify-between group hover:border-blue-200 transition-colors">
              <div className="flex items-center gap-4 mb-4">
                 <div className={`w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                   <i className={`fas ${stat.icon}`}></i>
                 </div>
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
              </div>
              <p className="text-3xl font-black text-gray-900 tracking-tighter">{stat.val}</p>
            </div>
          ))}
        </div>

        {/* REGISTRY TABLE SECTION */}
        <div className="bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden min-h-[600px] flex flex-col" data-aos="fade-up">
          
          {/* TAB NAVIGATION & SEARCH */}
          <div className="px-10 py-8 border-b border-gray-50 bg-gray-50/20">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex gap-10">
                {['cars', 'tenants', 'reservations'].map(tab => (
                  <button 
                    key={tab} 
                    onClick={() => { setActiveTab(tab); resetFilters(); }} 
                    className={`text-[10px] font-black uppercase tracking-[0.4em] pb-3 transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {tab}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-600 rounded-full"></div>}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4 flex-grow max-w-2xl">
                <div className="relative w-full">
                  <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"></i>
                  <input 
                    type="text" 
                    placeholder={`Search ${activeTab} registry...`} 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-gray-100 text-[11px] font-black uppercase tracking-widest focus:ring-4 focus:ring-blue-100 outline-none transition shadow-sm" 
                  />
                </div>
                <button 
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border ${showAdvancedFilters ? 'bg-blue-600 text-white border-blue-600 shadow-xl' : 'bg-white text-gray-400 border-gray-100 hover:bg-gray-50'}`}
                  title="Advanced Filters"
                >
                  <i className="fas fa-filter text-sm"></i>
                </button>
              </div>
            </div>

            {/* ADVANCED FILTERS PANEL */}
            {showAdvancedFilters && (
              <div className="mt-8 pt-8 border-t border-gray-50 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {activeTab === 'cars' && (
                    <>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Asset Category</label>
                        <select 
                          value={carCategoryFilter} 
                          onChange={e => setCarCategoryFilter(e.target.value)}
                          className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                        >
                          <option value="ALL">ALL CATEGORIES</option>
                          <option value="Economy">ECONOMY</option>
                          <option value="SUV">SUV</option>
                          <option value="Luxury">LUXURY</option>
                          <option value="Sports">SPORTS</option>
                          <option value="Business">BUSINESS</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Propulsion</label>
                        <select 
                          value={carFuelFilter} 
                          onChange={e => setCarFuelFilter(e.target.value)}
                          className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                        >
                          <option value="ALL">ALL FUEL TYPES</option>
                          <option value="Diesel">DIESEL</option>
                          <option value="Essence">ESSENCE</option>
                          <option value="Electric">ELECTRIC</option>
                          <option value="Hybrid">HYBRID</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Transmission</label>
                        <select 
                          value={carTransmissionFilter} 
                          onChange={e => setCarTransmissionFilter(e.target.value)}
                          className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                        >
                          <option value="ALL">ALL TRANSMISSIONS</option>
                          <option value="Automatic">AUTOMATIC</option>
                          <option value="Manual">MANUAL</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Fleet Status</label>
                        <select 
                          value={carStatusFilter} 
                          onChange={e => setCarStatusFilter(e.target.value)}
                          className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                        >
                          <option value="ALL">ALL STATUSES</option>
                          <option value="AVAILABLE">AVAILABLE</option>
                          <option value="RESERVED">RESERVED</option>
                          <option value="RENTED">RENTED</option>
                          <option value="MAINTENANCE">MAINTENANCE</option>
                        </select>
                      </div>
                    </>
                  )}

                  {activeTab === 'tenants' && (
                    <div className="lg:col-span-1 space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Registry State</label>
                      <select 
                        value={tenantStatusFilter} 
                        onChange={e => setTenantStatusFilter(e.target.value as any)}
                        className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                      >
                        <option value="ALL">ALL MEMBERS</option>
                        <option value="VERIFIED">VERIFIED ACTIVE</option>
                        <option value="PENDING">PENDING REVIEW</option>
                      </select>
                    </div>
                  )}

                  {activeTab === 'reservations' && (
                    <div className="lg:col-span-1 space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Transaction Status</label>
                      <select 
                        value={resStatusFilter} 
                        onChange={e => setResStatusFilter(e.target.value as any)}
                        className="w-full p-4 rounded-xl bg-white border border-gray-100 text-[11px] font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
                      >
                        <option value="ALL">ALL TRANSACTIONS</option>
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="CANCELLED">CANCELLED</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex justify-end">
                   <button onClick={resetFilters} className="text-[9px] font-black text-blue-600 uppercase tracking-[0.3em] hover:text-blue-800 transition flex items-center gap-2">
                     <i className="fas fa-undo"></i> Reset Parameters
                   </button>
                </div>
              </div>
            )}
          </div>

          <div className="p-10 flex-grow">
            {loading ? (
              <div className="py-20 text-center"><i className="fas fa-circle-notch fa-spin text-4xl text-blue-600 mb-4"></i><p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing Registry...</p></div>
            ) : paginatedData.length === 0 ? (
              <div className="py-20 text-center bg-gray-50/50 rounded-[32px] border border-dashed border-gray-100">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                   <i className="fas fa-database text-gray-200 text-xl"></i>
                </div>
                <p className="font-black text-xs uppercase tracking-widest text-gray-400">No matching records found for active parameters</p>
                <button onClick={resetFilters} className="mt-6 text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-200">Clear All Search Nodes</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-50">
                      <th className="pb-8 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Identifier</th>
                      <th className="pb-8 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Contextual Data</th>
                      <th className="pb-8 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Registry Status</th>
                      <th className="pb-8 px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {paginatedData.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="py-8 px-4">
                          <div className="flex items-center gap-5">
                            {activeTab === 'cars' && (
                              <>
                                <img src={item.image_url} className="w-16 h-12 rounded-xl object-cover bg-gray-100 shadow-sm border border-white" />
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="font-black text-gray-900 text-sm tracking-tight uppercase leading-none">{item.marque} {item.modele}</p>
                                    <span className="text-[8px] font-black px-2 py-0.5 bg-gray-100 rounded text-gray-400 uppercase">{item.category}</span>
                                  </div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.matricule}</p>
                                </div>
                              </>
                            )}
                            {activeTab === 'tenants' && (
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs border border-blue-100 uppercase">{item.first_name?.[0]}{item.last_name?.[0]}</div>
                                <div>
                                  <p className="font-black text-gray-900 text-sm tracking-tight uppercase leading-none mb-1.5">{item.first_name} {item.last_name}</p>
                                  <p className="text-[10px] font-bold text-gray-400 tracking-tight italic opacity-70">{item.email}</p>
                                </div>
                              </div>
                            )}
                            {activeTab === 'reservations' && (
                               <div>
                                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1.5">ID: #{item.id}</p>
                                  <div className="flex items-center gap-3">
                                     <p className="text-xs font-black text-gray-900 uppercase tracking-tight">{item.start_date} <i className="fas fa-arrow-right mx-2 text-[10px] text-gray-300"></i> {item.end_date}</p>
                                  </div>
                               </div>
                            )}
                          </div>
                        </td>
                        <td className="py-8 px-4">
                          {activeTab === 'cars' && (
                            <div className="flex gap-2">
                               <span className="px-3 py-1 bg-gray-50 rounded-lg text-[9px] font-black uppercase text-gray-500 border border-gray-100 flex items-center gap-2">
                                 <i className="fas fa-gas-pump opacity-40"></i> {item.fuel_type}
                               </span>
                               <span className="px-3 py-1 bg-blue-50 rounded-lg text-[9px] font-black uppercase text-blue-600 border border-blue-100">
                                 {item.daily_price} MAD
                               </span>
                            </div>
                          )}
                          {activeTab === 'tenants' && <p className="text-[10px] font-black uppercase text-gray-900 tracking-widest">{item.phone || 'NO CONTACT'}</p>}
                          {activeTab === 'reservations' && (
                             <div className="flex items-center gap-4">
                                <img src={item.cars?.image_url} className="w-10 h-7 rounded bg-gray-100 object-cover border border-gray-100" />
                                <div>
                                   <p className="text-[10px] font-black text-gray-900 uppercase">{item.cars?.modele}</p>
                                   <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{item.tenants?.first_name} {item.tenants?.last_name}</p>
                                </div>
                             </div>
                          )}
                        </td>
                        <td className="py-8 px-4">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${
                            (item.status === 'AVAILABLE' || item.status === 'CONFIRMED' || item.verified) 
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                              : (item.status === 'CANCELLED' || item.status === 'MAINTENANCE') ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                            {activeTab === 'tenants' ? (item.verified ? 'Verified' : 'Pending') : item.status}
                          </span>
                        </td>
                        <td className="py-8 px-4 text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                            {activeTab === 'tenants' && (
                                <button onClick={() => handleOpenTenantView(item)} className="w-10 h-10 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-emerald-600 transition-colors shadow-sm"><i className="fas fa-eye"></i></button>
                            )}
                            <button onClick={() => {
                              if (activeTab === 'cars') handleOpenCarForm(item);
                              else if (activeTab === 'reservations') handleOpenReservationModal(item);
                              else if (activeTab === 'tenants') handleOpenTenantForm(item);
                            }} className="w-10 h-10 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-blue-600 transition-colors shadow-sm"><i className="fas fa-edit"></i></button>
                            <button onClick={() => confirmDelete(item.id, activeTab === 'cars' ? 'car' : activeTab === 'tenants' ? 'tenant' : 'reservation')} className="w-10 h-10 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-rose-600 transition-colors shadow-sm"><i className="fas fa-trash-alt"></i></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PROFESSIONAL PAGINATION CONTROLS */}
          {!loading && filteredData.length > 0 && (
            <div className="px-10 py-8 border-t border-gray-50 bg-gray-50/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Showing <span className="text-gray-900">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="text-gray-900">{Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)}</span> of <span className="text-gray-900">{filteredData.length}</span> {activeTab}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-100 transition disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-gray-100"
                >
                  <i className="fas fa-chevron-left text-xs"></i>
                </button>
                <div className="flex items-center gap-2 px-4 h-12 bg-white border border-gray-100 rounded-xl">
                  <span className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Page</span>
                  <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-black">{currentPage}</span>
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">of {totalPages}</span>
                </div>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-100 transition disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-gray-100"
                >
                  <i className="fas fa-chevron-right text-xs"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ASSET FORM MODAL */}
      {isCarModalOpen && editingCar && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsCarModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-[48px] shadow-3xl flex flex-col border border-white/20 animate-fade-in-up">
            <div className="px-12 py-8 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl">
                  <i className="fas fa-car-side text-xl"></i>
                </div>
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">{editingCar.id ? 'Edit Fleet Asset' : 'Register New Asset'}</h2>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mt-2">Logistics Synchronization Node</p>
                </div>
              </div>
              <button disabled={isSubmitting} onClick={() => setIsCarModalOpen(false)} className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all"><i className="fas fa-times"></i></button>
            </div>
            <div className="flex-grow overflow-y-auto no-scrollbar p-12 bg-gray-50/30">
              <form id="asset-form" onSubmit={handleSaveCar} className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                <div className="lg:col-span-4 space-y-10">
                  <section>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 block border-b border-gray-100 pb-2">Asset Visuals</h4>
                    <div className="relative group aspect-[16/10] bg-white rounded-3xl border-2 border-dashed border-gray-200 overflow-hidden flex flex-col items-center justify-center transition-all hover:border-blue-400">
                      {mainImagePreview ? (
                        <>
                          <img src={mainImagePreview} className="w-full h-full object-cover" alt="Preview" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer bg-white text-gray-900 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl">Replace View</label>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-6">
                          <i className="fas fa-cloud-upload-alt text-4xl text-gray-200 mb-4"></i>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Upload Primary Node</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={handleMainFileChange} />
                      <label className="absolute inset-0 cursor-pointer"></label>
                    </div>
                  </section>
                  <section>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 block border-b border-gray-100 pb-2">Asset Gallery</h4>
                    <div className="grid grid-cols-3 gap-3">
                      {existingGallery.map((url, i) => (
                        <div key={`exist-${i}`} className="relative aspect-square rounded-xl overflow-hidden group">
                           <img src={url} className="w-full h-full object-cover" alt="" />
                           <button type="button" onClick={() => removeExistingGalleryImage(url)} className="absolute inset-0 bg-rose-600/70 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <i className="fas fa-times"></i>
                           </button>
                        </div>
                      ))}
                      {galleryPreviews.map((url, i) => (
                        <div key={`new-${i}`} className="relative aspect-square rounded-xl overflow-hidden group">
                           <img src={url} className="w-full h-full object-cover" alt="" />
                           <button type="button" onClick={() => removeGalleryFile(i)} className="absolute inset-0 bg-rose-600/70 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <i className="fas fa-trash-alt"></i>
                           </button>
                        </div>
                      ))}
                      <div className="relative aspect-square rounded-xl bg-gray-100 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center hover:border-blue-400 transition-all cursor-pointer">
                        <i className="fas fa-plus text-gray-400"></i>
                        <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleGalleryFilesChange} />
                      </div>
                    </div>
                  </section>
                </div>
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block border-b border-gray-100 pb-2">Identification</h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Matricule</label>
                          <input type="text" value={editingCar?.matricule} onChange={e => setEditingCar({...editingCar!, matricule: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Year</label>
                          <input type="number" value={editingCar?.year} onChange={e => setEditingCar({...editingCar!, year: parseInt(e.target.value)})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Marque</label>
                          <input type="text" value={editingCar?.marque} onChange={e => setEditingCar({...editingCar!, marque: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Modele</label>
                          <input type="text" value={editingCar?.modele} onChange={e => setEditingCar({...editingCar!, modele: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block border-b border-gray-100 pb-2">Specifications</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Category</label>
                        <select value={editingCar?.category} onChange={e => setEditingCar({...editingCar!, category: e.target.value as any})} className="w-full p-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm">
                          <option value="Economy">Economy</option>
                          <option value="SUV">SUV</option>
                          <option value="Luxury">Luxury</option>
                          <option value="Sports">Sports</option>
                          <option value="Business">Business</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Fuel Type</label>
                        <select value={editingCar?.fuel_type} onChange={e => setEditingCar({...editingCar!, fuel_type: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm">
                          <option value="Diesel">Diesel</option>
                          <option value="Essence">Essence</option>
                          <option value="Electric">Electric</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Transmission</label>
                        <select value={editingCar?.transmission} onChange={e => setEditingCar({...editingCar!, transmission: e.target.value as any})} className="w-full p-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm">
                          <option value="Automatic">Automatic</option>
                          <option value="Manual">Manual</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Daily Price (MAD)</label>
                        <input type="number" value={editingCar?.daily_price} onChange={e => setEditingCar({...editingCar!, daily_price: parseInt(e.target.value)})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Status</label>
                      <select value={editingCar?.status} onChange={e => setEditingCar({...editingCar!, status: e.target.value as any})} className="w-full p-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm">
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="RESERVED">RESERVED</option>
                        <option value="RENTED">RENTED</option>
                        <option value="MAINTENANCE">MAINTENANCE</option>
                      </select>
                    </div>
                  </div>
                </div>
              </form>
            </div>
            <div className="px-12 py-8 bg-gray-50 border-t border-gray-100 flex gap-4">
              <button disabled={isSubmitting} onClick={() => setIsCarModalOpen(false)} className="px-8 py-4 bg-white text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-gray-200 hover:bg-gray-100 transition">Cancel</button>
              <button form="asset-form" disabled={isSubmitting} type="submit" className="flex-grow py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition shadow-xl shadow-blue-500/10">
                {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : (editingCar?.id ? 'Authorize Updates' : 'Sync New Asset')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TENANT FORM MODAL */}
      {isTenantModalOpen && editingTenant && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsTenantModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-2xl overflow-hidden rounded-[48px] shadow-3xl flex flex-col border border-white/20 animate-fade-in-up">
            <div className="px-12 py-8 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-2xl">
                  <i className="fas fa-user-pen text-xl"></i>
                </div>
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">{editingTenant.id ? 'Edit Member Registry' : 'Manual Member Induction'}</h2>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mt-2">Personal Data Hub</p>
                </div>
              </div>
              <button disabled={isSubmitting} onClick={() => setIsTenantModalOpen(false)} className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-12 space-y-8 bg-gray-50/30">
               <form id="tenant-form" onSubmit={handleSaveTenant} className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                        <input type="text" value={editingTenant.first_name} onChange={e => setEditingTenant({...editingTenant, first_name: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                        <input type="text" value={editingTenant.last_name} onChange={e => setEditingTenant({...editingTenant, last_name: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Node</label>
                        <input type="email" value={editingTenant.email} onChange={e => setEditingTenant({...editingTenant, email: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Direct Line (Phone)</label>
                        <input type="tel" value={editingTenant.phone} onChange={e => setEditingTenant({...editingTenant, phone: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Residential Address</label>
                     <input type="text" value={editingTenant.address} onChange={e => setEditingTenant({...editingTenant, address: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">License Identifier</label>
                        <input type="text" value={editingTenant.driver_license_number} onChange={e => setEditingTenant({...editingTenant, driver_license_number: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">License Expiry</label>
                        <input type="date" value={editingTenant.license_expiry} onChange={e => setEditingTenant({...editingTenant, license_expiry: e.target.value})} className="w-full p-4 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm" />
                     </div>
                  </div>
                  <div className="flex items-center gap-4 pt-4">
                     <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-gray-200 flex-grow">
                        <label className="flex items-center cursor-pointer">
                           <div className="relative">
                              <input type="checkbox" className="sr-only" checked={editingTenant.verified} onChange={e => setEditingTenant({...editingTenant, verified: e.target.checked})} />
                              <div className={`w-10 h-6 rounded-full shadow-inner transition-colors ${editingTenant.verified ? 'bg-emerald-50' : 'bg-gray-200'}`}></div>
                              <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow transition-transform ${editingTenant.verified ? 'translate-x-4' : 'translate-x-0'}`}></div>
                           </div>
                           <span className="ml-3 text-[10px] font-black text-gray-900 uppercase tracking-widest">Authorize Member Verification Status</span>
                        </label>
                     </div>
                  </div>
               </form>
            </div>
            <div className="px-12 py-8 bg-gray-50 border-t border-gray-100 flex gap-4">
              <button disabled={isSubmitting} onClick={() => setIsTenantModalOpen(false)} className="px-8 py-4 bg-white text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-gray-200 hover:bg-gray-100 transition">Cancel</button>
              <button form="tenant-form" disabled={isSubmitting} type="submit" className="flex-grow py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition shadow-xl shadow-emerald-500/10">
                {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : (editingTenant?.id ? 'Authorize Updates' : 'Sync New Member')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW TENANT MODAL (Advanced) */}
      {isViewTenantOpen && viewingTenant && (
         <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 sm:p-10">
            <div className="absolute inset-0 bg-gray-950/70 backdrop-blur-xl animate-fade-in" onClick={() => setIsViewTenantOpen(false)}></div>
            <div className="relative bg-[#F9FAFB] w-full max-w-7xl max-h-[90vh] overflow-hidden rounded-[48px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] flex flex-col border border-white/20 animate-fade-in-up">
               
               <div className="px-12 py-8 border-b border-gray-100 bg-white sticky top-0 z-20 flex justify-between items-center">
                  <div className="flex items-center gap-6">
                     <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-2xl border-4 border-white shadow-xl shadow-blue-500/20 uppercase">
                        {viewingTenant.first_name?.[0]}{viewingTenant.last_name?.[0]}
                     </div>
                     <div>
                        <div className="flex items-center gap-3 mb-1">
                           <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">{viewingTenant.first_name} {viewingTenant.last_name}</h2>
                           <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${viewingTenant.verified ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                              {viewingTenant.verified ? 'Verified Active' : 'Pending Review'}
                           </span>
                        </div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em]">Member Registry ID: #{viewingTenant.id}</p>
                     </div>
                  </div>
                  <div className="flex gap-4">
                     <button onClick={() => toggleTenantVerification(viewingTenant)} className={`px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition shadow-xl active:scale-95 ${viewingTenant.verified ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-600 text-white shadow-emerald-500/10 hover:bg-gray-900'}`}>
                        {viewingTenant.verified ? 'Suspend Verification' : 'Authorize Identity'}
                     </button>
                     <button onClick={() => setIsViewTenantOpen(false)} className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all border border-gray-100"><i className="fas fa-times"></i></button>
                  </div>
               </div>

               <div className="flex-grow overflow-y-auto no-scrollbar p-12 space-y-12">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     {/* 1. Profile Core */}
                     <section className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-8 border-b border-gray-50 pb-4">Profile Synchronization</h4>
                        <div className="space-y-6">
                           {[
                              { label: 'Email Node', val: viewingTenant.email, icon: 'fa-at' },
                              { label: 'Direct Line', val: viewingTenant.phone, icon: 'fa-phone-volume' },
                              { label: 'Registry Address', val: viewingTenant.address, icon: 'fa-location-dot' },
                              { label: 'License ID', val: viewingTenant.driver_license_number, icon: 'fa-id-badge' },
                              { label: 'Expiration', val: viewingTenant.license_expiry, icon: 'fa-calendar-check' }
                           ].map((item, i) => (
                              <div key={i} className="flex gap-4 items-start group">
                                 <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 flex-shrink-0 group-hover:text-blue-600 transition-colors"><i className={`fas ${item.icon}`}></i></div>
                                 <div>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{item.label}</p>
                                    <p className="font-bold text-gray-900 text-sm tracking-tight">{item.val || 'NULL_DATA'}</p>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </section>

                     {/* 2. Document Vault */}
                     <section className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-8 border-b border-gray-50 pb-4">Identity Vault (Digital Nodes)</h4>
                        {loadingDocs ? (
                           <div className="flex flex-col items-center justify-center py-12"><i className="fas fa-spinner fa-spin text-2xl text-gray-300 mb-4"></i><p className="text-[9px] font-black text-gray-400 uppercase">Synchronizing Documents...</p></div>
                        ) : tenantDocs.length === 0 ? (
                           <div className="py-12 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200"><p className="text-[10px] font-black text-gray-400 uppercase">No Digital Assets Secured</p></div>
                        ) : (
                           <div className="grid grid-cols-2 gap-4">
                              {tenantDocs.map(doc => (
                                 <a key={doc.id} href={doc.file_url} target="_blank" rel="noreferrer" className="group p-5 rounded-3xl bg-gray-50 border border-transparent hover:border-blue-200 hover:bg-white transition-all flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4 text-blue-600 group-hover:scale-110 transition-transform">
                                       <i className={`fas ${doc.type === 'ID_CARD' ? 'fa-id-card' : doc.type === 'LICENSE' ? 'fa-id-badge' : 'fa-file-shield'}`}></i>
                                    </div>
                                    <p className="text-[10px] font-black text-gray-900 uppercase mb-1">{doc.type}</p>
                                    <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">ID: #{doc.id}</p>
                                 </a>
                              ))}
                           </div>
                        )}
                     </section>

                     {/* 3. Global Activity */}
                     <section className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-8 border-b border-gray-50 pb-4">Global Activity Log</h4>
                        <div className="space-y-6">
                           {[
                              { label: 'Total Reservations', val: tenantReservations.length, icon: 'fa-calendar-check', color: 'text-emerald-500' },
                              { label: 'Platform Loyalty', val: new Date(viewingTenant.created_at).toLocaleDateString(), icon: 'fa-star', color: 'text-amber-500' },
                              { label: 'Total Volume', val: `${tenantReservations.reduce((acc, r) => acc + (r.total_price || 0), 0).toLocaleString()} MAD`, icon: 'fa-coins', color: 'text-blue-600' }
                           ].map((item, i) => (
                              <div key={i} className="p-6 rounded-[28px] bg-gray-50/50 border border-gray-50 flex items-center justify-between">
                                 <div className="flex gap-4 items-center">
                                    <div className={`w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center ${item.color}`}><i className={`fas ${item.icon}`}></i></div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</p>
                                 </div>
                                 <p className="font-black text-gray-900 text-lg tracking-tighter">{item.val}</p>
                              </div>
                           ))}
                        </div>
                     </section>
                  </div>

                  {/* 4. Reservations History Table */}
                  <section className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
                     <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-10 border-b border-gray-50 pb-4 flex justify-between items-center">
                        Asset Transaction Registry
                        <span className="bg-blue-600 text-white text-[8px] px-3 py-1 rounded-full uppercase tracking-widest">Real-time sync active</span>
                     </h4>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left">
                           <thead>
                              <tr className="border-b border-gray-50">
                                 <th className="pb-6 px-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Asset Node</th>
                                 <th className="pb-6 px-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Temporal Range</th>
                                 <th className="pb-6 px-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Revenue</th>
                                 <th className="pb-6 px-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-50">
                              {tenantReservations.length === 0 ? (
                                 <tr><td colSpan={4} className="py-20 text-center text-gray-300 uppercase font-black text-[10px]">No active or historical reservations</td></tr>
                              ) : (
                                 tenantReservations.map(res => (
                                    <tr key={res.id} className="hover:bg-gray-50/50 transition-colors">
                                       <td className="py-6 px-4">
                                          <div className="flex items-center gap-4">
                                             <img src={res.cars?.image_url} className="w-12 h-9 rounded-lg object-cover bg-gray-100 shadow-sm border border-white" />
                                             <div>
                                                <p className="font-black text-gray-900 text-xs uppercase tracking-tight leading-none mb-1">{res.cars?.marque} {res.cars?.modele}</p>
                                                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">{res.cars?.matricule}</p>
                                             </div>
                                          </div>
                                       </td>
                                       <td className="py-6 px-4">
                                          <p className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{res.start_date} <i className="fas fa-arrow-right mx-2 text-[8px] text-gray-300"></i> {res.end_date}</p>
                                       </td>
                                       <td className="py-6 px-4">
                                          <p className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">{res.total_price?.toLocaleString()} MAD</p>
                                       </td>
                                       <td className="py-6 px-4 text-right">
                                          <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${
                                             (res.status === 'CONFIRMED' || res.status === 'COMPLETED') 
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                                : res.status === 'CANCELLED' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                          }`}>
                                             {res.status}
                                          </span>
                                       </td>
                                    </tr>
                                 ))
                              )}
                           </tbody>
                        </table>
                     </div>
                  </section>
               </div>
            </div>
         </div>
      )}
      
      {/* Confirm Delete Modal */}
      {isConfirmDeleteOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsConfirmDeleteOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[32px] p-10 shadow-3xl text-center">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-8">
              <i className="fas fa-trash-alt text-2xl"></i>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-4 tracking-tighter uppercase">Confirm Deletion</h3>
            <p className="text-gray-500 text-sm font-medium mb-10 leading-relaxed">This action will permanently expunge this record from the Drivama registry. This cannot be undone.</p>
            <div className="flex gap-4">
              <button disabled={isSubmitting} onClick={() => setIsConfirmDeleteOpen(false)} className="flex-grow py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-gray-100 hover:bg-gray-100">Cancel</button>
              <button disabled={isSubmitting} onClick={handleDelete} className="flex-grow py-4 bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-700 transition shadow-xl shadow-rose-500/10">
                {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : 'Expunge Record'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reservation Edit Modal */}
      {isReservationModalOpen && editingReservation && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsReservationModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-lg rounded-[48px] p-12 shadow-3xl border border-white/20">
            <h2 className="text-3xl font-black text-gray-900 mb-8 tracking-tighter uppercase">Edit Reservation</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start Date</label>
                  <input type="date" value={resEditStart} onChange={e => setResEditStart(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">End Date</label>
                  <input type="date" value={resEditEnd} onChange={e => setResEditEnd(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 font-bold" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</label>
                <select value={resEditStatus} onChange={e => setResEditStatus(e.target.value as any)} className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 font-bold">
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
              <div className="p-6 bg-blue-50 rounded-2xl">
                 <p className="text-[10px] font-black text-blue-400 uppercase mb-1">Recalculated Total</p>
                 <p className="text-2xl font-black text-blue-600">{resEditPrice} MAD</p>
              </div>
            </div>
            <div className="mt-10 flex gap-4">
              <button onClick={() => setIsReservationModalOpen(false)} className="flex-grow py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[10px] uppercase">Cancel</button>
              <button onClick={handleSaveReservationUpdate} className="flex-grow py-4 bg-gray-900 text-white rounded-2xl font-black text-[10px] uppercase">Update Sync</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
