import React, { useState, useEffect } from 'react';
import { AccessibleButton, AccessibleFormField, AccessibleModal } from '../Accessibility/AccessibleComponents';

interface Field {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'file' | 'checkbox';
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  validation?: (value: any) => string | null;
  helpText?: string;
  placeholder?: string;
}

interface CRUDFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  fields: Field[];
  initialData?: any;
  title: string;
  mode: 'create' | 'edit';
}

const CRUDForm: React.FC<CRUDFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  fields,
  initialData,
  title,
  mode
}) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    if (initialData && mode === 'edit') {
      setFormData(initialData);
    } else {
      // Initialize with empty values
      const initial: any = {};
      fields.forEach(field => {
        initial[field.key] = field.type === 'checkbox' ? false : '';
      });
      setFormData(initial);
    }
    setErrors({});
  }, [initialData, mode, fields]);

  const validateField = (field: Field, value: any): string | null => {
    if (field.required && !value) {
      return `${field.label} est requis`;
    }

    if (field.validation) {
      return field.validation(value);
    }

    // Email validation
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Email invalide';
      }
    }

    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;

    fields.forEach(field => {
      const error = validateField(field, formData[field.key]);
      if (error) {
        newErrors[field.key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (key: string, value: any) => {
    setFormData({ ...formData, [key]: value });
    
    // Clear error for this field
    if (errors[key]) {
      setErrors({ ...errors, [key]: '' });
    }
  };

  const handleFileChange = (key: string, file: File | null) => {
    if (file) {
      // Simulate upload progress
      setUploadProgress({ ...uploadProgress, [key]: 0 });
      
      const reader = new FileReader();
      reader.onloadstart = () => {
        setUploadProgress({ ...uploadProgress, [key]: 10 });
      };
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          setUploadProgress({ ...uploadProgress, [key]: progress });
        }
      };
      reader.onload = () => {
        setFormData({ ...formData, [key]: file });
        setUploadProgress({ ...uploadProgress, [key]: 100 });
        setTimeout(() => {
          setUploadProgress({ ...uploadProgress, [key]: 0 });
        }, 1000);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData({ ...formData, [key]: null });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error: any) {
      setErrors({ form: error.message || 'Une erreur est survenue' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: Field) => {
    switch (field.type) {
      case 'textarea':
        return (
          <div key={field.key} style={{ marginBottom: '20px' }}>
            <label
              htmlFor={field.key}
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}
            >
              {field.label}
              {field.required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
            </label>
            <textarea
              id={field.key}
              value={formData[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              rows={4}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: `1px solid ${errors[field.key] ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '6px',
                fontSize: '0.875rem',
                resize: 'vertical'
              }}
            />
            {field.helpText && (
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                {field.helpText}
              </div>
            )}
            {errors[field.key] && (
              <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>
                {errors[field.key]}
              </div>
            )}
          </div>
        );

      case 'select':
        return (
          <div key={field.key} style={{ marginBottom: '20px' }}>
            <label
              htmlFor={field.key}
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}
            >
              {field.label}
              {field.required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
            </label>
            <select
              id={field.key}
              value={formData[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: `1px solid ${errors[field.key] ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            >
              <option value="">Sélectionnez...</option>
              {field.options?.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors[field.key] && (
              <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>
                {errors[field.key]}
              </div>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.key} style={{ marginBottom: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData[field.key] || false}
                onChange={(e) => handleChange(field.key, e.target.checked)}
                style={{ marginRight: '8px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                {field.label}
              </span>
            </label>
            {field.helpText && (
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px', marginLeft: '24px' }}>
                {field.helpText}
              </div>
            )}
          </div>
        );

      case 'file':
        return (
          <div key={field.key} style={{ marginBottom: '20px' }}>
            <label
              htmlFor={field.key}
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}
            >
              {field.label}
              {field.required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
            </label>
            <input
              type="file"
              id={field.key}
              onChange={(e) => handleFileChange(field.key, e.target.files?.[0] || null)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: `1px solid ${errors[field.key] ? '#ef4444' : '#d1d5db'}`,
                borderRadius: '6px',
                fontSize: '0.875rem'
              }}
            />
            {uploadProgress[field.key] > 0 && uploadProgress[field.key] < 100 && (
              <div style={{ marginTop: '8px' }}>
                <div style={{
                  width: '100%',
                  height: '4px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${uploadProgress[field.key]}%`,
                    height: '100%',
                    backgroundColor: '#2563eb',
                    transition: 'width 0.3s'
                  }} />
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                  Upload: {Math.round(uploadProgress[field.key])}%
                </div>
              </div>
            )}
            {field.helpText && (
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                {field.helpText}
              </div>
            )}
            {errors[field.key] && (
              <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>
                {errors[field.key]}
              </div>
            )}
          </div>
        );

      default:
        return (
          <AccessibleFormField
            key={field.key}
            id={field.key}
            label={field.label}
            type={field.type}
            value={formData[field.key] || ''}
            onChange={(value) => handleChange(field.key, value)}
            error={errors[field.key]}
            required={field.required}
            placeholder={field.placeholder}
            helpText={field.helpText}
          />
        );
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      style={{ maxWidth: '600px' }}
    >
      <form onSubmit={handleSubmit}>
        {fields.map(field => renderField(field))}

        {errors.form && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#dc2626',
            fontSize: '0.875rem',
            marginBottom: '20px'
          }}>
            {errors.form}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end',
          marginTop: '24px'
        }}>
          <AccessibleButton
            onClick={onClose}
            variant="secondary"
            size="md"
            disabled={isSubmitting}
          >
            Annuler
          </AccessibleButton>
          <AccessibleButton
            onClick={handleSubmit}
            variant="primary"
            size="md"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Enregistrement...' : mode === 'create' ? 'Créer' : 'Modifier'}
          </AccessibleButton>
        </div>
      </form>
    </AccessibleModal>
  );
};

export default CRUDForm;


