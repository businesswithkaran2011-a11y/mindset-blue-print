import { NextRequest, NextResponse } from 'next/server';
import { getYouTubeTranscript, getVideoTitle } from '@/lib/youtube';
import { analyzeTranscript } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "YouTube URL is required" }, { status: 400 });
    }

    // 1. Fetch Transcript
    const transcript = await getYouTubeTranscript(url);
    
    // 2. Fetch Video Title
    const title = await getVideoTitle(url);

    // 3. AI Analysis
    // Note: If transcript is too long, it might exceed Gemini's context or our timeout.
    // For now, we'll try to process it as is. 
    // Pro tip: In production, consider chunking or summarizing chunks first.
    const result = await analyzeTranscript(transcript, title);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("API Analyze Error:", error);
    return NextResponse.json({ 
      error: error.message || "An error occurred during analysis" 
    }, { status: 500 });
  }
}
