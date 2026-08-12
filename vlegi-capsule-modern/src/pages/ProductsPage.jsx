import React, { useState } from 'react';
import SectionHeading from '../components/common/SectionHeading';
import ProductCard from '../components/products/ProductCard';
import { products } from '../data/products';
import { Filter, SlidersHorizontal } from 'lucide-react';

const ProductsPage = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');

  const tabs = ['All', 'Luxury', 'Compact', 'Eco'];

  const filteredProducts = products.filter(p => 
    activeTab === 'All' || p.category === activeTab
  );

  return (
    <div className="pt-32 pb-24 min-h-screen bg-bg-primary">
      <div className="container mx-auto px-6">
        <SectionHeading 
          title="Modular Catalog" 
          subtitle="Explore the collection" 
        />

        {/* Catalog Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16 border-y border-white/5 py-8">
          {/* Tabs */}
          <div className="flex bg-white/5 p-1 rounded-sm border border-white/5">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab 
                    ? 'bg-accent-primary text-bg-primary shadow-[0_0_15px_rgba(124,199,255,0.3)]' 
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sort & Count */}
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest hidden lg:block">
              {filteredProducts.length} Units Available
            </span>
            <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-sm cursor-pointer hover:border-white/20 transition-colors">
              <SlidersHorizontal size={14} className="text-accent-primary" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold uppercase tracking-widest text-white outline-none cursor-pointer appearance-none pr-4"
              >
                <option value="Newest" className="bg-bg-primary">Newest</option>
                <option value="Price-Low" className="bg-bg-primary">Price Low-High</option>
                <option value="Price-High" className="bg-bg-primary">Price High-Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-24 glass-panel tech-border">
            <p className="text-text-secondary font-mono italic">No units match the current telemetry filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
