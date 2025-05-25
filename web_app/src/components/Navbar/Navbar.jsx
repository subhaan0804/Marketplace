import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

// Placeholder icons styled to match your design
const CartIcon = () => (
  <span style={{ fontSize: '1.2rem', color: '#EAE2B7', marginRight: '4px' }}>🛒</span>
); // Replace with actual cart icon
const UserIcon = () => (
  <span style={{ fontSize: '1.1rem', color: '#003049' }}>👤</span>
); // Replace with actual user icon
const MenuIcon = () => (
  <span style={{ fontSize: '1.5rem', color: '#EAE2B7' }}>☰</span>
); // Replace with actual menu icon
const CloseIcon = () => (
  <span style={{ fontSize: '1.5rem', color: '#EAE2B7' }}>✕</span>
); // Close icon
const RupeeIcon = () => (
  <span style={{ fontSize: '1.2rem', color: '#EAE2B7', marginRight: '4px' }}>₹</span>
); // Rupee icon
const SearchIcon = () => (
  <span style={{ fontSize: '1.2rem', color: '#EAE2B7' }}>🔍</span>
); // Search icon

const Navbar = () => {  const { currentUser, logout, isSyncingProfile } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const searchRef = useRef(null);
  const isAuthenticated = !!currentUser;
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 640);
  
  // Handle window resize for mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 640;
      setIsMobileView(mobile);
      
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
          <img src="/logo-icon.svg" alt="Marketplace Logo" />
        </a>
      </div>

      {/* Search Bar - always visible */}
      <div ref={searchRef} className="navbar-search">
        <input type="text" placeholder="Search for products..." />
      </div>
      
      {/* Mobile Menu Toggle Button */}
      <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
        <MenuIcon />
      </button>
      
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
          <CloseIcon />
        </button>
        <div className="mobile-menu-header">Menu</div>
        
        <a href="/sell" className="navbar-sell-link">
          <RupeeIcon />
          <span>Sell</span>
        </a>
        
        <a href="/cart" className="navbar-cart-icon">
          <CartIcon />
          <span>Cart</span>
        </a>

        {isAuthenticated ? (
          <div className="navbar-profile" ref={dropdownRef}>            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)} 
              className="navbar-profile-icon"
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
                <UserIcon />
              )}
            </button>
            {showProfileDropdown && (
              <div className="profile-dropdown">
                <ul>
                  <li>Hi, {getProfileDisplayName()}</li>
                  <li><a href="/profile">My Profile</a></li>
                  <li><a href="/my-listings">My Listings</a></li>
                  <li><a href="/settings">Settings</a></li>
                  <li><button onClick={handleLogout}>Sign Out</button></li>
                </ul>
              </div>
            )}
          </div>
        ) : (
          <a href="/auth">Sign In</a>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
