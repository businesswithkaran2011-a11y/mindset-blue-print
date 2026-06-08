'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, CheckCircle, Brain, Youtube, FileText, AlertCircle, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';

const steps = [
  { id: 'fetch', label: 'Extracting transcript from YouTube...', icon: <Youtube className="w-5 h-5" /> },
  { id: 'analyze', label: 'Processing with Gemini AI...', icon: <Brain className="w-5 h-5" /> },
  { id: 'generate', label: 'Structuring comprehensive notes...', icon: <FileText className="w-5 h-5" /> }
];

import { Suspense } from 'react';

function ProcessingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const url = searchParams.get('url');
  
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const processedRef = useRef(false);

  useEffect(() => {
    if (!url) {
      router.push('/');
      return;
    }

    if (processedRef.current) return;
    processedRef.current = true;

    async function process() {
      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Generation failed");
        }

        const result = await response.json();
        
        const history = JSON.parse(localStorage.getItem('study_history') || '[]');
        const newItem = {
          ...result,
          id: Date.now().toString(),
          url,
          date: new Date().toISOString()
        };
        localStorage.setItem('study_history', JSON.stringify([newItem, ...history]));
        localStorage.setItem('current_result', JSON.stringify(newItem));
        
        setCurrentStep(steps.length);
        
        setTimeout(() => {
          router.push('/result');
        }, 1000);

      } catch (err: any) {
        setError(err.message || "An unexpected error occurred");
      }
    }

    const interval = setInterval(() => {
        setCurrentStep(prev => prev < steps.length - 1 ? prev + 1 : prev);
    }, 4000);

    process();

    return () => clearInterval(interval);
  }, [url, router]);

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 rounded-[2.5rem] p-10 text-center shadow-2xl">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div 
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 border border-red-500/20">
                <AlertCircle className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Analysis Failed</h2>
                <p className="text-neutral-400 max-w-sm mx-auto">
                  {error}
                </p>
              </div>
              <button 
                onClick={() => router.push('/')}
                className="bg-neutral-800 hover:bg-neutral-700 text-white px-8 py-3 rounded-2xl font-medium transition-all"
              >
                Go Back
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-10"
            >
              <div className="relative w-32 h-32 mx-auto">
                  <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-indigo-400" />
                  </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold">Synthesizing Notes</h2>
                <p className="text-neutral-500">Our AI is listening and learning for you...</p>
              </div>

              <div className="space-y-4 max-w-sm mx-auto text-left">
                {steps.map((step, idx) => {
                  const isDone = currentStep > idx;
                  const isActive = currentStep === idx;
                  
                  return (
                    <div 
                      key={step.id} 
                      className={`flex items-center gap-4 transition-all duration-500 ${isDone || isActive ? 'opacity-100' : 'opacity-20'}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${isDone ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500' : isActive ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-500' : 'bg-neutral-800 border-neutral-700'}`}>
                        {isDone ? <CheckCircle className="w-5 h-5" /> : isActive ? <Loader2 className="w-5 h-5 animate-spin" /> : step.icon}
                      </div>
                      <span className={`text-sm font-medium ${isDone ? 'text-neutral-300' : isActive ? 'text-white' : 'text-neutral-500'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentStep / steps.length) * 100}%` }}
                      className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
                  />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ProcessingPage() {
  return (
    <main className="min-h-screen pt-32 px-4">
      <Navbar />
      <Suspense fallback={
        <div className="max-w-xl mx-auto p-10 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-indigo-500" />
        </div>
      }>
        <ProcessingContent />
      </Suspense>
      
      {/* Decorative */}
      <div className="fixed bottom-10 left-10 opacity-20 hidden lg:block">
          <pre className="text-[10px] font-mono leading-none">
            {`01010110 01101001 01100100 01100101 01101111\n01000001 01101110 01100001 01101100 01111001\n01111010 01100101 01110010 10101010 10101010`}
          </pre>
      </div>
    </main>
  );
}
