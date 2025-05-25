import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

// React Icons - Consistent marketplace icons
import { 
  ShoppingCart, 
  User, 
  Menu, 
  X, 
  IndianRupee,
  Package,
  Settings,
  LogOut
} from 'lucide-react';

const Navbar = () => {  const { currentUser, logout, isSyncingProfile } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const searchRef = useRef(null);
  const isAuthenticated = !!currentUser;
  
  // Handle window resize for mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 640;
      
      // Close mobile menu when resizing to desktop
      if (!mobile && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);
  
  // Close dropdown and mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close profile dropdown when clicking outside
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
        // Handle mobile menu close when clicking outside
      const isMenuToggleButton = event.target.closest('.mobile-menu-toggle');
      if (!isMenuToggleButton && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    
    // Close mobile menu when pressing escape key
    const handleEscKey = (event) => {      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscKey);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, []);
  
  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      setShowProfileDropdown(false);
      setMobileMenuOpen(false);
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const getProfileDisplayName = () => {
    if (isSyncingProfile && !currentUser?.username) return "Loading...";
    if (currentUser?.username) return currentUser.username;
    if (currentUser?.email) return currentUser.email.split('@')[0];
    return "Profile";
  };  return (
    <nav className="navbar">
      {/* Logo */}      <div className="navbar-logo">
        <a href="/">
          <img src="/logo-icon.svg" alt="findit-Logo" />
        </a>
      </div>      {/* Search Bar and Mobile Menu Toggle Group */}
      <div className="navbar-search-mobile-group">
        <div ref={searchRef} className="navbar-search">
          <div className="navbar-search-container">
            <div className="navbar-search-icon">
              <img src="/search-icon.svg" alt="Search" />
            </div>
            <input type="text" placeholder="" />
          </div>
        </div>
        
        {/* Mobile Menu Toggle Button */}
        <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu size={20} color="#EAE2B7" />
        </button>
      </div>
      
      {/* Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div className={`navbar-overlay ${mobileMenuOpen ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}></div>
      )}
      
      {/* Navigation Links */}
      <div className={`navbar-actions ${mobileMenuOpen ? 'mobile-open' : ''}`} ref={mobileMenuRef}>        {/* Mobile menu close button and header - visible only in mobile menu */}
        <button 
          className="mobile-menu-close" 
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close menu"
        >
          <X size={18} color="#EAE2B7" />
        </button>
        <div className="mobile-menu-header">Menu</div>
          <a href="/sell" className="navbar-sell-link">
          <IndianRupee size={18} color="#EAE2B7" />
          <span>Sell</span>
        </a>
        
        <a href="/cart" className="navbar-cart-icon">
          <ShoppingCart size={18} color="#EAE2B7" />
          <span>Cart</span>
        </a>        {isAuthenticated ? (
          <div className="navbar-profile" ref={dropdownRef}>
            {/* Desktop Profile - Icon Only */}
            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)} 
              className={`navbar-profile-icon ${currentUser?.photoURL ? 'has-photo' : 'no-photo'} desktop-profile`}
              title={currentUser?.username || currentUser?.email?.split('@')[0] || "Profile"}
            >
              {currentUser?.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt="Profile" 
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.style.display = 'none';
                    e.target.parentNode.appendChild(
                      document.createTextNode(getProfileDisplayName().charAt(0).toUpperCase())
                    );
                  }} 
                />
              ) : (
                <User size={24} color="#003049" />
              )}
            </button>

            {/* Mobile Profile - Icon + Username */}
            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)} 
              className="navbar-profile-button mobile-profile"
              title={currentUser?.username || currentUser?.email?.split('@')[0] || "Profile"}
            >
              <div className={`navbar-profile-icon ${currentUser?.photoURL ? 'has-photo' : 'no-photo'}`}>
                {currentUser?.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt="Profile" 
                    onError={(e) => {
                      e.target.onerror = null; 
                      e.target.style.display = 'none';
                      e.target.parentNode.appendChild(
                        document.createTextNode(getProfileDisplayName().charAt(0).toUpperCase())
                      );
                    }} 
                  />
                ) : (
                  <User size={24} color="#003049" />
                )}
              </div>
              <span className="navbar-profile-name">{getProfileDisplayName()}</span>
            </button>            {showProfileDropdown && (
              <div className="profile-dropdown">
                <ul>
                  <li>
                    <a href="/profile">
                      <User size={16} color="#EAE2B7" style={{ marginRight: '8px' }} />
                      <span className="desktop-profile-text">{getProfileDisplayName()}</span>
                      <span className="mobile-profile-text">My Profile</span>
                    </a>
                  </li>
                  <li>
                    <a href="/my-listings">
                      <Package size={16} color="#EAE2B7" style={{ marginRight: '8px' }} />
                      My Listings
                    </a>
                  </li>
                  <li>
                    <a href="/settings">
                      <Settings size={16} color="#EAE2B7" style={{ marginRight: '8px' }} />
                      Settings
                    </a>
                  </li>
                  <li>
                    <button onClick={handleLogout}>
                      <LogOut size={16} color="#EAE2B7" style={{ marginRight: '8px' }} />
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>) : (
          <a href="/auth" className="navbar-login-link">Sign In</a>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
