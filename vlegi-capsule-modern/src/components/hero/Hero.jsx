import React from 'react';
import { ChevronRight, Play } from 'lucide-react';
import Button from '../common/Button';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden" data-component="hero-stage">
      {/* Background Visual */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/assets/images/hero-fallback.jpg" 
          alt="VLEGI Space Capsule" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-bg-primary via-bg-primary/40 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary to-transparent opacity-60"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-width-[800px]">
          <div className="inline-flex items-center gap-3 px-4 py-2 glass-panel mb-6 border-accent-primary/20">
            <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
            <span className="text-[10px] md:text-xs font-mono text-accent-primary uppercase tracking-[0.3em]">
              Next-Gen Modular Living // 2026
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight">
            Architectural Precision.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-primary to-blue-400">
              Modular Freedom.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-text-secondary mb-10 max-w-2xl font-light leading-relaxed">
            Earthly comfort in a space-age shell. High-end prefabricated modular homes designed for 
            eco-resorts, private sanctuaries, and futuristic urban living.
          </p>

          <div className="flex flex-wrap gap-4">
            <Button className="group">
              Explore Collection
              <ChevronRight size={18} className="ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="outline" className="group">
              <Play size={16} className="mr-2 fill-white" />
              Watch Experience
            </Button>
          </div>
        </div>
      </div>

      {/* Decorative Technical Grid */}
      <div className="absolute bottom-10 right-10 hidden lg:block opacity-20">
        <div className="w-64 h-64 border border-accent-primary/30 rounded-full flex items-center justify-center">
          <div className="w-48 h-48 border border-accent-primary/20 rounded-full animate-[spin_20s_linear_infinite]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-accent-primary rounded-full shadow-[0_0_10px_#7cc7ff]"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
