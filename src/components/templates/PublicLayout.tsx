import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../organisms/Navbar';
import { Footer } from '../organisms/Footer';
import type { User } from '../../types';

interface PublicLayoutProps {
  cartCount: number;
  user: User | null;
  onLogout: () => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ cartCount, user, onLogout }) => {
  return (
    <div className="d-flex flex-column min-vh-100 w-100">
      <Navbar cartCount={cartCount} user={user} onLogout={onLogout} />
      <main className="flex-grow-1 w-100 container-fluid px-3 px-sm-4 px-lg-5 py-4">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};