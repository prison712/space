import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyles = "inline-flex items-center justify-center px-6 py-3 font-semibold transition-all duration-300 rounded-sm text-sm uppercase tracking-wider";
  
  const variants = {
    primary: "bg-accent-primary text-bg-primary hover:brightness-110 hover:shadow-[0_0_20px_rgba(124,199,255,0.4)] hover:-translate-y-0.5 active:scale-95",
    outline: "border border-border-glass bg-white/5 text-text-primary hover:border-text-primary hover:bg-white/10 active:scale-95"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
