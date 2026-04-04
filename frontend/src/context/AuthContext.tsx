import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { axiosPrivate, axiosPublic, setupResponseInterceptor } from '../api/axios';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setAccessToken: React.Dispatch<React.SetStateAction<string | null>>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    setUser(null);
    setAccessToken(null);
    try {
      await axiosPublic.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  useEffect(() => {
    // Add request interceptor to add the token to headers
    const requestIntercept = axiosPrivate.interceptors.request.use(
      (config) => {
        if (!config.headers['Authorization']) {
          config.headers['Authorization'] = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Setup response interceptor for token refresh
    setupResponseInterceptor(
      () => accessToken,
      (token) => setAccessToken(token),
      logout
    );

    return () => {
      axiosPrivate.interceptors.request.eject(requestIntercept);
    };
  }, [accessToken]);

  useEffect(() => {
    const tryRefreshToken = async () => {
      try {
        // 1. Get a new access token
        const response = await axiosPublic.post('/auth/refresh');
        const newAccessToken = response.data.accessToken;
        setAccessToken(newAccessToken);

        // 2. Use the new token to fetch the user's data
        const userResponse = await axiosPrivate.get('/auth/me', {
          headers: { Authorization: `Bearer ${newAccessToken}` },
        });
        setUser(userResponse.data);
      } catch (err) {
        console.log('No active session');
        // Ensure user and token are null if refresh fails
        setUser(null);
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    };

    tryRefreshToken();
  }, []); // Run only once on initial component mount

  const value = {
    user,
    setUser,
    accessToken,
    setAccessToken,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;