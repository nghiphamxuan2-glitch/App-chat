
import React from 'react';
import { Theme } from '../types';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  type?: 'danger' | 'info' | 'success';
  theme: Theme;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmLabel, 
  type = 'info', 
  theme 
}) => {
  if (!isOpen) return null;

  const getIconColor = () => {
    if (type === 'danger') return '#EF4444';
    if (type === 'success') return '#22C55E';
    return theme.PRIMARY;
  };

  const getIconBg = () => {
    if (type === 'danger') return 'rgba(239, 68, 68, 0.1)';
    if (type === 'success') return 'rgba(34, 197, 94, 0.1)';
    return `${theme.PRIMARY}1A`;
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden p-10 text-center animate-slideUp" style={{ backgroundColor: theme.SURFACE }}>
        <div 
          className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" 
          style={{ backgroundColor: getIconBg(), color: getIconColor() }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {type === 'danger' ? (
              <path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 9l4-4m-4 0l4 4" />
            ) : type === 'success' ? (
              <path d="M20 6L9 17l-5-5" />
            ) : (
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            )}
          </svg>
        </div>
        <h3 className="text-xl font-black tracking-tight mb-2 uppercase" style={{ color: theme.TEXT }}>{title}</h3>
        <p className="text-xs font-bold leading-relaxed mb-8" style={{ color: theme.TEXT_MUTED }}>{message}</p>
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="w-full py-4 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all"
            style={{ 
              backgroundColor: type === 'danger' ? '#EF4444' : (type === 'success' ? '#22C55E' : theme.PRIMARY),
              boxShadow: `0 10px 15px -3px ${type === 'danger' ? '#EF44444D' : (type === 'success' ? '#22C55E4D' : `${theme.PRIMARY}4D`)}`
            }}
          >
            {confirmLabel}
          </button>
          <button 
            onClick={onClose}
            className="w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:opacity-80"
            style={{ backgroundColor: theme.BACKGROUND, color: theme.TEXT_MUTED }}
          >
            Hủy bỏ
          </button>
        </div>
      </div>
    </div>
  );
};
