import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// --- Interfaces ---
export interface Incident {
  _id: string;
  incidentId: string;
  type: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'ACTIVE' | 'RESOLVED' | 'DISPATCHED' | 'FALSE_ALARM' | 'AI CLEARED-AWAITING CONFIRMATION';
  location: {
    name: string;
    coordinates: [number, number];
  };
  aiData: {
    incident_image_url: string | null;
    confidence: number;
    danger_level?: string;
    priority: string;
  };
  media: {
    images: string[];
    videos: string[];
    liveFeedUrl: string | null;
  };
  sensorData?: {
    timestamp: string;
  };
  createdAt: string;
}

export interface IncidentData {
  status: string;
  length: number;
  data: Incident[]; 
}

/**
 * Fetches data dynamically from the passed endpoint path
 * @param endpoint - The specific API path (e.g., '/api/v1/incidents/DailyIncidents?')
 */
const fetchIncidents = async (endpoint: string): Promise<IncidentData> => {
  const res = await axios.get(`${BASE_URL}${endpoint}`);
  console.log("the data of incident",res.data);
  
  return res.data;
};

/**
 * Reusable React Query custom hook for filtering core incidents
 * @param endpoint - The target API route for a specific page context
 */

export const useIncidents = (endpoint: string = "/api/v1/incidents/DailyIncidents", recoverWhenEmpty = false) => {
    console.log("Hook is running with endpoint:", endpoint);
  const { data, isLoading, isError, isSuccess } = useQuery<IncidentData>({
    queryKey: ['Incidents', endpoint],
    queryFn: () => fetchIncidents(endpoint),
    staleTime: 0,
    refetchInterval: (query) => recoverWhenEmpty && !query.state.data?.data?.length ? 30_000 : false,
  });

  

   return {
    Incidents: data?.data || [],
    isLoading,
    isError,
    isSuccess,
   
  };
};