import { YoutubeTranscript } from 'youtube-transcript';

export function getThumbnailUrl(url: string) {
  const videoId = extractVideoId(url);
  return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
}

export async function getYouTubeTranscript(url: string) {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error("Invalid YouTube URL");

  // Prioritize RapidAPI if key is available as requested
  if (process.env.RAPIDAPI_KEY) {
    try {
      console.log("Attempting RapidAPI transcript extraction...");
      const options = {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
          'X-RapidAPI-Host': 'youtube-transcript3.p.rapidapi.com'
        }
      };

      const response = await fetch(`https://youtube-transcript3.p.rapidapi.com/api/transcript?videoId=${videoId}`, options);
      const data = await response.json();

      if (data && data.transcript) {
        // Handle potential different response structures
        if (Array.isArray(data.transcript)) {
          return data.transcript.map((t: any) => t.text).join(' ');
        }
        return typeof data.transcript === 'string' ? data.transcript : JSON.stringify(data.transcript);
      }
    } catch (rapidErr) {
      console.error("RapidAPI failed, falling back to standard extraction:", rapidErr);
    }
  }

  try {
    const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
    if (!transcriptItems || transcriptItems.length === 0) {
      throw new Error("No transcript found for this video.");
    }
    return transcriptItems.map(item => item.text).join(' ');
  } catch (error: any) {
    console.error("Transcript extraction error:", error);
    
    const message = error.message || "";
    if (message.includes("Transcript is disabled")) {
      throw new Error("Captions are disabled for this video. Please try a video that has closed captions (CC) enabled.");
    }
    
    throw new Error("Failed to extract video content. Please ensure the link is correct and the video has captions.");
  }
}

export function extractVideoId(url: string) {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[7].length === 11) ? match[7] : null;
}

export async function getVideoTitle(url: string) {
  try {
    const videoId = extractVideoId(url);
    if (!videoId) return "YouTube Video";
    
    // Using a simple fetch to get the page and extract title from <title> tag
    // This is a bit of a hack but avoids requiring a YouTube Data API Key
    const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
    const text = await response.text();
    const match = text.match(/<title>(.*?)<\/title>/);
    return match ? match[1].replace(" - YouTube", "") : "YouTube Video";
  } catch (error) {
    return "YouTube Video";
  }
}
