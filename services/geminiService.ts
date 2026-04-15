import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION_BASE, SYSTEM_INSTRUCTION_PREDICTION } from '../constants';
import { Subject, StudentClass, TopicStat } from '../types';

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!client) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key not found in environment variables");
      throw new Error("API Key missing");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
};

// Helper to check for Quota Errors
const isQuotaError = (error: any): boolean => {
  // Check direct properties
  if (error?.status === 429 || error?.code === 429) return true;
  
  // Check nested error object (common in Google APIs raw response)
  if (error?.error?.code === 429 || error?.error?.status === 'RESOURCE_EXHAUSTED') return true;

  const msg = error?.message || '';
  // Check message string for keywords
  if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) return true;

  return false;
};

export const generateStudyResponse = async (
  prompt: string,
  subject: Subject,
  studentClass: StudentClass,
  isComplex: boolean = false,
  imagesData?: { mimeType: string; data: string }[]
): Promise<string> => {
  const ai = getClient();
  
  // Context injection
  const contextPrompt = `Subject: ${subject}\nClass: ${studentClass}\nQuestion: ${prompt}`;

  // Base config with system instruction
  let config: any = {
    systemInstruction: SYSTEM_INSTRUCTION_BASE,
  };

  // Complex subjects that require deep reasoning
  const complexSubjects = [
    Subject.MATH, 
    Subject.HIGHER_MATH, 
    Subject.PHYSICS, 
    Subject.CHEMISTRY
  ];

  // Model Selection Logic
  let model = 'gemini-2.5-flash'; // Default to Flash

  // Priority 1: Complex Subjects MUST use gemini-3-pro-preview with Thinking
  if (complexSubjects.includes(subject)) {
    model = 'gemini-3-pro-preview';
    config.thinkingConfig = { thinkingBudget: 250 };
  } 
  // Priority 2: Explicit complexity requested
  else if (isComplex) {
    model = 'gemini-3-pro-preview';
    config.thinkingConfig = { thinkingBudget: 250 };
  }
  // Priority 3: General Queries - Use Flash with Search Grounding
  else {
    model = 'gemini-2.5-flash';
    config.tools = [{ googleSearch: {} }];
  }
  
  try {
    let contents: any;

    if (imagesData && imagesData.length > 0) {
      const imageParts = imagesData.map(img => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data
        }
      }));
      contents = {
        parts: [
          ...imageParts,
          { text: contextPrompt }
        ]
      };
    } else {
        contents = contextPrompt;
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config
    });

    let text = response.text || "দুঃখিত, আমি উত্তর তৈরি করতে পারিনি।";

    // Extract Grounding Metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && chunks.length > 0) {
      const uniqueLinks = new Set<string>();
      let sourceList = "";

      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
           if (!uniqueLinks.has(chunk.web.uri)) {
             uniqueLinks.add(chunk.web.uri);
             sourceList += `- [${chunk.web.title}](${chunk.web.uri})\n`;
           }
        }
      });

      if (sourceList) {
        text += `\n\n---\n**তথ্যসূত্র (Sources):**\n${sourceList}`;
      }
    }

    return text;
  } catch (error) {
    console.error("AI Error:", error);
    
    // Fallback logic
    if (isQuotaError(error)) {
        console.warn("Quota exceeded, falling back to Flash...");
        try {
            // Remove thinking config for Flash
            const fallbackConfig = { systemInstruction: SYSTEM_INSTRUCTION_BASE };
            const fallbackResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: contextPrompt, 
                config: fallbackConfig
            });
            return fallbackResponse.text; // Silent fallback (removed warning text)
        } catch (e) {
            return "দুঃখিত, সার্ভার বর্তমানে খুব ব্যস্ত। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।";
        }
    }
    
    return "দুঃখিত, একটি ত্রুটি হয়েছে। আবার চেষ্টা করুন।";
  }
};

export const chatWithAiStream = async function* (
  history: { role: string; parts: { text: string }[] }[],
  message: string,
  subject: Subject,
  imagesData?: { mimeType: string; data: string }[]
) {
  const ai = getClient();
  
  // Default to Pro
  let model = 'gemini-3-pro-preview';
  
  let config: any = {
    systemInstruction: SYSTEM_INSTRUCTION_BASE + `\nCurrent Subject context: ${subject}`,
  };

  if ([Subject.MATH, Subject.HIGHER_MATH, Subject.PHYSICS, Subject.CHEMISTRY].includes(subject)) {
     config.thinkingConfig = { thinkingBudget: 250 };
  }

  try {
    const chat = ai.chats.create({
        model,
        config,
        history: history as any
    });

    let messageParts: any[] = [{ text: message }];
    if (imagesData && imagesData.length > 0) {
      const imageParts = imagesData.map(img => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data
        }
      }));
      messageParts = [...imageParts, ...messageParts];
    }

    const result = await chat.sendMessageStream({ message: messageParts });
    
    for await (const chunk of result) {
        yield chunk.text || '';
    }
  } catch (error: any) {
    // Fallback Logic
    if (isQuotaError(error)) {
        console.warn("Quota exceeded during chat, switching to Flash");
        model = 'gemini-2.5-flash';
        delete config.thinkingConfig; // Flash does not support thinking budget
        
        try {
            const chat = ai.chats.create({
                model,
                config,
                history: history as any
            });
            
            let messageParts: any[] = [{ text: message }];
            if (imagesData && imagesData.length > 0) {
              const imageParts = imagesData.map(img => ({
                inlineData: {
                  mimeType: img.mimeType,
                  data: img.data
                }
              }));
              messageParts = [...imageParts, ...messageParts];
            }

            const result = await chat.sendMessageStream({ message: messageParts });
            for await (const chunk of result) {
                yield chunk.text || '';
            }
        } catch (fallbackError) {
             console.error("Fallback failed", fallbackError);
             yield "দুঃখিত, সার্ভার বর্তমানে খুব ব্যস্ত।";
        }
    } else {
        throw error;
    }
  }
};

export const generateQuiz = async (subject: Subject, topic: string, count: number = 5): Promise<string> => {
  const ai = getClient();
  const model = 'gemini-2.5-flash';

  const prompt = `Create a quiz for Class 9-10 student.
  Subject: ${subject}
  Topic: ${topic}
  Number of questions: ${count}
  
  Format: JSON array of objects.
  Each object must have:
  - id (string)
  - question (string in Bangla)
  - options (array of 4 strings in Bangla)
  - correctAnswer (string, matching one option)
  - explanation (string in Bangla, explaining why)
  
  Return ONLY raw JSON. No markdown formatting.`;

  try {
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            systemInstruction: SYSTEM_INSTRUCTION_BASE
        }
    });
    return response.text || '[]';
  } catch (error) {
      console.error("Quiz Gen Error", error);
      return '[]';
  }
};

// ExamPattern-V2 Analysis
export const generatePredictionAnalysis = async (
  subject: Subject,
  district: string,
  school: string,
  highProbList: TopicStat[],
  userContext?: string
): Promise<string> => {
  const ai = getClient();
  let model = 'gemini-3-pro-preview'; 

  const highProbNames = highProbList.map(t => t.name).join(', ');
  const prompt = `Analyze the exam pattern for:
  Subject: ${subject}
  Location: ${district}, School: ${school}
  ${userContext ? `Student Note/Focus Area: "${userContext}"` : ''}
  
  High Probability Topics Identified (Calculated Score): ${highProbNames}
  
  Please provide a comprehensive analysis.
  Strictly follow the Rules:
  - NO 100% Guarantees. Use "High Probability".
  - NO Exact Question Leaks. Suggest Patterns.
  - Tone: Friendly, Big Brother (Vai-Pro).
  
  Sections:
  1. Exam Pattern Analysis (Analysis of trends in this district)
  2. Top 3 Suggested Topics (With reasoning)
  3. Teacher's Priority (Based on Teacher Bias score)
  4. Smart Strategy (Night before & Exam hall tips)
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_PREDICTION,
        thinkingConfig: { thinkingBudget: 250 } 
      }
    });
    return response.text || "বিশ্লেষণ তৈরি করা সম্ভব হয়নি।";
  } catch (error) {
    console.error("Prediction Error:", error);
    
    // Fallback Logic
    if (isQuotaError(error)) {
         console.warn("Quota exceeded for Prediction, falling back to Flash");
         try {
             const fallbackResponse = await ai.models.generateContent({
                 model: 'gemini-2.5-flash',
                 contents: prompt,
                 config: {
                     systemInstruction: SYSTEM_INSTRUCTION_PREDICTION,
                     // removed thinkingConfig
                 }
             });
             return fallbackResponse.text; // Silent fallback
         } catch (fallbackError) {
             console.error("Fallback Prediction Error:", fallbackError);
             return "দুঃখিত, সার্ভারের চাপ বেশি থাকায় এখন বিশ্লেষণ করা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।";
         }
    }

    return "দুঃখিত, প্যাটার্ন বিশ্লেষণ করতে সমস্যা হয়েছে।";
  }
};