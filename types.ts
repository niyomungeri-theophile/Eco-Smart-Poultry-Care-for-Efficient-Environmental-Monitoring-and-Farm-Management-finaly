
export interface SensorData {
  temperature: number;
  humidity: number;
  flockSize?: number;
}

export interface PowerData {
  source: string;
  voltage: number;
  current: number;
  totalEnergy_kWh: number;
  cost_RWF: number;
}

export interface GasData {
  CO2: number;
  NH3: number;
  CH4: number;
  O2: number;
  H2S: number;
}

export interface SystemStatus {
  heater: "ON" | "OFF";
  fan: "ON" | "OFF" | "Hazard High" | "Hazard Low";
}

export interface Transaction {
  id?: string;
  date: string;
  timestamp: number;
  type: 'income' | 'expense';
  category: string;
  amount: number;
}

export interface VisitorMessage {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  timestamp: number;
  date: string;
  isRead?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'farmer';
  name?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  location?: string;
  farmSize?: string; // Number of birds
  serialNumber?: string; // Device ID
  password?: string;
  status?: 'active' | 'inactive';
  lastLogin?: string;
  createdAt?: string;
  lastUpdate?: number;
}

export interface Device {
  id: string;
  physicalId: string;
  assignedUser: string;
  capacity: string;
  location: string;
  status: 'Active' | 'Inactive';
}

export interface PoultryData {
  sensors?: SensorData;
  power?: PowerData;
  gas?: GasData;
  status?: SystemStatus;
  transactions?: Record<string, Transaction>;
  messages?: Record<string, VisitorMessage>;
}

export type SectionType = 'home' | 'dashboard' | 'predictions' | 'finance' | 'agreement' | 'about' | 'settings' | 'contact' | 'messages' | 'ai-tutor';
