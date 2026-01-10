// src/components/DarkModeWrapper.jsx
import { useEffect } from 'react';

export default function DarkModeWrapper({ children }) {
  // This ensures dark mode is applied to all pages
  useEffect(() => {
    // Force check dark mode on mount
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200">
      {children}
    </div>
  );
}