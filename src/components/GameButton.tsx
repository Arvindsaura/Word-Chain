'use client';

import { motion } from 'framer-motion';
import { ReactNode, ButtonHTMLAttributes } from 'react';

interface GameButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'green' | 'white' | 'red' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  fullWidth?: boolean;
}

const variantStyles = {
  green: 'bg-neonGreen text-black hover:shadow-[0_0_25px_#00FF6688] active:shadow-[0_0_15px_#00FF6666]',
  white: 'bg-white text-black hover:shadow-[0_0_25px_#FFFFFF88] active:shadow-[0_0_15px_#FFFFFF66]',
  red: 'bg-neonRed text-white hover:shadow-[0_0_25px_#FF3B3B88] active:shadow-[0_0_15px_#FF3B3B66]',
  outline: 'bg-transparent text-white border-2 border-white hover:bg-white/10 hover:shadow-[0_0_15px_#FFFFFF44]',
};

const sizeStyles = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
  xl: 'px-10 py-5 text-lg',
};

export default function GameButton({
  variant = 'green',
  size = 'md',
  children,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: GameButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`
        font-montserrat font-bold uppercase tracking-wider rounded-[12px]
        transition-all duration-200 ease-out
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={disabled}
      {...(props as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
