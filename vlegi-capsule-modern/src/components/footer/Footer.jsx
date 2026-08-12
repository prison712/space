import React from 'react';
import { Mail, Phone, MapPin, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-bg-primary pt-24 pb-12 border-t border-white/5" data-component="site-footer">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Col */}
          <div className="col-span-1 lg:col-span-1">
            <img src="/assets/images/logo-vlegi.svg" alt="VLEGI" className="h-8 mb-6" />
            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              Leading the global modular living revolution with aerospace-inspired prefab homes. 
              Designed for luxury, built for speed, and deployable anywhere on Earth.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-text-secondary hover:text-accent-primary hover:border-accent-primary transition-all">
                <Twitter size={16} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-text-secondary hover:text-accent-primary hover:border-accent-primary transition-all">
                <Instagram size={16} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-text-secondary hover:text-accent-primary hover:border-accent-primary transition-all">
                <Linkedin size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6">Series</h4>
            <ul className="space-y-4">
              <li><Link to="/products" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">A-Series Luxury</Link></li>
              <li><Link to="/products" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">T-Series Terrace</Link></li>
              <li><Link to="/products" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">V-Series Eco</Link></li>
              <li><Link to="/products" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">Accessories</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6">Resources</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">Installation Guide</a></li>
              <li><a href="#" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">Technical Specs</a></li>
              <li><a href="#" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">Case Studies</a></li>
              <li><a href="#" className="text-text-secondary hover:text-accent-primary text-sm transition-colors">Media Kit</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-6">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-text-secondary text-sm">
                <Mail size={16} className="text-accent-primary" />
                info@vlegi-capsule.com
              </li>
              <li className="flex items-center gap-3 text-text-secondary text-sm">
                <Phone size={16} className="text-accent-primary" />
                +86 188 2791 1331
              </li>
              <li className="flex items-center gap-3 text-text-secondary text-sm">
                <MapPin size={16} className="text-accent-primary" />
                Shanghai, China
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-text-secondary text-xs font-mono">
            &copy; {currentYear} VLEGI SPACE CAPSULE. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-text-secondary hover:text-white text-[10px] uppercase tracking-widest">Privacy Policy</a>
            <a href="#" className="text-text-secondary hover:text-white text-[10px] uppercase tracking-widest">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
