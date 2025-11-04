import React, { useState, useRef, useEffect } from 'react';

// Composant de bouton accessible
interface AccessibleButtonProps {
  children: React.ReactNode;
  onClick: (() => void) | ((e: React.FormEvent) => void) | ((e: React.FormEvent) => Promise<void>);
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  ariaDescribedBy?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  ariaLabel,
  ariaDescribedBy,
  className = '',
  style = {}
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const getVariantStyles = () => {
    const baseStyles = {
      border: 'none',
      borderRadius: '6px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      fontWeight: '500',
      transition: 'all 0.2s ease',
      outline: 'none',
      position: 'relative' as const
    };

    const sizeStyles = {
      sm: { padding: '6px 12px', fontSize: '0.875rem' },
      md: { padding: '8px 16px', fontSize: '0.875rem' },
      lg: { padding: '12px 24px', fontSize: '1rem' }
    };

    const variantStyles = {
      primary: {
        backgroundColor: disabled ? '#9ca3af' : '#2563eb',
        color: 'white',
        '&:hover': { backgroundColor: disabled ? '#9ca3af' : '#1d4ed8' },
        '&:focus': { 
          boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.3)',
          backgroundColor: disabled ? '#9ca3af' : '#1d4ed8'
        }
      },
      secondary: {
        backgroundColor: disabled ? '#f3f4f6' : 'white',
        color: disabled ? '#9ca3af' : '#374151',
        border: '1px solid #d1d5db',
        '&:hover': { 
          backgroundColor: disabled ? '#f3f4f6' : '#f9fafb',
          borderColor: disabled ? '#d1d5db' : '#9ca3af'
        },
        '&:focus': { 
          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
          borderColor: '#2563eb'
        }
      },
      danger: {
        backgroundColor: disabled ? '#9ca3af' : '#ef4444',
        color: 'white',
        '&:hover': { backgroundColor: disabled ? '#9ca3af' : '#dc2626' },
        '&:focus': { 
          boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.3)',
          backgroundColor: disabled ? '#9ca3af' : '#dc2626'
        }
      }
    };

    return {
      ...baseStyles,
      ...sizeStyles[size],
      ...variantStyles[variant],
      opacity: disabled ? 0.6 : 1
    };
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!disabled) {
      if (onClick.length === 0) {
        (onClick as () => void)();
      } else {
        (onClick as (e: React.FormEvent) => void)(e);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!disabled) {
        if (onClick.length === 0) {
          (onClick as () => void)();
        } else {
          (onClick as (e: React.FormEvent) => void)(e);
        }
      }
    }
  };

  return (
    <button
      ref={buttonRef}
      onClick={handleClick}
      disabled={disabled}
      onKeyDown={handleKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-disabled={disabled}
      className={className}
      style={{
        ...getVariantStyles(),
        ...(isFocused && !disabled ? {
          boxShadow: variant === 'primary' ? '0 0 0 3px rgba(37, 99, 235, 0.3)' :
                      variant === 'secondary' ? '0 0 0 3px rgba(59, 130, 246, 0.3)' :
                      '0 0 0 3px rgba(239, 68, 68, 0.3)'
        } : {}),
        ...style
      }}
    >
      {children}
    </button>
  );
};

// Composant de carte accessible
interface AccessibleCardProps {
  children: React.ReactNode;
  title?: string;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const AccessibleCard: React.FC<AccessibleCardProps> = ({
  children,
  title,
  onClick,
  role = 'article',
  tabIndex = 0,
  ariaLabel,
  className = '',
  style = {}
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      ref={cardRef}
      role={role}
      tabIndex={onClick ? tabIndex : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      aria-label={ariaLabel}
      className={className}
      style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        outline: 'none',
        ...(isFocused && onClick ? {
          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
          transform: 'translateY(-2px)'
        } : {}),
        ...style
      }}
    >
      {title && (
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '16px',
          margin: '0 0 16px 0'
        }}>
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};

// Composant de modal accessible
interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  ariaLabel,
  className = '',
  style = {}
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Sauvegarder l'élément actif
      previousActiveElement.current = document.activeElement as HTMLElement;
      
      // Focus sur le modal
      if (modalRef.current) {
        modalRef.current.focus();
      }

      // Empêcher le scroll du body
      document.body.style.overflow = 'hidden';

      // Gérer la fermeture avec Escape
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
        
        // Restaurer le focus
        if (previousActiveElement.current) {
          previousActiveElement.current.focus();
        }
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-label={ariaLabel}
        tabIndex={-1}
        className={className}
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          maxWidth: '600px',
          width: '100%',
          maxHeight: '80vh',
          overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          outline: 'none',
          ...style
        }}
      >
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2
            id="modal-title"
            style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#111827',
              margin: 0
            }}
          >
            {title}
          </h2>
          <AccessibleButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            ariaLabel="Fermer le modal"
          >
            ✕
          </AccessibleButton>
        </div>
        <div style={{ padding: '24px' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

// Composant de formulaire accessible
interface AccessibleFormFieldProps {
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'date';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const AccessibleFormField: React.FC<AccessibleFormFieldProps> = ({
  label,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  helpText,
  disabled = false,
  id,
  className = '',
  style = {}
}) => {
  const fieldId = id || `field-${Math.random().toString(36).substr(2, 9)}`;
  const errorId = `${fieldId}-error`;
  const helpId = `${fieldId}-help`;

  return (
    <div style={{ marginBottom: '20px', ...style }} className={className}>
      <label
        htmlFor={fieldId}
        style={{
          display: 'block',
          fontSize: '0.875rem',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '6px'
        }}
      >
        {label}
        {required && (
          <span style={{ color: '#ef4444', marginLeft: '4px' }} aria-label="requis">
            *
          </span>
        )}
      </label>
      
      <input
        id={fieldId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-invalid={!!error}
        aria-describedby={`${error ? errorId : ''} ${helpText ? helpId : ''}`.trim()}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`,
          borderRadius: '6px',
          fontSize: '0.875rem',
          outline: 'none',
          transition: 'border-color 0.2s ease',
          backgroundColor: disabled ? '#f9fafb' : 'white',
          ...(error ? {
            borderColor: '#ef4444',
            boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)'
          } : {})
        }}
        onFocus={(e) => {
          if (!error) {
            e.target.style.borderColor = '#2563eb';
            e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
          }
        }}
        onBlur={(e) => {
          if (!error) {
            e.target.style.borderColor = '#d1d5db';
            e.target.style.boxShadow = 'none';
          }
        }}
      />
      
      {helpText && (
        <div
          id={helpId}
          style={{
            fontSize: '0.75rem',
            color: '#6b7280',
            marginTop: '4px'
          }}
        >
          {helpText}
        </div>
      )}
      
      {error && (
        <div
          id={errorId}
          role="alert"
          style={{
            fontSize: '0.75rem',
            color: '#ef4444',
            marginTop: '4px'
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
};

// Composant de navigation accessible
interface AccessibleNavProps {
  items: Array<{
    label: string;
    href: string;
    current?: boolean;
    ariaLabel?: string;
  }>;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  style?: React.CSSProperties;
}

export const AccessibleNav: React.FC<AccessibleNavProps> = ({
  items,
  orientation = 'horizontal',
  className = '',
  style = {}
}) => {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    switch (e.key) {
      case 'ArrowRight':
        if (orientation === 'horizontal') {
          e.preventDefault();
          const nextIndex = (index + 1) % items.length;
          setFocusedIndex(nextIndex);
        }
        break;
      case 'ArrowLeft':
        if (orientation === 'horizontal') {
          e.preventDefault();
          const prevIndex = index === 0 ? items.length - 1 : index - 1;
          setFocusedIndex(prevIndex);
        }
        break;
      case 'ArrowDown':
        if (orientation === 'vertical') {
          e.preventDefault();
          const nextIndex = (index + 1) % items.length;
          setFocusedIndex(nextIndex);
        }
        break;
      case 'ArrowUp':
        if (orientation === 'vertical') {
          e.preventDefault();
          const prevIndex = index === 0 ? items.length - 1 : index - 1;
          setFocusedIndex(prevIndex);
        }
        break;
      case 'Home':
        e.preventDefault();
        setFocusedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setFocusedIndex(items.length - 1);
        break;
    }
  };

  return (
    <nav
      role="navigation"
      aria-label="Navigation principale"
      className={className}
      style={{
        display: 'flex',
        flexDirection: orientation === 'vertical' ? 'column' : 'row',
        gap: '8px',
        ...style
      }}
    >
      {items.map((item, index) => (
        <a
          key={index}
          href={item.href}
          aria-label={item.ariaLabel || item.label}
          aria-current={item.current ? 'page' : undefined}
          tabIndex={focusedIndex === index ? 0 : -1}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() => setFocusedIndex(null)}
          style={{
            padding: '8px 16px',
            textDecoration: 'none',
            color: item.current ? '#2563eb' : '#374151',
            backgroundColor: item.current ? '#eff6ff' : 'transparent',
            borderRadius: '6px',
            transition: 'all 0.2s ease',
            outline: 'none',
            ...(focusedIndex === index ? {
              boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.3)',
              backgroundColor: item.current ? '#eff6ff' : '#f8fafc'
            } : {})
          }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
};
