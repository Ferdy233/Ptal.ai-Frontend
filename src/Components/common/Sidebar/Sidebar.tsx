// Sidebar.tsx
import React from 'react';
import styles from './Sidebar.module.css';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

// Sidebar Component
const Sidebar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };
  return (
    <div className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.sidebarLogo}>
        <h1>Ptal AI</h1>
      </div>
      
      {/* Navigation */}
      <nav className={styles.sidebarNav}>
        <Link to="" className={`${styles.sidebarNavItem} ${styles.active}`}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </Link>
        
        <Link to="" className={styles.sidebarNavItem}>
            <FileText size={20} />
            <span>Content Manager</span>
        </Link>
        
        <Link to="" className={styles.sidebarNavItem}>
          <BarChart3 size={20} />
          <span>Analytics</span>
        </Link>
        
        <Link to="" className={styles.sidebarNavItem}>
          <User size={20} />
          <span>Account Manager</span>
        </Link>
        
        <Link to="" className={styles.sidebarNavItem}>
          <Settings size={20} />
          <span>Settings</span>
        </Link>
      </nav>
      
      {/* Logout */}
      <div className={styles.sidebarLogout}>
        <button onClick={handleLogout} className={styles.sidebarLogoutItem}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;