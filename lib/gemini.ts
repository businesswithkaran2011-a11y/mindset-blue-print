import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export interface StudyNotes {
  title: string;
  subtitle: string;
  shortDescription: string;
  channelName: string;
  duration: string;
  
  // Page 2: Summary
  quickSummary: string[];
  mainTakeaway: string;
  inOneMinute: string;
  whyThisVideoMatters: string;
  coreProblemSolved: string;
  
  // Page 3: Concepts
  mainConcepts: {
    term: string;
    description: string;
    details: string;
  }[];
  
  // Page 4: Process
  stepByStepProcess: {
    step: string;
    action: string;
    whyItMatters: string;
    commonMistakes: string;
  }[];
  
  // Page 5: Tools
  toolsAndResources: {
    name: string;
    purpose: string;
    benefits: string;
    isBeginnerFriendly: boolean;
  }[];
  
  // Page 6: Insights
  insights: {
    type: string; // "Mindset", "Productivity", "Hidden Lesson", "Smart Observation"
    content: string;
  }[];
  mostValuableInsight: string;
  
  // Page 7: Examples
  examples: {
    scenario: string;
    explanation: string;
    useCase: string;
  }[];
  
  // Page 8: Action Plan
  actionPlan: {
    beginner: string[];
    intermediate: string[];
    advanced: string[];
    checklist: string[];
  };
  
  // Page 9: FAQ
  faqs: {
    question: string;
    answer: string;
  }[];
  
  // Page 10: Final Recap
  finalSummary: string;
  top10Takeaways: string[];
  biggestMistakesToAvoid: string[];
  nextLearningRecommendation: string;
}

export async function analyzeTranscript(transcript: string, videoTitle: string): Promise<StudyNotes> {
  const prompt = `
    Create a professional premium mindset improvement and personal growth ebook blueprint from the following YouTube video transcript.
    Video Title: "${videoTitle}"
    
    TRANSCRIPT:
    ${transcript.substring(0, 30000)}

    Generate a JSON object following the specified schema.
    
    Focus Areas for AI:
    - Identify psychological frameworks and mental models.
    - Extract actionable habit shifts and mindset hacks.
    - Focus on personal development, productivity, and mindset transformation.
    - Use powerful, motivating language.
    
    Constraints:
    - Language: Simple English or Hinglish depending on transcript context.
    - Style: Professional, structured, easy to read.
    - Be thorough. The output should be a complete transformation report with 10 key takeaways.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: [
          "title", "subtitle", "shortDescription", "channelName", "duration",
          "quickSummary", "mainTakeaway", "inOneMinute", "whyThisVideoMatters", "coreProblemSolved",
          "mainConcepts", "stepByStepProcess", "toolsAndResources", "insights", "mostValuableInsight",
          "examples", "actionPlan", "faqs", "finalSummary", "top10Takeaways", "biggestMistakesToAvoid", "nextLearningRecommendation"
        ],
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          shortDescription: { type: Type.STRING },
          channelName: { type: Type.STRING },
          duration: { type: Type.STRING },
          quickSummary: { type: Type.ARRAY, items: { type: Type.STRING } },
          mainTakeaway: { type: Type.STRING },
          inOneMinute: { type: Type.STRING },
          whyThisVideoMatters: { type: Type.STRING },
          coreProblemSolved: { type: Type.STRING },
          mainConcepts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                description: { type: Type.STRING },
                details: { type: Type.STRING }
              }
            }
          },
          stepByStepProcess: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                action: { type: Type.STRING },
                whyItMatters: { type: Type.STRING },
                commonMistakes: { type: Type.STRING }
              }
            }
          },
          toolsAndResources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                purpose: { type: Type.STRING },
                benefits: { type: Type.STRING },
                isBeginnerFriendly: { type: Type.BOOLEAN }
              }
            }
          },
          insights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                content: { type: Type.STRING }
              }
            }
          },
          mostValuableInsight: { type: Type.STRING },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                scenario: { type: Type.STRING },
                explanation: { type: Type.STRING },
                useCase: { type: Type.STRING }
              }
            }
          },
          actionPlan: {
            type: Type.OBJECT,
            properties: {
              beginner: { type: Type.ARRAY, items: { type: Type.STRING } },
              intermediate: { type: Type.ARRAY, items: { type: Type.STRING } },
              advanced: { type: Type.ARRAY, items: { type: Type.STRING } },
              checklist: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              }
            }
          },
          finalSummary: { type: Type.STRING },
          top10Takeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
          biggestMistakesToAvoid: { type: Type.ARRAY, items: { type: Type.STRING } },
          nextLearningRecommendation: { type: Type.STRING }
        }
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from AI");
  }
  
  try {
    // Basic cleaning in case the model returns markdown or other text
    let cleanText = text.trim();
    if (cleanText.startsWith("```json")) {
      cleanText = cleanText.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (cleanText.startsWith("```")) {
      cleanText = cleanText.replace(/^```/, "").replace(/```$/, "").trim();
    }
    
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Failed to parse Gemini response as JSON:", text);
    throw new Error("The AI response was not in the expected format. Please try again.");
  }
}
