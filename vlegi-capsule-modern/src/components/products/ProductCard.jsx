import React from 'react';
import { Box, Maximize, Wind, Users, ArrowRight } from 'lucide-react';

const ProductCard = ({ product }) => {
  return (
    <div 
      className="glass-panel group overflow-hidden tech-border flex flex-col h-full"
      data-component="product-card"
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/80 to-transparent opacity-60"></div>
        
        {/* Badge */}
        {product.badge && (
          <div className="absolute top-4 left-4">
            <span className="bg-accent-primary text-bg-primary text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider shadow-[0_0_10px_rgba(124,199,255,0.5)]">
              {product.badge}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
          <span className="text-text-secondary text-[10px] font-mono uppercase tracking-widest block mb-1">
            {product.series} // {product.model}
          </span>
          <h3 className="text-xl font-bold text-white group-hover:text-accent-primary transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Technical Specs Grid */}
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6">
          <div className="flex items-center gap-2 text-text-secondary">
            <Box size={14} className="text-accent-primary" />
            <span className="text-xs font-mono">{product.specs.area}</span>
          </div>
          <div className="flex items-center gap-2 text-text-secondary">
            <Wind size={14} className="text-accent-primary" />
            <span className="text-xs font-mono">{product.specs.windResistance}</span>
          </div>
          <div className="flex items-center gap-2 text-text-secondary">
            <Maximize size={14} className="text-accent-primary" />
            <span className="text-xs font-mono truncate">{product.specs.size}</span>
          </div>
          <div className="flex items-center gap-2 text-text-secondary">
            <Users size={14} className="text-accent-primary" />
            <span className="text-xs font-mono">{product.specs.occupancy}</span>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-lg font-bold text-accent-primary font-mono">
            {product.price}
          </span>
          <button className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider group/btn">
            Details 
            <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
