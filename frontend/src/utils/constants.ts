export const APP_NAME = 'MediSure AI';
export const APP_TAGLINE = 'Intelligent Health Insurance, Simplified.';

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  useMocks: (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false',
  enableDemoLogin: (import.meta.env.VITE_ENABLE_DEMO_LOGIN ?? 'true') !== 'false',
};

export const ROLE_HOME_PATHS = {
  customer: '/customer',
  hospital: '/hospital',
  admin: '/admin',
  corporate: '/corporate',
} as const;

export const ROLE_LABELS = {
  customer: 'Customer',
  hospital: 'Hospital Management',
  admin: 'Insurance Employee',
  corporate: 'Corporate Client',
} as const;

export const INDIAN_CITIES = [
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Kochi',
  'Jaipur',
];

export const TREATMENT_CATEGORIES = [
  'Cardiology',
  'Orthopaedics',
  'General Surgery',
  'Maternity & Neonatal',
  'Oncology',
  'Neurology',
  'Ophthalmology',
  'Accident & Trauma Care',
  'Nephrology & Dialysis',
  'ENT',
  'Pediatrics',
  'Internal Medicine',
];

export const INSURANCE_COMPANIES = [
  'MediSure Health Insurance',
  'AarogyaShield General Insurance',
  'SurakshaCare Health Ltd.',
  'BharatWell Assurance',
];

export const SAMPLE_BULK_TEMPLATE_CSV = `patient_id,patient_name,policy_number,dob,treatment_category,admission_type
PAT-9001,Arjun Nair,MS-10021,1988-05-14,Cardiology,Cashless
PAT-9002,Meera Krishnan,MS-10024,1992-11-03,Maternity & Neonatal,Cashless
PAT-9003,Rohan Kulkarni,MS-10027,1975-02-20,Orthopaedics,Planned
PAT-9004,Divya Sharma,MS-10030,1961-08-19,Ophthalmology,Day Care
PAT-9005,Karthik Subramanian,MS-10033,1984-07-12,Accident & Trauma Care,Emergency
PAT-9006,Sneha Joshi,MS-10036,1995-03-28,ENT,Planned
PAT-9007,Vikramaditya Rao,MS-10039,1969-12-09,Nephrology & Dialysis,Planned
PAT-9008,Ananya Chatterjee,MS-10042,1990-09-25,General Surgery,Cashless
PAT-9009,Siddharth Menon,MS-10045,1982-04-17,Neurology,Emergency
PAT-9010,Pooja Deshmukh,MS-10048,1979-06-30,Internal Medicine,Planned`;
