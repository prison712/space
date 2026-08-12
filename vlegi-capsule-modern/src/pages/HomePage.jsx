import React from 'react';
import Hero from '../components/hero/Hero';
import Categories from '../components/categories/Categories';
import Stats from '../components/stats/Stats';
import LeadForm from '../components/form/LeadForm';

const HomePage = () => {
  return (
    <div className="flex flex-col">
      <Hero />
      <Stats />
      <Categories />
      
      {/* Featured Technical Banner */}
      <section className="py-24 bg-bg-primary overflow-hidden">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <span className="text-accent-primary text-xs font-mono uppercase tracking-[0.2em] mb-3 block">
              Advanced Engineering // 01
            </span>
            <h2 className="text-4xl font-bold text-white mb-6">Built for Resilience</h2>
            <p className="text-text-secondary text-lg mb-8 leading-relaxed">
              Every VLEGI capsule is engineered with an aerospace-grade aluminum frame and high-strength 
              double-layer tempered glass. Our modular design allows for rapid deployment in extreme 
              environments, from alpine snowy peaks to tropical coastal cliffs.
            </p>
            <ul className="space-y-4">
              <li className="flex items-center gap-4 text-white font-medium">
                <div className="w-6 h-[1px] bg-accent-primary"></div>
                Integrated Seismic Resistance
              </li>
              <li className="flex items-center gap-4 text-white font-medium">
                <div className="w-6 h-[1px] bg-accent-primary"></div>
                Smart Thermal Management System
              </li>
              <li className="flex items-center gap-4 text-white font-medium">
                <div className="w-6 h-[1px] bg-accent-primary"></div>
                Plug-and-Play Utility Connections
              </li>
            </ul>
          </div>
          <div className="order-1 lg:order-2 glass-panel p-4 tech-border">
            <img 
              src="/assets/images/series-a-hero.webp" 
              alt="Technical Interior" 
              className="rounded-modular w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <LeadForm />
    </div>
  );
};

export default HomePage;
