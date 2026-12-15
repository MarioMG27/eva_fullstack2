import React from 'react';

interface FormFieldProps {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  error?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
}) => {
  return (
    <div className="mb-3">
      <label className="form-label fw-bold">{label}</label>
      <input
        type={type}
        className={`form-control ${error ? 'is-invalid border-danger' : ''}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      {error && (
        <div className="text-danger small fw-semibold mt-1">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};