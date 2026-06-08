'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Youtube, History, Sparkles, BookOpen, Brain } from 'lucide-react';
import { motion } from 'motion/react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg shadow-indigo-500/20">
            <Brain className="text-white w-6 h-6" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white to-neutral-500 bg-clip-text text-transparent">
            Mindset Blueprint
          </span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link href="/history" className="bg-neutral-800 hover:bg-neutral-700 text-white px-5 py-2 rounded-full text-sm font-medium transition-all border border-neutral-700 flex items-center gap-2">
            <History className="w-4 h-4" />
            <span>Vault</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
