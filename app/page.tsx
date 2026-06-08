'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Youtube, ArrowRight, Zap, FileText, Layout, CheckCircle, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from '@/components/Navbar';
import { extractYouTubeId } from '@/lib/utils';
import Image from 'next/image';

const features = [
  {
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
    title: "Psychological Insights",
    desc: "Extract deep mental frameworks and psychological hacks from top growth creators."
  },
  {
    icon: <Layout className="w-6 h-6 text-indigo-400" />,
    title: "Transformation Blueprints",
    desc: "Automatically identifies key mindset shifts, habits, and actionable growth paths."
  },
  {
    icon: <FileText className="w-6 h-6 text-emerald-400" />,
    title: "Premium Growth Reports",
    desc: "Download elegantly formatted PDF mindset blueprints ready for your transformation journey."
  }
];

export default function Home() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const videoId = extractYouTubeId(url);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoId) {
      setError('Please enter a valid YouTube URL');
      return;
    }
    
    // Redirect to processing page with the URL
    const encodedUrl = encodeURIComponent(url);
    router.push(`/processing?url=${encodedUrl}`);
  };

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-indigo-500/10 to-transparent -z-10 blur-[120px]" />
      <div className="absolute top-[400px] right-0 w-[400px] h-[400px] bg-purple-500/5 -z-10 blur-[100px]" />
      
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-400 mb-6">
              <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Advanced AI Growth Frameworks
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6 bg-gradient-to-b from-white to-neutral-400 bg-clip-text text-transparent">
              Turn YouTube Content into <br className="hidden md:block" />
              <span className="text-indigo-400">Personal Growth Blueprints</span>
            </h1>
            <p className="text-lg md:text-xl text-neutral-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Stop passively watching. Paste a link and let AI extract actionable mindset shifts, 
              psychological insights, and structured habit trackers from any video.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex flex-col items-center gap-8 relative max-w-2xl mx-auto"
          >
            <form onSubmit={handleGenerate} className="w-full flex flex-col sm:flex-row gap-3 p-2 bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 rounded-3xl shadow-2xl focus-within:border-indigo-500/50 transition-all">
              <div className="flex-1 flex items-center gap-3 px-4 py-3">
                <Youtube className="w-6 h-6 text-red-500 shrink-0" />
                <input
                  type="text"
                  placeholder="Paste YouTube video URL here..."
                  className="w-full bg-transparent border-none outline-none text-neutral-100 placeholder:text-neutral-500"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError('');
                  }}
                />
              </div>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 group transition-all"
              >
                Generate Blueprint
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
            
            <AnimatePresence>
              {thumbnailUrl && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative w-full aspect-video rounded-3xl overflow-hidden border border-neutral-800 group shadow-2xl"
                >
                  <Image 
                    src={thumbnailUrl} 
                    alt="Video Thumbnail" 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-neutral-950/20 group-hover:bg-transparent transition-colors duration-500" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20">
                      <PlayCircle className="w-8 h-8 text-white" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <p className="absolute -bottom-8 left-4 text-red-500 text-sm font-medium">
                {error}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-neutral-900/40 border border-neutral-800/50 rounded-[2rem] hover:bg-neutral-900/60 transition-colors group"
            >
              <div className="w-12 h-12 rounded-2xl bg-neutral-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-neutral-400 leading-relaxed text-sm">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Social Proof / Call to action */}
      <section className="py-20 px-4 border-t border-neutral-900">
        <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-display font-bold mb-8">Empowering 10,000+ Visionaries & High Performers</h2>
            <div className="flex flex-wrap justify-center gap-4 opacity-50 grayscale">
                <span className="px-4 py-2 bg-neutral-800 rounded-lg text-sm font-bold">Psychology Today</span>
                <span className="px-4 py-2 bg-neutral-800 rounded-lg text-sm font-bold">Mindset Weekly</span>
                <span className="px-4 py-2 bg-neutral-800 rounded-lg text-sm font-bold">Growth Labs</span>
                <span className="px-4 py-2 bg-neutral-800 rounded-lg text-sm font-bold">Wellness Hub</span>
            </div>
        </div>
      </section>

      <footer className="py-10 text-center text-neutral-600 text-sm">
        © 2024 Mindset Blueprint AI. All rights reserved.
      </footer>
    </main>
  );
}
