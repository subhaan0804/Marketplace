import React from 'react';
import Toast from './Toast';
import './Toast.css';

// Container component for managing multiple toasts
const ToastContainer = ({ toasts, position = 'bottom-right', onClose }) => {
  // Get position class based on prop
  const getPositionClass = () => {
    switch (position) {
      case 'top-right':
        return 'toast-container-top-right';
      case 'top-left':
        return 'toast-container-top-left';
      case 'bottom-left':
        return 'toast-container-bottom-left';
      case 'top-center':
        return 'toast-container-top-center';
      case 'bottom-center':
        return 'toast-container-bottom-center';
      case 'bottom-right':
      default:
        return 'toast-container';
    }
  };

  return (
    <div className={getPositionClass()}>
      {toasts.map(toast => (
        <Toast 
          key={toast.id} 
          toast={toast} 
          onClose={onClose}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
