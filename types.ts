
export enum Tab {
  INTRO = 'INTRO',
  ARCHITECTURE = 'ARCHITECTURE',
  TECH_STACK = 'TECH_STACK',
  SIMULATION = 'SIMULATION'
}

export enum SimulationMode {
  IOT = 'IOT',
  FINANCE = 'FINANCE',
  LOGISTICS = 'LOGISTICS',
  PROCESSING_MODELS = 'PROCESSING_MODELS'
}

export interface DataPoint {
  time: string;
  temperature: number;
  timestamp: number;
}

export interface TransactionPoint {
  id: string;
  time: string;
  amount: number;
  isFraud: boolean;
  location: string;
  timestamp: number;
}

export interface VehicleData {
  id: string;
  name: string;
  speed: number;
  efficiency: number;
  status: 'Moving' | 'Idle' | 'Maintenance' | 'Delayed';
}

export interface LogEntry {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  timestamp: string;
}

export interface TechItem {
  name: string;
  function: string;
  note: string;
}

export interface ArchitectureLayer {
  title: string;
  description: string;
  tools: string[];
}