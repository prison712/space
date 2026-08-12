import React, { useState, useEffect } from 'react';
import { Menu, X, Globe, Phone } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lang, setLang] = useState('EN');
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Solutions', path: '#solutions' },
    { name: 'About', path: '#about' },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-bg-primary/90 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-6'
      }`}
      data-component="navigation"
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src="/assets/images/logo-vlegi.svg" alt="VLEGI" className="h-8 md:h-10" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name}
              to={link.path}
              className={`text-sm font-medium uppercase tracking-widest transition-colors hover:text-accent-primary ${
                location.pathname === link.path ? 'text-accent-primary' : 'text-text-secondary'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => setLang(lang === 'EN' ? 'CN' : 'EN')}
            className="flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-white transition-colors"
          >
            <Globe size={14} />
            {lang}
          </button>
          <a href="#contact" className="btn-phoenix py-2 px-5 text-xs">
            Inquiry
          </a>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 bg-bg-primary z-40 transition-transform duration-500 md:hidden ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col items-center justify-center h-full gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="text-2xl font-bold uppercase tracking-widest text-white"
            >
              {link.name}
            </Link>
          ))}
          <button 
            onClick={() => setLang(lang === 'EN' ? 'CN' : 'EN')}
            className="flex items-center gap-2 text-lg font-mono text-accent-primary"
          >
            <Globe size={20} />
            Language: {lang}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
