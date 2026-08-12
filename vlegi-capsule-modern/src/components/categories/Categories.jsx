import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { categories } from '../../data/products';

const Categories = () => {
  return (
    <section className="py-24 bg-bg-secondary/30" id="solutions" data-component="categories-grid">
      <div className="container mx-auto px-6">
        <SectionHeading 
          title="Designed for Every Environment" 
          subtitle="Series Categories" 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {categories.map((category) => (
            <div 
              key={category.id}
              className="group relative h-[400px] rounded-modular overflow-hidden border border-white/5 cursor-pointer"
            >
              {/* Image */}
              <img 
                src={category.image} 
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
              
              {/* Content */}
              <div className="absolute inset-x-0 bottom-0 p-8">
                <span className="text-[10px] font-mono text-accent-primary uppercase tracking-[0.2em] mb-2 block">
                  Category // {category.id}
                </span>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {category.name}
                </h3>
                <p className="text-sm text-text-secondary opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                  {category.label_cn}系列专为特定地理环境与客户需求深度定制。
                </p>
                <div className="mt-6 flex items-center justify-center w-10 h-10 rounded-full border border-accent-primary/50 text-accent-primary group-hover:bg-accent-primary group-hover:text-bg-primary transition-all duration-300">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
