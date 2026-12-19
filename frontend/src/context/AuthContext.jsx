
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('learnhub_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('learnhub_token');

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');

        const currentUser =
          response.data.user ||
          response.data.data?.user ||
          response.data.data;

        if (!currentUser || !currentUser.role) {
          throw new Error('Invalid account response.');
        }

        setUser(currentUser);

        localStorage.setItem(
          'learnhub_user',
          JSON.stringify(currentUser)
        );
      } catch (error) {
        localStorage.removeItem('learnhub_token');
        localStorage.removeItem('learnhub_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const saveSession = (responseData) => {
    const data = responseData.data || responseData;

    const token =
      data.token ||
      data.accessToken;

    const authenticatedUser =
      data.user;

    if (!token || !authenticatedUser || !authenticatedUser.role) {
      throw new Error(
        'Invalid authentication response. Please check the backend response.'
      );
    }

    localStorage.setItem('learnhub_token', token);

    localStorage.setItem(
      'learnhub_user',
      JSON.stringify(authenticatedUser)
    );

    setUser(authenticatedUser);

    return {
      user: authenticatedUser,
      token
    };
  };

  const login = async (emailOrForm, password) => {
    const credentials =
      typeof emailOrForm === 'object'
        ? {
            email: emailOrForm.email,
            password: emailOrForm.password
          }
        : {
            email: emailOrForm,
            password
          };

    const response = await api.post(
      '/auth/login',
      credentials
    );

    return saveSession(response.data);
  };

  const register = async (
    nameOrForm,
    email,
    password,
    role = 'student'
  ) => {
    const details =
      typeof nameOrForm === 'object'
        ? {
            name: nameOrForm.name,
            email: nameOrForm.email,
            password: nameOrForm.password,
            role: nameOrForm.role || 'student'
          }
        : {
            name: nameOrForm,
            email,
            password,
            role
          };

    const response = await api.post(
      '/auth/register',
      details
    );

    return saveSession(response.data);
  };

  const logout = () => {
    localStorage.removeItem('learnhub_token');
    localStorage.removeItem('learnhub_user');
    setUser(null);
    window.location.href = '/login';
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);

    localStorage.setItem(
      'learnhub_user',
      JSON.stringify(updatedUser)
    );
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider.'
    );
  }

  return context;
}
