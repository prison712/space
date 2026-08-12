import React, { useState } from 'react';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';
import { supabase } from '../../lib/supabase';

const LeadForm = () => {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    interest_model: 'a-series',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const { error } = await supabase
        .from('leads')
        .insert([
          { 
            name: formData.name, 
            email: formData.email, 
            interest_model: formData.interest_model, 
            message: formData.message 
          }
        ]);

      if (error) throw error;
      setStatus('success');
    } catch (err) {
      console.error('Submission failed:', err);
      setError(err.message || 'Transmission failure. Please try again.');
      setStatus('error');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (status === 'success') {
    return (
      <section className="py-24 bg-bg-secondary/20" id="contact">
        <div className="container mx-auto px-6 max-w-2xl text-center glass-panel p-12 tech-border">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent-primary/10 text-accent-primary mb-6">
            <CheckCircle size={40} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 text-center">Inquiry Received</h2>
          <p className="text-text-secondary mb-8">
            Thank you for your interest in VLEGI Space Capsule. Our technical consultant will contact you within 24 hours.
          </p>
          <Button variant="outline" onClick={() => setStatus('idle')}>
            Send Another Message
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-bg-secondary/20" id="contact" data-component="lead-form">
      <div className="container mx-auto px-6 max-w-4xl">
        <SectionHeading 
          title="Start Your Modular Journey" 
          subtitle="Direct Inquiry" 
        />
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 glass-panel p-8 md:p-12 tech-border">
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-mono text-accent-primary uppercase tracking-widest block mb-2">Full Name</label>
              <input 
                required
                name="name"
                type="text" 
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-white focus:border-accent-primary outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-accent-primary uppercase tracking-widest block mb-2">Email Address</label>
              <input 
                required
                name="email"
                type="email" 
                value={formData.email}
                onChange={handleChange}
                placeholder="office@company.com"
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-white focus:border-accent-primary outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-accent-primary uppercase tracking-widest block mb-2">Interested Series</label>
              <select 
                name="interest_model"
                value={formData.interest_model}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-white focus:border-accent-primary outline-none transition-colors appearance-none"
              >
                <option value="a-series" className="bg-bg-primary">A-Series Luxury</option>
                <option value="t-series" className="bg-bg-primary">T-Series Terrace</option>
                <option value="v-series" className="bg-bg-primary">V-Series Eco</option>
              </select>
            </div>
          </div>
          
          <div className="flex flex-col">
            <label className="text-[10px] font-mono text-accent-primary uppercase tracking-widest block mb-2">Message</label>
            <textarea 
              required
              name="message"
              rows="6"
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us about your project location and requirements..."
              className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-3 text-white focus:border-accent-primary outline-none transition-colors flex-grow resize-none"
            ></textarea>
            
            {status === 'error' && (
              <div className="mt-4 flex items-center gap-2 text-red-400 text-xs font-mono">
                <AlertCircle size={14} />
                {errorMessage}
              </div>
            )}

            <Button 
              type="submit" 
              className="mt-6 w-full"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Sending...' : 'Transmit Inquiry'}
              <Send size={18} className="ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default LeadForm;
