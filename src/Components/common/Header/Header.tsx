import React, { useState } from 'react';
import {
  Search,
  Sun,
  Bell,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import styles from './Header.module.css';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Get user initials for avatar
  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        {/* Search Bar */}
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} size={16} />
          <input
            type="text"
            placeholder="Search features, content..."
            className={styles.searchInput}
          />
        </div>
        
        {/* Header Right Section */}
        <div className={styles.headerRightSection}>
          {/* Theme Toggle */}
          <button className={styles.iconButton}>
            <Sun size={20} />
          </button>
          
          {/* Notifications */}
          <button className={styles.iconButton}>
            <Bell size={20} />
            <span className={styles.notificationBadge}>
              
            </span>
          </button>
          
          {/* User Profile */}
          <div className={styles.userProfile} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={styles.userProfileButton}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'white'
              }}
            >
              <div className={styles.userAvatar}>
                {user ? getUserInitials(user.full_name) : 'U'}
              </div>
              <div className={styles.userInfo}>
                <div className={styles.userName}>{user?.full_name || 'User'}</div>
                <div className={styles.userEmail}>{user?.email || 'user@example.com'}</div>
              </div>
              <ChevronDown size={16} />
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div
                className={styles.userDropdown}
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  padding: '8px',
                  minWidth: '200px',
                  zIndex: 1000,
                  marginTop: '4px'
                }}
              >
                <button
                  onClick={handleLogout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '8px 12px',
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#374151'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;