/**
 * Main Application Entry Point
 * Initializes the application and coordinates all modules
 */

import { t, getCurrentLanguage } from './i18n.js';
import storage from './storage.js';

/**
 * Initialize application
 */
function initApp() {
  console.log('Tashkeel App initialized');
  console.log('Current language:', getCurrentLanguage());
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success', duration = 3000) {
  // Remove existing toasts
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast ${type} fade-in`;
  toast.textContent = message;

  document.body.appendChild(toast);

  // Remove after duration
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = getCurrentLanguage() === 'ar' ? 'translateX(-100%)' : 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Copy text to clipboard with feedback
 */
async function copyToClipboardWithFeedback(text, message = null) {
  const defaultMessage = t('tpCopied');

  try {
    await navigator.clipboard.writeText(text);
    showToast(message || defaultMessage, 'success');
    return true;
  } catch (error) {
    showToast(t('tpCopyFailed') || 'Failed to copy!', 'error');
    return false;
  }
}

/**
 * Debounce function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Format number with locale
 */
function formatNumber(num) {
  return num.toLocaleString('en-US');
}

export {
  initApp,
  showToast,
  copyToClipboardWithFeedback,
  debounce,
  formatNumber
};