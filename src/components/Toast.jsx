// src/components/Toast.jsx
import { useState, useEffect } from "react";
import { FaCheck, FaExclamation, FaTimes, FaInfo } from "react-icons/fa";

const Toast = ({ message, type = "success", duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  const icons = {
    success: <FaCheck className="text-green-400" />,
    error: <FaExclamation className="text-red-400" />,
    warning: <FaExclamation className="text-yellow-400" />,
    info: <FaInfo className="text-blue-400" />,
  };

  const bgColors = {
    success: "bg-green-900/90 border-green-800",
    error: "bg-red-900/90 border-red-800",
    warning: "bg-yellow-900/90 border-yellow-800",
    info: "bg-blue-900/90 border-blue-800",
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose?.(), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-50 ${bgColors[type]} text-white p-4 
                 rounded-lg border shadow-2xl backdrop-blur-sm min-w-[300px] 
                 max-w-md transition-all duration-300 ${
                   isVisible
                     ? "translate-x-0 opacity-100"
                     : "translate-x-full opacity-0"
                 }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">{icons[type]}</div>
        <div className="flex-1">
          <p className="font-medium">{message}</p>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(() => onClose?.(), 300);
          }}
          className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
        >
          <FaTimes />
        </button>
      </div>
      <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white/40 transition-all duration-300"
          style={{
            width: isVisible ? "0%" : "100%",
            transition: `width ${duration}ms linear`,
          }}
        />
      </div>
    </div>
  );
};

// Toast Manager
export const ToastManager = () => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, options = {}) => {
    const id = Date.now();
    const newToast = { id, message, ...options };
    setToasts(prev => [...prev, newToast]);
    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return {
    toasts,
    showToast,
    removeToast,
    success: (message, options) => showToast(message, { ...options, type: "success" }),
    error: (message, options) => showToast(message, { ...options, type: "error" }),
    warning: (message, options) => showToast(message, { ...options, type: "warning" }),
    info: (message, options) => showToast(message, { ...options, type: "info" }),
  };
};

// Toast Container Component
export const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};