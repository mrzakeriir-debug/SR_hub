import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

interface ToastProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose: () => void;
}

/**
 * Reusable Toast component
 */
export const Toast: React.FC<ToastProps> = ({ type, message, onClose }) => {
  const typeConfig = {
    success: {
      bg: 'bg-green-600',
      icon: CheckCircle,
    },
    error: {
      bg: 'bg-red-600',
      icon: AlertCircle,
    },
    warning: {
      bg: 'bg-yellow-600',
      icon: AlertTriangle,
    },
    info: {
      bg: 'bg-blue-600',
      icon: Info,
    },
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} text-white rounded-lg shadow-lg p-4 flex items-center gap-3 animate-slide-in`}>
      <Icon className="w-5 h-5 shrink-0" />
      <span className="text-sm font-medium flex-1">{message}</span>
      <button
        onClick={onClose}
        className="text-white/70 hover:text-white transition-colors"
        aria-label="Close toast"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
