import React from 'react';

const SectionHeading = ({ title, subtitle, centered = true }) => {
  return (
    <div className={`mb-12 ${centered ? 'text-center' : 'text-left'}`}>
      <span className="text-accent-primary text-xs font-mono uppercase tracking-[0.2em] mb-3 block animate-pulse">
        {subtitle}
      </span>
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 relative inline-block">
        {title}
        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-accent-primary opacity-50"></div>
      </h2>
    </div>
  );
};

export default SectionHeading;
