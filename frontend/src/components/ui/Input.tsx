import { useState, InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Input({ label, error, helperText, className = '', ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(props.value || props.defaultValue);
  const lifted = focused || hasValue || Boolean(props.placeholder);

  return (
    <div className="relative">
      <div
        className="relative"
        style={{
          borderRadius: 12,
          border: `1.5px solid ${error ? '#E09090' : focused ? '#E8A87C' : '#EDE0D4'}`,
          background: '#FDFAF7',
          boxShadow: focused ? '0 0 0 3px rgba(232,168,124,0.20)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      >
        <label
          style={{
            position: 'absolute',
            left: 14,
            top: lifted ? 6 : '50%',
            transform: lifted ? 'none' : 'translateY(-50%)',
            fontSize: lifted ? 11 : 14,
            color: error ? '#B05050' : focused ? '#E8A87C' : '#9B8B7A',
            transition: 'all 0.18s ease',
            pointerEvents: 'none',
            fontWeight: 500,
            letterSpacing: lifted ? '0.02em' : 'normal',
            zIndex: 1,
          }}
        >
          {label}
        </label>
        <input
          {...props}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            padding: hasValue || focused ? '22px 14px 8px' : '14px',
            fontSize: 14,
            color: '#3D2C1E',
            borderRadius: 12,
            fontFamily: 'inherit',
            ...props.style,
          }}
          className={className}
        />
      </div>
      {error && <p className="mt-1" style={{ color: '#B05050', fontSize: 11, fontWeight: 500 }}>{error}</p>}
      {!error && helperText && <p className="mt-1" style={{ color: '#9B8B7A', fontSize: 11, fontWeight: 500 }}>{helperText}</p>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Textarea({ label, error, helperText, className = '', ...props }: TextareaProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(props.value || props.defaultValue);
  const lifted = focused || hasValue || Boolean(props.placeholder);

  return (
    <div className="relative">
      <div
        className="relative"
        style={{
          borderRadius: 12,
          border: `1.5px solid ${error ? '#E09090' : focused ? '#E8A87C' : '#EDE0D4'}`,
          background: '#FDFAF7',
          boxShadow: focused ? '0 0 0 3px rgba(232,168,124,0.20)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      >
        <label
          style={{
            position: 'absolute',
            left: 14,
            top: lifted ? 8 : 16,
            fontSize: lifted ? 11 : 14,
            color: error ? '#B05050' : focused ? '#E8A87C' : '#9B8B7A',
            transition: 'all 0.18s ease',
            pointerEvents: 'none',
            fontWeight: 500,
            letterSpacing: lifted ? '0.02em' : 'normal',
            zIndex: 1,
          }}
        >
          {label}
        </label>
        <textarea
          {...props}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            padding: '26px 14px 10px',
            fontSize: 14,
            color: '#3D2C1E',
            borderRadius: 12,
            fontFamily: 'inherit',
            resize: 'vertical',
            minHeight: 100,
          }}
          className={className}
        />
      </div>
      {error && <p className="mt-1" style={{ color: '#B05050', fontSize: 11, fontWeight: 500 }}>{error}</p>}
      {!error && helperText && <p className="mt-1" style={{ color: '#9B8B7A', fontSize: 11, fontWeight: 500 }}>{helperText}</p>}
    </div>
  );
}
