import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { UserProfile, Role } from '../lib/types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; user?: UserProfile }>;
  signUp: (email: string, password: string, fullName: string, phone: string, role: Role) => Promise<{ error: string | null; user?: UserProfile }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userId = localStorage.getItem('userId');
    const name = localStorage.getItem('name');
    const email = localStorage.getItem('email');
    const phone = localStorage.getItem('phone');
    const role = localStorage.getItem('role') as Role | null;

    if (token && userId && name && email && role) {
      setUser({ userId, name, email, phone: phone || '', role });
    }
    setLoading(false);
  }, []);

  const storeSession = (data: { accessToken: string; refreshToken: string; userId: string; name: string; email: string; phone?: string; role: Role }) => {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken || data.accessToken);
    localStorage.setItem('userId', String(data.userId));
    localStorage.setItem('name', data.name);
    localStorage.setItem('email', data.email);
    if (data.phone) localStorage.setItem('phone', data.phone);
    localStorage.setItem('role', data.role);
    setUser({ userId: String(data.userId), name: data.name, email: data.email, phone: data.phone || '', role: data.role });
  };

  const signIn = async (email: string, password: string): Promise<{ error: string | null; user?: UserProfile }> => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      // Backend returns role as USER/ADMIN, map USER -> PATIENT for frontend
      const role: Role = data.role === 'ADMIN' ? 'ADMIN' : data.role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
      const userProfile = { userId: String(data.userId), name: data.name, email: data.email, phone: data.phone || '', role };
      storeSession({ ...data, userId: String(data.userId), role });
      return { error: null, user: userProfile };
    } catch (err) {
      return { error: getErrorMessage(err) };
    }
  };

  const signUp = async (email: string, password: string, fullName: string, phone: string, role: Role = 'PATIENT'): Promise<{ error: string | null; user?: UserProfile }> => {
    try {
      const { data } = await api.post('/auth/register', { name: fullName, email, password, role, phone });
      const mappedRole: Role = data.role === 'ADMIN' ? 'ADMIN' : data.role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
      const userProfile = { userId: String(data.userId), name: data.name, email: data.email, phone: data.phone || '', role: mappedRole };
      storeSession({ ...data, userId: String(data.userId), role: mappedRole });
      return { error: null, user: userProfile };
    } catch (err) {
      return { error: getErrorMessage(err) };
    }
  };

  const signOut = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
