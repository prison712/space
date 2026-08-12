import React from 'react';

const Stats = () => {
  const stats = [
    { label: 'Wind Resistance', value: 'Level 12', desc: 'Aero-grade stability' },
    { label: 'Installation', value: '2 Hours', desc: 'Ready-to-live deployment' },
    { label: 'Thermal Shield', value: '-40°C', desc: 'Extreme weather survival' },
    { label: 'Smart Control', value: 'IoT-Ready', desc: 'Integrated home system' },
  ];

  return (
    <section className="py-24 bg-bg-primary relative overflow-hidden" data-component="impact-metrics">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(var(--accent-primary) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="glass-panel p-8 tech-border text-center">
              <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest mb-4 block">
                Metric // 0{idx + 1}
              </span>
              <div className="text-3xl md:text-4xl font-bold text-accent-primary mb-2 font-mono">
                {stat.value}
              </div>
              <div className="text-sm font-bold text-white uppercase tracking-wider mb-2">
                {stat.label}
              </div>
              <p className="text-xs text-text-secondary">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
