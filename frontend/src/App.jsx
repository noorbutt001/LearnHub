
import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './routes/AppRoutes';

function AppLayout() {
  const location = useLocation();
  const isAboutPage = location.pathname === '/about';

  return (
    <AuthProvider>
      <Navbar />

      <AppRoutes />

      {!isAboutPage && <Footer />}
    </AuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
