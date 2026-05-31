import { motion } from 'framer-motion';
import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  children: ReactNode;
  fullWidth?: boolean;
}

export default function Button({
  variant = 'primary',
  loading = false,
  children,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold text-sm transition-colors cursor-pointer border select-none';
  const radius = 'rounded-[14px]';
  const padding = 'px-5 py-[10px]';

  const variants = {
    primary: 'bg-[#E8A87C] text-white border-transparent hover:bg-[#C97B4B]',
    secondary: 'bg-transparent text-[#E8A87C] border-[#E8A87C] hover:bg-[rgba(232,168,124,0.10)]',
    ghost: 'bg-transparent text-[#9B8B7A] border-transparent hover:text-[#3D2C1E]',
  };

  const disabledStyle = 'opacity-50 cursor-not-allowed pointer-events-none';

  return (
    <motion.button
      whileHover={!disabled && !loading ? { scale: 1.03 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.97 } : {}}
      transition={{ duration: 0.15 }}
      className={`${base} ${radius} ${padding} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? disabledStyle : ''} ${className}`}
      disabled={disabled || loading}
      {...(props as object)}
    >
      {loading ? (
        <span className="dot-pulse flex items-center gap-0.5">
          <span />
          <span />
          <span />
        </span>
      ) : children}
    </motion.button>
  );
}
