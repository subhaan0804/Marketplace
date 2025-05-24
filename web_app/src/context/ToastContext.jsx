import React, { createContext, useContext, useState, useCallback } from 'react';
import ToastContainer from '../components/Toast/ToastContainer';

// Create the context
export const ToastContext = createContext();

// Toast types
export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning',
};

// Default values
const DEFAULT_DURATION = 3000;
const DEFAULT_POSITION = 'bottom-right';

export const ToastProvider = ({ children, position = DEFAULT_POSITION }) => {
  const [toasts, setToasts] = useState([]);
  const [toastPosition, setToastPosition] = useState(position);
  
  // Function to add a new toast
  const addToast = useCallback((message, type = TOAST_TYPES.INFO, duration = DEFAULT_DURATION) => {
    const id = Date.now().toString();
    
    setToasts(prevToasts => [
      ...prevToasts, 
      { id, message, type, duration }
    ]);
    
    // Auto-remove the toast after duration
    setTimeout(() => {
      removeToast(id);
    }, duration);
    
    return id;
  }, []);
  
  // Function to remove a toast by id
  const removeToast = useCallback((id) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  }, []);
  
  // Convenience methods for different toast types
  const success = useCallback((message, duration) => 
    addToast(message, TOAST_TYPES.SUCCESS, duration), [addToast]);
  
  const error = useCallback((message, duration) => 
    addToast(message, TOAST_TYPES.ERROR, duration), [addToast]);
  
  const info = useCallback((message, duration) => 
    addToast(message, TOAST_TYPES.INFO, duration), [addToast]);
  
  const warning = useCallback((message, duration) => 
    addToast(message, TOAST_TYPES.WARNING, duration), [addToast]);
    // Function to update toast position
  const setPosition = useCallback((newPosition) => {
    setToastPosition(newPosition);
  }, []);
  
  // The context value that will be provided
  const contextValue = {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info,
    warning,
    setPosition,
  };
  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastContainer 
        toasts={toasts} 
        position={toastPosition}
        onClose={removeToast}
      />
    </ToastContext.Provider>
  );
};

// Custom hook for using the toast context
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
