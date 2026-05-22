import axios from 'axios';
import { toast } from 'sonner';

// Define the base URL for the backend API
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add the JWT token
apiClient.interceptors.request.use(
  (config) => {
    // We can get the token from localStorage (saved by zustand or manually)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('jwt_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle Toasts automatically
apiClient.interceptors.response.use(
  (response) => {
    const { method } = response.config;
    // Show success toast for mutation requests
    if (method && ['post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
      // Use the color palette for success (Primary: #481D7A or Accent: #FFE86C)
      // Since it's success, we can use a custom style matching the palette
      toast.success('Berhasil', {
        description: 'Tindakan berhasil dilakukan.',
        style: {
          background: '#481D7A', // Primary color
          color: '#ffffff',
          border: '1px solid #D147A3',
        },
      });
    }
    return response;
  },
  (error) => {
    const { method } = error.config || {};
    
    // Only show automatic error toasts for mutation requests or specific cases, 
    // but the prompt asked: "jika post dan error toast jika gagal dalam method post"
    if (method && ['post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
      const message = error.response?.data?.message || error.message || 'Terjadi kesalahan';
      
      toast.error('Gagal', {
        description: Array.isArray(message) ? message.join(', ') : message,
        style: {
          background: '#ef4444', // Destructive color from palette
          color: '#ffffff',
          border: '1px solid #7f1d1d',
        },
      });
    }
    
    // If it's a 401 Unauthorized, we might want to clear token
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('jwt_token');
        // We could also redirect to login here, but better handled at app level
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
