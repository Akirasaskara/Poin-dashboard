import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: {
    id: string;
    username: string;
    role: string;
  } | null;
  setAuth: (token: string, user: { id: string; username: string; role: string; } | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        // Also save to localStorage for the axios interceptor
        if (typeof window !== 'undefined') {
          localStorage.setItem('jwt_token', token);
        }
        set({ token, user });
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('jwt_token');
        }
        set({ token: null, user: null });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
