/* ========== Auth ========== */
export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';
export type ConsultationMode = 'ONLINE' | 'OFFLINE';
export type AppointmentStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

/* ========== Specialty ========== */
export interface Specialty {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
}

/* ========== Doctor ========== */
export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialtyId: string;
  specialtyName: string;
  mode: ConsultationMode;
  clinicAddress: string;
  consultationFee: number;
  isActive: boolean;
  bio: string | null;
  rating: number;
  experienceYears: number;
}

/* ========== Slot ========== */
export interface Slot {
  id: string;
  doctorId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  isLocked: boolean;
  isBooked: boolean;
}

/* ========== Appointment ========== */
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  specialtyName: string;
  slotId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  mode: ConsultationMode;
  status: AppointmentStatus;
  notes?: string;
  videoLink: string | null;
  clinicInstructions: string | null;
  bookedAt: string;
  updatedAt: string;
}

/* ========== Admin ========== */
export interface AdminDashboard {
  totalAppointments: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  totalDoctors: number;
  activeDoctors: number;
  totalPatients: number;
  totalRevenue: number;
  appointmentsBySpecialty: Record<string, number>;
}

export interface DailySummary {
  id: string;
  summaryDate: string;
  mode: ConsultationMode;
  specialtyId: string;
  specialtyName: string;
  totalCount: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  totalRevenue: number;
}

/* ========== Spring Page ========== */
export interface SpringPage<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
