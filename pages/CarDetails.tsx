import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { User, Car, Reservation } from '../types';
import { supabase } from '../lib/supabase';
import { useCurrency, useLanguage } from '../App';

interface CarDetailsProps {
  user: User | null;
}

const CarDetails: React.FC<CarDetailsProps> = ({ user }) => {
  const { model, marque } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { l, t } = useLanguage();
  const [car, setCar] = useState<Car | null>(null);
  const [existingReservations, setExistingReservations] = useState<Reservation[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [activeImage, setActiveImage] = useState<string>('');
  const { formatPrice } = useCurrency();

  const fetchData = async () => {
    const { data: carData } = await supabase
      .from('cars')
      .select('*')
      .eq('modele', model)
      .eq('marque', marque)
      .single();
    
    if (carData) {
      setCar(carData);
      setActiveImage(carData.image_url);
      const { data: resData } = await supabase
        .from('reservations')
        .select('*')
        .eq('car_id', carData.id)
        .in('status', ['PENDING', 'CONFIRMED']); 
      
      if (resData) setExistingReservations(resData);
    }
  };

  useEffect(() => {
    fetchData();

    const channelId = `car-res-${model}-${marque}`.replace(/\s+/g, '-');
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        () => fetchData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [model, marque]);

  const allImages = useMemo(() => {
    if (!car) return [];
    return [car.image_url, ...(car.image_urls || [])].filter(Boolean);
  }, [car]);

  const occupiedDates = useMemo(() => {
    const dates = new Set<string>();
    existingReservations.forEach(res => {
      let current = new Date(res.start_date);
      const end = new Date(res.end_date);
      if (end >= current) {
        while (current <= end) {
          dates.add(current.toISOString().split('T')[0]);
          current.setDate(current.getDate() + 1);
        }
      }
    });
    return dates;
  }, [existingReservations]);

  const handleDateClick = (dateStr: string, isOccupied: boolean, isPast: boolean) => {
    if (isOccupied || isPast) return;

    if (!startDate || (startDate && endDate)) {
      setStartDate(dateStr);
      setEndDate('');
      setError('');
    } else {
      if (dateStr < startDate) {
        setStartDate(dateStr);
        setEndDate('');
      } else if (dateStr === startDate) {
        setStartDate('');
        setEndDate('');
      } else {
        let temp = new Date(startDate);
        const target = new Date(dateStr);
        let hasConflict = false;
        while (temp <= target) {
          if (occupiedDates.has(temp.toISOString().split('T')[0])) {
            hasConflict = true;
            break;
          }
          temp.setDate(temp.getDate() + 1);
        }

        if (hasConflict) {
          setError('This range contains dates that are already booked.');
        } else {
          setEndDate(dateStr);
          setError('');
        }
      }
    }
  };

  const handleReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      navigate(l('/login'), { 
        state: { 
          from: location.pathname, 
          intent: 'RESERVATION',
          carName: car ? `${car.marque} ${car.modele}` : 'this premium vehicle',
          dates: { start: startDate, end: endDate }
        } 
      });
      return;
    }

    if (!startDate || !endDate) {
      setError('Please select a valid date range on the calendar.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: conflictCheck } = await supabase
        .from('reservations')
        .select('id')
        .eq('car_id', car?.id)
        .in('status', ['PENDING', 'CONFIRMED'])
        .or(`and(start_date.lte.${endDate},end_date.gte.${startDate})`);

      if (conflictCheck && conflictCheck.length > 0) {
        throw new Error('This period was just booked by another user. Please select new dates.');
      }

      let tenantId;
      const { data: tenantData } = await supabase.from('tenants').select('id').eq('email', user.email).maybeSingle();
      
      if (tenantData) {
        tenantId = tenantData.id;
      } else {
        const { data: newTenant, error: tErr } = await supabase.from('tenants').insert({
          first_name: user.full_name.split(' ')[0],
          last_name: user.full_name.split(' ')[1] || 'Guest',
          email: user.email,
          phone: user.phone || '0000',
          driver_license_number: 'PENDING',
          verified: false
        }).select().single();
        if (tErr) throw tErr;
        tenantId = newTenant.id;
      }

      const diff = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24)) + 1;
      const totalPrice = diff * (car?.daily_price || 0);

      const { error: resError } = await supabase.from('reservations').insert({
        tenant_id: tenantId,
        car_id: car?.id,
        start_date: startDate,
        end_date: endDate,
        status: 'PENDING',
        total_price: totalPrice,
        created_by_user_id: user.id
      });

      if (resError) throw resError;

      navigate(l('/dashboard'), {
        state: {
          notification: {
            type: 'success',
            message: t('reservationSuccessNotify')
          }
        }
      });
    } catch (err: any) {
      setError(err.message || 'Error processing request.');
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const today = new Date().toISOString().split('T')[0];

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-12 w-full"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isOccupied = occupiedDates.has(dateStr);
      const isPast = dateStr < today;
      const isStart = dateStr === startDate;
      const isEnd = dateStr === endDate;
      const isInRange = startDate && endDate && dateStr > startDate && dateStr < endDate;
      const isAvailable = !isOccupied && !isPast && !isStart && !isEnd && !isInRange;

      days.push(
        <div 
          key={d} 
          onClick={() => handleDateClick(dateStr, isOccupied, isPast)}
          className={`h-12 w-full flex items-center justify-center rounded-2xl text-xs font-bold transition-all duration-300 relative cursor-pointer group ${
            isOccupied ? 'bg-rose-50 text-rose-300 cursor-not-allowed' : 
            isPast ? 'text-gray-200 cursor-not-allowed' : 
            isStart || isEnd ? 'bg-blue-600 text-white shadow-xl z-10' :
            isInRange ? 'bg-blue-50 text-blue-600' :
            isAvailable ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-500 hover:text-white hover:shadow-lg hover:shadow-green-200 hover:-translate-y-1' :
            'hover:bg-blue-50 hover:text-blue-600 text-gray-700'
          }`}
        >
          {d}
          {isOccupied && (
            <div className="absolute bottom-1.5 w-1 h-1 bg-rose-400 rounded-full"></div>
          )}
          {isAvailable && (
             <div className="absolute top-1.5 right-1.5 w-1 h-1 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          )}
        </div>
      );
    }

    return (
      <div className="bg-white rounded-[40px] border border-gray-100 p-8 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-black text-gray-900 text-xl tracking-tight">{monthNames[month]} {year}</h3>
          <div className="flex gap-2">
            <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition"><i className="fas fa-chevron-left text-xs"></i></button>
            <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition"><i className="fas fa-chevron-right text-xs"></i></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center mb-4">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
            <div key={day} className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days}
        </div>
      </div>
    );
  };

  if (!car) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><i className="fas fa-circle-notch fa-spin text-blue-600 text-3xl"></i></div>;

  const dailyPriceObj = formatPrice(car.daily_price);

  const RENTAL_TERMS = [
    { title: "Age Criteria", text: "Drivers must be aged between 20 and 70 years. Booking is restricted outside this range.", icon: "fa-user-clock" },
    { title: "Driver Registry", text: "Both primary and additional drivers must be present at signing with licenses held for 2+ years.", icon: "fa-users-viewfinder" },
    { title: "Rental Duration", text: "Minimum period: 48 hours. Returns late by 3+ hours incur an additional full-day charge.", icon: "fa-hourglass-start" },
    { title: "Extensions", text: "The agency must be notified and approve any extension before the existing contract expires.", icon: "fa-calendar-plus" },
    { title: "Insurance Protocol", text: "Full coverage per Moroccan law. Accidents or theft MUST be reported to the police immediately.", icon: "fa-shield-halved" },
    { title: "Police Reports", text: "Damage without an official police report is the sole financial responsibility of the tenant.", icon: "fa-file-signature" },
    { title: "Cash Settlement", text: "Payment for the rental amount is collected in cash immediately upon vehicle delivery.", icon: "fa-money-bill-wave" },
    { title: "Security Deposit", text: "A mandatory deposit (caution) is required in cash, amount determined by asset value.", icon: "fa-vault" },
    { title: "Mileage Radius", text: "Limit: 300km/day. Excess usage is billed at 0.6 MAD per kilometer (plus tax).", icon: "fa-road" },
    { title: "Jurisdiction", text: "Any legal litigation arising from this contract will be handled exclusively by the courts of Agadir.", icon: "fa-landmark" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-gray-50 min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        
        {/* Left Column: Gallery & Specs & Terms */}
        <div className="lg:col-span-7 space-y-16">
          {/* Gallery Stage */}
          <div data-aos="fade-right" className="space-y-6">
              <div className="relative rounded-[48px] overflow-hidden border border-white shadow-2xl bg-white p-3 aspect-[16/10]">
                  <img src={activeImage} alt={car.modele} className="w-full h-full object-cover rounded-[40px] transition-all duration-500" />
              </div>
              
              {allImages.length > 1 && (
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                   {allImages.map((url, i) => (
                     <button 
                       key={i} 
                       onClick={() => setActiveImage(url)}
                       className={`w-32 aspect-[16/10] rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${activeImage === url ? 'border-blue-600 scale-95 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                     >
                       <img src={url} className="w-full h-full object-cover" alt="" />
                     </button>
                   ))}
                </div>
              )}
          </div>
          
          <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Technical Registry</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6" data-aos="fade-up">
                  {[
                      { label: "Propulsion", val: car.fuel_type, icon: "fa-gas-pump" },
                      { label: "Year", val: car.year, icon: "fa-calendar" },
                      { label: "Category", val: car.category || 'Economy', icon: "fa-gem" },
                      { label: "Seats", val: `${car.seats || 5} Seats`, icon: "fa-users" },
                      { label: "Status", val: car.status, icon: "fa-circle-check" },
                      { label: "Trans", val: car.transmission || 'Automatic', icon: "fa-gear" },
                  ].map((spec, i) => (
                      <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
                          <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4"><i className={`fas ${spec.icon}`}></i></div>
                          <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em] mb-1">{spec.label}</p>
                          <p className="font-black text-gray-900 text-sm uppercase tracking-tight">{spec.val}</p>
                      </div>
                  ))}
              </div>
          </div>

          {/* RENTAL LEGAL BASIS SECTION (From Screenshut) */}
          <div className="space-y-8 pt-8 border-t border-gray-100" data-aos="fade-up">
             <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 mb-2">Legal Identity</h3>
                   <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Rental Legal Basis</h2>
                </div>
                <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-gray-200">
                   <i className="fas fa-scale-balanced"></i>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {RENTAL_TERMS.map((term, i) => (
                  <div key={i} className="p-8 bg-white rounded-[32px] border border-gray-100 hover:border-blue-100 transition-colors group">
                     <div className="flex gap-5">
                        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-blue-600 flex-shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                           <i className={`fas ${term.icon} text-sm`}></i>
                        </div>
                        <div>
                           <h4 className="font-black text-gray-900 text-sm tracking-tight mb-2 uppercase">{term.title}</h4>
                           <p className="text-gray-500 text-xs font-medium leading-relaxed uppercase tracking-tighter opacity-80">{term.text}</p>
                        </div>
                     </div>
                  </div>
                ))}
             </div>

             <div className="p-8 bg-blue-50/50 rounded-[40px] border border-blue-100/50 flex items-center gap-6">
                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                   <i className="fas fa-circle-info text-blue-600 text-xl"></i>
                </div>
                <p className="text-[11px] font-black text-blue-800/60 uppercase tracking-widest leading-relaxed">
                   By proceeding with this reservation, you acknowledge full understanding of the ADV MAROC LUXURY CAR Rental Charter. All contracts are archived under Moroccan Digital Identity standards.
                </p>
             </div>
          </div>
        </div>

        {/* Right Column: Booking & Map */}
        <div className="lg:col-span-5 space-y-10">
          <div className="sticky top-32" data-aos="fade-left">
            <div className="mb-10">
              <p className="text-blue-600 font-black uppercase tracking-[0.4em] text-[10px] mb-3">{car.marque}</p>
              <h1 className="text-5xl font-black text-gray-900 leading-tight tracking-tighter mb-4">{car.modele}</h1>
              <span className="inline-block px-4 py-1.5 rounded-full bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest shadow-xl">{car.category || 'Premium Fleet'}</span>
            </div>

            <div className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Availability Map</h3>
                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                   <span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Live Sync</span>
                </div>
              </div>
              {renderCalendar()}
            </div>

            <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-2xl shadow-blue-500/5">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-gray-900">Reserve Asset</h2>
                <p className="text-xl font-black text-blue-600">{dailyPriceObj.value} <span className="text-[10px] uppercase">{dailyPriceObj.symbol}/d</span></p>
              </div>
              
              {error && (
                <div className="mb-8 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 rounded-2xl text-[11px] font-bold animate-fade-in-right flex items-center gap-3">
                  <i className="fas fa-exclamation-triangle"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleReservation} className="space-y-8">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Commencement</label>
                        <input 
                            type="text" readOnly value={startDate} placeholder="Select on map"
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 font-black text-sm outline-none cursor-default" 
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Conclusion</label>
                        <input 
                            type="text" readOnly value={endDate} placeholder="Select on map"
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 border border-gray-100 font-black text-sm outline-none cursor-default" 
                        />
                    </div>
                </div>

                {startDate && endDate && (() => {
                  const days = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24)) + 1;
                  const totalMad = days * car.daily_price;
                  const totalPriceObj = formatPrice(totalMad);

                  return (
                    <div className="p-6 bg-blue-600 rounded-[32px] text-white flex justify-between items-center animate-fade-in-right">
                      <div>
                        <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1 opacity-70">Estimated Net</p>
                        <p className="text-3xl font-black tracking-tighter">
                          {totalPriceObj.value} <span className="text-sm font-bold ml-1">{totalPriceObj.symbol}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1 opacity-70">Duration</p>
                        <p className="font-black text-xl">{days} <span className="text-xs">Days</span></p>
                      </div>
                    </div>
                  );
                })()}

                <button 
                  type="submit" disabled={loading}
                  className="w-full py-6 bg-gray-900 text-white rounded-[28px] font-black text-lg hover:bg-blue-600 transition-all shadow-2xl active:scale-[0.98] disabled:bg-gray-400"
                >
                  {loading ? <i className="fas fa-circle-notch fa-spin"></i> : (user ? 'Confirm Reservation' : 'Login to Book')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;