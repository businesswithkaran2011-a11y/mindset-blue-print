'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Youtube, Trash2, Download, ExternalLink, Calendar, Search, ArrowLeft, Brain } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { StudyNotes } from '@/lib/gemini';

interface HistoryItem extends StudyNotes {
  id: string;
  url: string;
  date: string;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('study_history');
    if (saved) {
      setTimeout(() => {
        setHistory(JSON.parse(saved));
      }, 0);
    }
  }, []);

  const deleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    localStorage.setItem('study_history', JSON.stringify(newHistory));
  };

  const handleDownload = async (item: HistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setDownloadingId(item.id);
    try {
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });

      if (!response.ok) throw new Error("PDF failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_blueprint.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredHistory = history.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.shortDescription?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 flex flex-col items-center">
      <Navbar />

      <div className="w-full max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-display font-bold">Your Growth Vault</h1>
            <p className="text-neutral-500">Access all your previously generated transformation blueprints.</p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input 
              type="text" 
              placeholder="Search blueprints..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:border-indigo-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredHistory.length > 0 ? (
              filteredHistory.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group relative flex items-center gap-6 p-6 bg-neutral-900/50 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700/50 rounded-3xl transition-all"
                >
                  <div className="shrink-0 w-16 h-16 bg-neutral-800 rounded-2xl flex items-center justify-center overflow-hidden">
                    <Youtube className="w-8 h-8 text-neutral-600 group-hover:text-red-500 transition-colors" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                        <Calendar className="w-3 h-3" />
                        {formatDate(item.date)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white truncate group-hover:text-indigo-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-neutral-500 line-clamp-1">
                      {item.shortDescription || 'No description available'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => handleDownload(item, e)}
                      disabled={downloadingId === item.id}
                      className="p-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl text-neutral-400 hover:text-white transition-all disabled:opacity-50"
                      title="Download PDF"
                    >
                      {downloadingId === item.id ? (
                        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent animate-spin rounded-full" />
                      ) : (
                        <Download className="w-5 h-5" />
                      )}
                    </button>
                    <Link 
                      href={`/result`}
                      onClick={() => localStorage.setItem('current_result', JSON.stringify(item))}
                      className="p-3 bg-neutral-800 hover:bg-indigo-600 rounded-xl text-neutral-400 hover:text-white transition-all"
                      title="View Details"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </Link>
                    <button 
                      onClick={(e) => deleteItem(item.id, e)}
                      className="p-3 bg-neutral-800 hover:bg-red-500/20 rounded-xl text-neutral-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center">
                <div className="w-20 h-20 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-6 border border-neutral-800">
                  <Brain className="w-10 h-10 text-neutral-600" />
                </div>
                <h2 className="text-xl font-bold mb-2">No blueprints found</h2>
                <p className="text-neutral-500 mb-8">Start by pasting a YouTube link on the home page.</p>
                <Link 
                  href="/"
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl font-bold transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                  Go Home
                </Link>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
