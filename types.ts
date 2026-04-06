
export type Role = 'ADMIN' | 'TENANT';
export type CarStatus = 'AVAILABLE' | 'RESERVED' | 'RENTED' | 'MAINTENANCE';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type ContractStatus = 'ACTIVE' | 'CLOSED' | 'CANCELLED';
export type DocumentType = 'ID_CARD' | 'ID_PASSPORT' | 'LICENSE' | 'CONTRACT_PDF' | 'SIGNATURE' | 'OTHER';

export interface User {
  id: number;
  full_name: string;
  email: string;
  password_hash?: string;
  role: Role;
  phone?: string;
  is_active: boolean;
  created_at: string;
}

export interface Tenant {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  address?: string;
  driver_license_number: string;
  license_expiry?: string;
  verified: boolean;
  created_at: string;
}

export interface Car {
  id: number;
  matricule: string;
  marque: string;
  modele: string;
  image_url: string;
  image_urls?: string[];
  fuel_type: string;
  transmission: 'Automatic' | 'Manual';
  category: 'Economy' | 'SUV' | 'Luxury' | 'Sports' | 'Business';
  seats: number;
  luggage: number;
  year: number;
  daily_price: number;
  status: CarStatus;
  created_at: string;
}

export interface Reservation {
  id: number;
  tenant_id: number;
  car_id: number;
  start_date: string;
  end_date: string;
  status: ReservationStatus;
  total_price: number;
  created_by_user_id?: number;
  created_at: string;
}

export interface VIPRequest {
  id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  client_type: 'individual' | 'company';
  company_name?: string;
  service_type: 'airport' | 'city' | 'hourly' | 'other';
  other_service?: string;
  notes?: string;
  status: 'new' | 'contacted' | 'quoted' | 'confirmed' | 'rejected';
  created_at?: string;
}

export interface Contract {
  id: number;
  reservation_id: number;
  contract_number: string;
  tenant_id: number;
  car_id: number;
  start_date: string;
  end_date: string;
  deposit_amount: number;
  total_amount: number;
  status: ContractStatus;
  signed_at?: string;
  created_by_user_id?: number;
  created_at: string;
}

export interface Document {
  id: number;
  type: DocumentType;
  file_url: string;
  belongs_to_type: 'TENANT' | 'CAR' | 'CONTRACT';
  belongs_to_id: number;
  uploaded_by_user_id?: number;
  uploaded_at: string;
}
