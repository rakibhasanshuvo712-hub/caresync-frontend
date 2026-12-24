export type UserRole = "user" | "operator" | "admin";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Unpaid" | "Failed" | "Cancelled" | "Refunded";

export type ConsultationMode = "In-Person" | "Online";

export type VerificationStatus = "pending" | "verified" | "rejected" | "suspended";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  bio?: string;
  specialty?: string;
  clinicAffiliation?: string;
  registrationNumber?: string;
  location?: string;
  isVerified?: boolean;
  isActive?: boolean;
  verificationStatus?: VerificationStatus;
  savedDoctors?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Doctor {
  _id: string;
  userId?: string;
  name: string;
  email?: string;
  avatar?: string;
  department: string;
  specialty: string;
  qualifications: string | string[];
  registrationNumber: string;
  experienceYears: number;
  clinicName: string;
  location: string;
  consultationFee: number;
  rating: number;
  reviewCount: number;
  languages?: string[];
  bio: string;
  consultationModes: ConsultationMode[];
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  licenseDocumentUrl?: string;
  rejectionReason?: string;
  availableDays?: string[];
  nextAvailableSlot?: string;
  createdAt?: string;
}

export interface DoctorsQueryParams {
  search?: string;
  department?: string;
  location?: string;
  minFee?: number;
  maxFee?: number;
  sort?: "rating_desc" | "fee_asc" | "fee_desc" | "experience_desc";
  page?: number;
  limit?: number;
  verifiedOnly?: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TimeSlot {
  _id: string;
  doctorId: string;
  doctorName: string;
  clinicAffiliation: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  consultationFee: number;
  mode: ConsultationMode;
  status: "Available" | "Reserved" | "Booked" | "Blocked";
  appointmentId?: string;
  createdAt?: string;
}

export interface PrescriptionItem {
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface Appointment {
  _id: string;
  bookingReference: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone?: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty?: string;
  doctorRegistrationNumber?: string;
  clinicAffiliation: string;
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: ConsultationMode;
  fee: number;
  symptoms?: string;
  medicalHistory?: string;
  status: AppointmentStatus;
  attendance?: "Present" | "No-Show" | "Pending";
  paymentStatus: PaymentStatus;
  transactionId?: string;
  prescription?: PrescriptionItem[];
  consultationNotes?: string;
  noteAttachmentUrl?: string;
  rating?: number;
  feedback?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentTransaction {
  _id: string;
  transactionId: string;
  bookingReference: string;
  appointmentId: string;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  amount: number;
  currency: string;
  gateway: "SSLCommerz" | "Stripe";
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface OperatorAnalytics {
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  averageRating: number;
  uniquePatients: number;
  monthlyVolume: {
    month: string;
    appointments: number;
    revenue: number;
  }[];
  modeBreakdown: {
    mode: ConsultationMode;
    count: number;
  }[];
}

export interface AdminOverviewAnalytics {
  totalRevenue: number;
  totalUsers: number;
  totalDoctors: number;
  verifiedDoctors: number;
  pendingVerifications: number;
  activeAppointments: number;
  totalTransactions: number;
  monthlyRevenue: {
    month: string;
    revenue: number;
    appointments?: number;
    transactions?: number;
  }[];
  topSpecialties: {
    department: string;
    appointments?: number;
    bookings?: number;
    revenue: number;
  }[];
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedDepartment?: string;
  urgencyLevel?: "Routine" | "Prompt" | "Emergency";
  suggestedDoctors?: Pick<
    Doctor,
    "_id" | "name" | "specialty" | "department" | "consultationFee" | "rating" | "clinicName"
  >[];
  createdAt: string;
}

export interface ContactTicketPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ApiErrorPayload {
  message: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}
