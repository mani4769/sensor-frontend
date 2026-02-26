import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface SensorData {
  id: number;
  topic: string;
  device_id: string | null;
  received_at: string;
  payload: Record<string, number>;
  temperature: number;
  humidity: number;
  voltage: number;
  current: number;
  pressure: number;
}

export interface SensorDataPage {
  total: number;
  page: number;
  page_size: number;
  items: SensorData[];
}

export interface Alert {
  id: number;
  created_at: string;
  topic: string;
  device_id: string | null;
  violated_keys: string[];
  actual_values: Record<string, number>;
  threshold_values: Record<string, { min: number; max: number }>;
  status: string;
  sensor_data_id: number;
}

export interface AlertPage {
  total: number;
  page: number;
  page_size: number;
  items: Alert[];
}

export interface DashboardSummary {
  total_messages: number;
  total_alerts: number;
  active_alerts: number;
  latest_readings: SensorData[];
  recent_alerts: Alert[];
}

// API Functions
export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await apiClient.get('/dashboard/summary');
  return response.data;
};

export const fetchSensorData = async (params: {
  page?: number;
  page_size?: number;
  topic?: string;
  start_time?: string;
  end_time?: string;
}): Promise<SensorDataPage> => {
  const response = await apiClient.get('/sensor-data', { params });
  return response.data;
};

export const fetchAlerts = async (params: {
  page?: number;
  page_size?: number;
  topic?: string;
  status?: string;
  start_time?: string;
  end_time?: string;
}): Promise<AlertPage> => {
  const response = await apiClient.get('/alerts', { params });
  return response.data;
};
