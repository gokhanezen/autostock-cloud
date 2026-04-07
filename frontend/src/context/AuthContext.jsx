import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [gallery, setGallery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const stored = localStorage.getItem('gallery');
    if (token && stored) setGallery(JSON.parse(stored));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('gallery', JSON.stringify(data.gallery));
    setGallery(data.gallery);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('token', data.token);
    localStorage.setItem('gallery', JSON.stringify(data.gallery));
    setGallery(data.gallery);
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('gallery');
    setGallery(null);
  };

  return (
    <AuthContext.Provider value={{ gallery, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
