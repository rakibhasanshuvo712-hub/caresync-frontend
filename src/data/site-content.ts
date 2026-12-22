export interface DepartmentMeta {
  name: string;
  slug: string;
  description: string;
  iconName:
    | "HeartPulse"
    | "Brain"
    | "Baby"
    | "Sparkles"
    | "Bone"
    | "Stethoscope";
  colorClass: string;
  commonConditions: string[];
  avgWait: string;
}

export const DEPARTMENTS: DepartmentMeta[] = [
  {
    name: "Cardiology",
    slug: "Cardiology",
    description: "Heart rhythm, hypertension, preventive cardiology, and vascular evaluations.",
    iconName: "HeartPulse",
    colorClass: "text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-300",
    commonConditions: ["Chest pain", "High blood pressure", "Palpitations"],
    avgWait: "Same day",
  },
  {
    name: "Neurology",
    slug: "Neurology",
    description: "Migraines, nerve pain, sleep disorders, and memory care specialists.",
    iconName: "Brain",
    colorClass: "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-300",
    commonConditions: ["Chronic migraines", "Dizziness", "Numbness"],
    avgWait: "Within 24 hrs",
  },
  {
    name: "Pediatrics",
    slug: "Pediatrics",
    description: "Compassionate infant, child, and adolescent wellness and sick visits.",
    iconName: "Baby",
    colorClass: "text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-300",
    commonConditions: ["Childhood fever", "Vaccinations", "Allergies"],
    avgWait: "Same day",
  },
  {
    name: "Dermatology",
    slug: "Dermatology",
    description: "Clinical skin diagnostics, eczema, acne treatment, and mole screenings.",
    iconName: "Sparkles",
    colorClass: "text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300",
    commonConditions: ["Rashes", "Acne care", "Hair thinning"],
    avgWait: "Within 24 hrs",
  },
  {
    name: "Orthopedics",
    slug: "Orthopedics",
    description: "Joint preservation, sports injuries, spine care, and fracture follow-ups.",
    iconName: "Bone",
    colorClass: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300",
    commonConditions: ["Knee pain", "Back stiffness", "Sports injury"],
    avgWait: "Within 48 hrs",
  },
  {
    name: "General Medicine",
    slug: "General Medicine",
    description: "Comprehensive primary care, metabolic screenings, and acute illness triage.",
    iconName: "Stethoscope",
    colorClass: "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-300",
    commonConditions: ["Annual checkup", "Diabetes review", "Flu & fatigue"],
    avgWait: "Under 2 hrs",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Find a Verified Specialist",
    description:
      "Filter board-certified doctors by department, location, consultation fee, or use our AI Health Assistant for triage guidance.",
  },
  {
    step: "02",
    title: "Pick a Guaranteed Slot",
    description:
      "Browse live clinic and telehealth schedules with collision-free slot reservation — zero double-booking surprises.",
  },
  {
    step: "03",
    title: "Instant Secure Payment",
    description:
      "Confirm your visit through SSLCommerz or Stripe with transparent upfront fees and downloadable PDF invoices.",
  },
  {
    step: "04",
    title: "Receive Guided Consultation",
    description:
      "Join online or visit in person, access digital prescriptions, and track your complete appointment history in one place.",
  },
];

export const TRUST_METRICS = [
  { value: "10,000+", label: "Consultations Completed" },
  { value: "98.4%", label: "Patient Satisfaction" },
  { value: "240+", label: "Verified Specialists" },
  { value: "35+", label: "Partner Medical Centers" },
];

export const PATIENT_TESTIMONIALS = [
  {
    id: "t1",
    name: "Nadia Rahman",
    role: "Patient • Cardiology",
    quote:
      "The AI assistant nudged me to book a preventive cardiology consultation after persistent palpitations. Booking Dr. Hasan took under two minutes, and I received my PDF invoice right away.",
    rating: 5,
  },
  {
    id: "t2",
    name: "David Chen",
    role: "Patient • Pediatrics",
    quote:
      "As a working parent, seeing exact same-day evening slots for our pediatrician without calling three clinics is a massive relief. CareSync feels calm, trustworthy, and transparent.",
    rating: 5,
  },
  {
    id: "t3",
    name: "Dr. Amira Patel",
    role: "Specialist • Dermatology",
    quote:
      "Managing my clinic slots and issuing digital prescriptions from the Operator dashboard cut our administrative back-and-forth in half. Double-booking protection actually works.",
    rating: 5,
  },
];

export const ADVISORY_TEAM = [
  {
    name: "Dr. Farhan Chowdhury, MD",
    role: "Chief Medical Officer",
    specialty: "Interventional Cardiology • 19 yrs exp.",
    bio: "Leads CareSync's clinical verification rubric, telemedicine quality protocols, and hospital credentialing audits.",
  },
  {
    name: "Dr. Elena Morales, MD",
    role: "Director of Clinical AI Safety",
    specialty: "Internal Medicine & Informatics",
    bio: "Oversees AI Health Assistant triage guardrails, escalation prompts, and evidence-based department routing.",
  },
  {
    name: "Dr. Samuel Okafor, MBBS, MRCP",
    role: "Head of Specialist Network",
    specialty: "Neurology & Outpatient Care",
    bio: "Partners with regional diagnostic centers and private clinics to ensure transparent pricing and slot integrity.",
  },
];

export const PARTNER_CENTERS = [
  { name: "Metro Heart & Vascular Institute", city: "Dhaka", departments: "Cardiology, Diagnostics" },
  { name: "Harborview Clinical Pavilion", city: "Chattogram", departments: "Neurology, Orthopedics" },
  { name: "Greenfield Family Health Center", city: "Sylhet", departments: "Pediatrics, General Medicine" },
  { name: "Oakridge Skin & Wellness Clinic", city: "Dhaka", departments: "Dermatology, Aesthetics" },
  { name: "St. Jude Regional Diagnostics", city: "Rajshahi", departments: "Radiology, Pathology" },
  { name: "Civic Care Multispecialty Hospital", city: "Khulna", departments: "Full Outpatient Network" },
];

export const CLINICAL_STANDARDS = [
  {
    title: "Strict Credential Verification",
    description:
      "Every specialist's medical license and registration certificate is manually reviewed by CareSync admins before receiving a verified badge.",
  },
  {
    title: "Zero Hidden Fees",
    description:
      "Consultation charges are displayed upfront before payment with automatic PDF receipts and verified transaction logs.",
  },
  {
    title: "Privacy-First Architecture",
    description:
      "Role-based access control ensures medical history, symptom logs, and prescriptions remain visible only to authorized care participants.",
  },
  {
    title: "Human-in-the-Loop AI Triage",
    description:
      "Our AI assistant offers guidance and specialty suggestions while clearly reminding patients that it never replaces a licensed physician.",
  },
];

export const SUPPORT_HOTLINES = [
  { label: "Emergency Medical Helpline", value: "999 / 112 (24/7 Urgent Care)", urgent: true },
  { label: "CareSync Patient Support", value: "+880 1700-884422", urgent: false },
  { label: "Clinic & Specialist Desk", value: "+880 1700-884433", urgent: false },
  { label: "Billing & Refund Inquiries", value: "billing@caresync.health", urgent: false },
];

export const POPULAR_CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Online",
];
