'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Download, RefreshCcw, ArrowLeft, FileText, Check, Copy, Sparkles, BookOpen, PlayCircle, Zap, CheckCircle, AlertCircle, Layout, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { StudyNotes } from '@/lib/gemini';
import { extractYouTubeId } from '@/lib/utils';

interface DetailedResult extends StudyNotes {
  url?: string;
  id?: string;
}

export default function ResultPage() {
  const router = useRouter();
  const [data, setData] = useState<DetailedResult | null>(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('current_result');
    if (!saved) {
      router.push('/');
      return;
    }
    setTimeout(() => {
      setData(JSON.parse(saved));
    }, 0);
  }, [router]);

  const videoId = data?.url ? extractYouTubeId(data.url) : null;
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;

  const handleDownload = async () => {
    if (!data) return;
    setDownloading(true);
    try {
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error("PDF failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_growth_blueprint.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = () => {
    if (!data) return;
    const text = `
${data.title}
${data.subtitle}

SUMMARY:
${data.quickSummary?.join('\n') || ''}

MAIN TAKEAWAY:
${data.mainTakeaway}
    `.trim();
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) return null;

  const tabs = [
    { id: 'summary', label: 'The Mindset', icon: <FileText className="w-4 h-4" /> },
    { id: 'concepts', label: 'Frameworks', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'process', label: 'Habit Shift', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'tools', label: 'Resources', icon: <Zap className="w-4 h-4" /> },
    { id: 'insights', label: 'Gold Insights', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'action', label: 'Growth Plan', icon: <CheckCircle className="w-4 h-4" /> },
  ];

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 flex flex-col items-center bg-neutral-950 text-neutral-100">
      <Navbar />

      <div className="w-full max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex-1">
            <Link href="/" className="inline-flex items-center gap-2 text-neutral-500 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>New Analysis</span>
            </Link>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight leading-tight max-w-3xl mb-2">
              {data.title}
            </h1>
            <p className="text-xl text-indigo-400 font-medium font-display">{data.subtitle}</p>
          </div>
          
          <div className="flex flex-wrap gap-3 shrink-0">
            <button 
              onClick={handleCopy}
              className="flex items-center gap-2 px-5 py-3 bg-neutral-900 border border-neutral-800 rounded-2xl hover:bg-neutral-800 transition-colors text-sm font-medium"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button 
              disabled={downloading}
              onClick={handleDownload}
              className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl transition-all shadow-lg shadow-indigo-500/20 text-sm font-bold scale-105"
            >
              {downloading ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {downloading ? 'Preparing Blueprint...' : 'Download Growth Blueprint'}
            </button>
          </div>
        </div>

        <div className="flex border-b border-neutral-800 mb-8 overflow-x-auto no-scrollbar scroll-smooth">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap transition-all relative ${
                activeTab === tab.id ? 'text-indigo-400' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {activeTab === 'summary' && (
                <motion.div key="summary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                   <div className="p-8 md:p-12 bg-neutral-900/40 border border-neutral-800 rounded-[3rem]">
                      <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
                        <Zap className="text-indigo-400" /> Quick Summary
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {data.quickSummary?.map((s, i) => (
                          <div key={i} className="flex gap-3 text-neutral-300">
                             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                             <p>{s}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-12 p-8 bg-indigo-600/10 border border-indigo-500/20 rounded-[2rem]">
                        <h3 className="text-indigo-300 font-bold mb-2 uppercase tracking-widest text-xs">Core Insight</h3>
                        <p className="text-2xl text-white font-medium">{data.mainTakeaway}</p>
                      </div>
                   </div>

                   <div className="p-8 md:p-12 bg-neutral-900/40 border border-neutral-800 rounded-[3rem]">
                      <h2 className="text-2xl font-bold mb-6">Why This Matters</h2>
                      <p className="text-neutral-400 text-lg leading-relaxed">{data.whyThisVideoMatters}</p>
                      <div className="mt-8 pt-8 border-t border-neutral-800 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-400">
                           <AlertCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-neutral-500 text-sm uppercase font-bold tracking-wider">Problem Solved</p>
                          <p className="text-white text-lg">{data.coreProblemSolved}</p>
                        </div>
                      </div>
                   </div>
                </motion.div>
              )}

              {activeTab === 'concepts' && (
                <motion.div key="concepts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    {data.mainConcepts?.map((c, i) => (
                      <div key={i} className="p-10 bg-neutral-900/40 border border-neutral-800 rounded-[3rem] hover:border-indigo-500/30 transition-all">
                        <h3 className="text-2xl font-bold text-white mb-2">{c.term}</h3>
                        <p className="text-indigo-400 italic mb-4">{c.description}</p>
                        <p className="text-neutral-400 leading-relaxed">{c.details}</p>
                      </div>
                    ))}
                </motion.div>
              )}

              {activeTab === 'process' && (
                <motion.div key="process" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                   {data.stepByStepProcess?.map((s, i) => (
                     <div key={i} className="flex gap-6 group">
                        <div className="flex flex-col items-center shrink-0">
                          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-lg">
                            {i + 1}
                          </div>
                          {i < (data.stepByStepProcess?.length || 0) - 1 && <div className="w-0.5 h-full bg-neutral-800 my-2" />}
                        </div>
                        <div className="pb-12 flex-1">
                           <h3 className="text-2xl font-bold mb-3">{s.step}</h3>
                           <div className="space-y-4 bg-neutral-900/30 p-6 rounded-3xl border border-neutral-800">
                             <p className="text-neutral-300 font-medium">✨ Action: {s.action}</p>
                             <p className="text-neutral-400 text-sm">{s.whyItMatters}</p>
                             <div className="p-3 px-5 bg-red-500/10 rounded-xl inline-block">
                                <p className="text-red-400 text-sm font-bold">⚠️ Avoid: {s.commonMistakes}</p>
                             </div>
                           </div>
                        </div>
                     </div>
                   ))}
                </motion.div>
              )}

              {activeTab === 'tools' && (
                <motion.div key="tools" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {data.toolsAndResources?.map((t, i) => (
                     <div key={i} className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[2.5rem] flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold">{t.name}</h3>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${t.isBeginnerFriendly ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {t.isBeginnerFriendly ? 'Beginner' : 'Advanced'}
                            </span>
                          </div>
                          <p className="text-neutral-400 text-sm mb-4">{t.purpose}</p>
                        </div>
                        <div className="pt-4 border-t border-neutral-800">
                           <p className="text-indigo-400 text-xs font-bold uppercase tracking-tight mb-2">Key Benefit</p>
                           <p className="text-neutral-200 text-sm">{t.benefits}</p>
                        </div>
                     </div>
                   ))}
                </motion.div>
              )}

              {activeTab === 'insights' && (
                <motion.div key="insights" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                   <div className="p-10 bg-gradient-to-br from-indigo-950/30 to-purple-950/30 border border-indigo-500/20 rounded-[3rem] text-center">
                      <h3 className="text-indigo-300 font-bold mb-4 uppercase tracking-widest">Most Valuable Insight</h3>
                      <p className="text-3xl md:text-4xl text-white font-display font-bold leading-tight italic">
                        &ldquo;{data.mostValuableInsight}&rdquo;
                      </p>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {data.insights?.map((ins, i) => (
                        <div key={i} className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[2.5rem]">
                           <span className="text-xs font-black uppercase text-indigo-500 mb-2 block tracking-widest">{ins.type}</span>
                           <p className="text-neutral-300 leading-relaxed font-medium">{ins.content}</p>
                        </div>
                      ))}
                   </div>
                </motion.div>
              )}

              {activeTab === 'action' && (
                <motion.div key="action" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[2.5rem]">
                         <h4 className="font-bold text-indigo-400 mb-6 flex items-center gap-2">
                           <Zap className="w-4 h-4" /> Start
                         </h4>
                         <ul className="space-y-3">
                           {data.actionPlan?.beginner?.map((t, i) => (
                             <li key={i} className="text-sm text-neutral-400 flex gap-2">
                               <div className="w-1 h-1 rounded-full bg-neutral-600 mt-2 shrink-0" /> {t}
                             </li>
                           ))}
                         </ul>
                      </div>
                      <div className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[2.5rem]">
                         <h4 className="font-bold text-indigo-400 mb-6 flex items-center gap-2">
                           <Layout className="w-4 h-4" /> Scale
                         </h4>
                         <ul className="space-y-3">
                           {data.actionPlan?.intermediate?.map((t, i) => (
                             <li key={i} className="text-sm text-neutral-400 flex gap-2">
                               <div className="w-1 h-1 rounded-full bg-neutral-600 mt-2 shrink-0" /> {t}
                             </li>
                           ))}
                         </ul>
                      </div>
                      <div className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[2.5rem]">
                         <h4 className="font-bold text-indigo-400 mb-6 flex items-center gap-2">
                           <Sparkles className="w-4 h-4" /> Master
                         </h4>
                         <ul className="space-y-3">
                           {data.actionPlan?.advanced?.map((t, i) => (
                             <li key={i} className="text-sm text-neutral-400 flex gap-2">
                               <div className="w-1 h-1 rounded-full bg-neutral-600 mt-2 shrink-0" /> {t}
                             </li>
                           ))}
                         </ul>
                      </div>
                   </div>

                   <div className="p-10 bg-neutral-900/40 border border-neutral-800 rounded-[3rem]">
                      <h4 className="text-xl font-bold mb-8">Implementation Checklist</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.actionPlan?.checklist?.map((c, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-neutral-800/20 rounded-2xl border border-neutral-800/50">
                             <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center">
                               <Check className="w-4 h-4" />
                             </div>
                             <span className="text-neutral-300 font-medium">{c}</span>
                          </div>
                        ))}
                      </div>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="p-8 bg-neutral-900/40 border border-neutral-800 rounded-[3rem]">
              <div className="relative aspect-video rounded-3xl overflow-hidden mb-6 border border-neutral-800">
                 {thumbnailUrl && (
                   <Image 
                    src={thumbnailUrl} 
                    alt="Thumbnail" 
                    fill 
                    className="object-cover opacity-60" 
                    referrerPolicy="no-referrer"
                  />
                 )}
                 <div className="absolute inset-0 flex items-center justify-center">
                   <a href={data.url} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white scale-110 shadow-xl">
                      <PlayCircle className="w-6 h-6" />
                   </a>
                 </div>
              </div>
              <div className="space-y-4">
                 <div>
                    <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Source</p>
                    <p className="text-white font-bold text-sm truncate">{data.channelName}</p>
                 </div>
                 <div>
                    <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Runtime</p>
                    <p className="text-white font-bold text-sm">{data.duration}</p>
                 </div>
              </div>
            </div>

            <div className="p-8 bg-indigo-600/5 border border-indigo-500/20 rounded-[3rem]">
               <h3 className="text-lg font-bold text-indigo-300 mb-6 flex items-center gap-2">
                 <CheckCircle className="w-5 h-5 text-indigo-400" /> Key Takeaways
               </h3>
               <div className="space-y-4">
                  {data.top10Takeaways?.slice(0, 5).map((t, i) => (
                    <div key={i} className="flex gap-3 text-sm text-neutral-400">
                       <span className="text-indigo-500 font-bold">0{i+1}.</span>
                       <span>{t}</span>
                    </div>
                  ))}
               </div>
               <Link href="/history" className="mt-8 flex items-center justify-center gap-2 w-full py-3 bg-neutral-900 border border-neutral-800 rounded-2xl text-xs font-bold text-neutral-400 hover:text-white transition-all">
                  Access Growth Vault <ArrowRight className="w-4 h-4" />
               </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
