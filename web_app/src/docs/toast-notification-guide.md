# Toast Notification System - Usage Guide

This document serves as a guide for implementing and using the toast notification system in the Marketplace application.

## Overview

The toast notification system provides a consistent way to display feedback to users across the application. It supports four types of notifications:
- **Success**: For successful actions
- **Error**: For error messages
- **Info**: For general information
- **Warning**: For cautionary messages

## Implementation

The system is implemented using React Context API to maintain global state and provide toast functionality throughout the application.

### Files Structure
- `src/context/ToastContext.jsx` - The main context provider
- `src/components/Toast/Toast.css` - Styling for toast notifications
- `src/components/Toast/ToastExample.jsx` - Example component showing different toast types

## How to Use

### 1. Basic Usage

Import the `useToast` hook in your component:

```jsx
import { useToast } from '../../context/ToastContext';

function MyComponent() {
  const toast = useToast();
  
  const handleAction = () => {
    // Perform some action
    toast.success('Action completed successfully!');
  };
  
  return (
    <button onClick={handleAction}>Perform Action</button>
  );
}
```

### 2. Available Methods

```jsx
// Success notification
toast.success('Item added to cart successfully!');

// Error notification
toast.error('Failed to process payment. Please try again.');

// Info notification
toast.info('Your order will be shipped within 2 business days.');

// Warning notification
toast.warning('Only 2 items left in stock!');

// Custom duration (in milliseconds)
toast.success('Item added to cart!', 5000); // Will stay for 5 seconds
```

### 3. Best Practices

#### When to Use Each Type

- **Success**: After successful form submissions, purchases, or any action that completes successfully
- **Error**: When an action fails (API errors, validation failures, permissions issues)
- **Info**: For neutral information that doesn't require immediate action
- **Warning**: For potential issues that don't prevent the action but require attention

#### Message Guidelines

- Keep messages concise and clear
- Use consistent language patterns
- Include specifics when helpful (e.g., item names, error codes)
- Avoid technical jargon in user-facing messages

#### Contextual Examples

**Product Interactions**:
```jsx
// Adding to cart
toast.success(`${productName} added to cart`);

// Product out of stock
toast.warning(`${productName} is currently out of stock`);

// Removing from cart
toast.info(`${productName} removed from cart`);
```

**Authentication**:
```jsx
// Successful login
toast.success('Login successful! Welcome back.');

// Failed login
toast.error('Invalid email or password.');

// Password reset
toast.info('Password reset email sent to your inbox.');
```

**Purchases**:
```jsx
// Order placed
toast.success('Order placed successfully! Confirmation email sent.');

// Payment failed
toast.error('Payment processing failed. Please try a different payment method.');
```

### 4. Accessibility Considerations

- Toast notifications automatically disappear after a set duration (default: 3 seconds)
- They can also be dismissed manually by clicking on them
- Important error messages should also be displayed inline where applicable
- Critical information should not rely solely on toast notifications

## Integration Points

Key places in the application where toast notifications should be used:

1. **Authentication flows** (login, signup, password reset)
2. **Cart operations** (add, remove, update quantity)
3. **Checkout process** (payment confirmation, errors)
4. **User profile updates** (saved changes, validation errors)
5. **Product interactions** (adding to wishlist, leaving reviews)
6. **Search results** (no results found, search errors)

## Technical Details

Toast notifications are implemented as a React Context, making them available throughout the application. Each toast has:

- A unique ID (generated with `Date.now()`)
- A message (string)
- A type (success, error, info, warning)
- A duration (in milliseconds, defaults to 3000ms)

Toasts are rendered in a fixed container at the bottom right of the screen by default, with options for different positions in the future.

For detailed implementation, refer to the `ToastContext.jsx` file.
