
import { GoogleGenAI } from "@google/genai";
import { Category, Difficulty, Question, GameMode, Language } from "../types";

const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateComeback = async (input: string, dialect: string): Promise<string> => {
  if (!apiKey) return "Error: API Key missing.";

  const prompt = `
    Act as a witty, sarcastic, and funny 'Roast Master' (expert in Qasf Jabhat).
    The user will provide an insult or a statement they received.
    Your task is to provide a POWERFUL, FUNNY, and DESTROYING comeback/reply.
    
    DIALECT: ${dialect} (Strictly use slang/style of this dialect).
    INPUT: "${input}"
    
    Rules:
    - Keep it short and punchy.
    - Be creative.
    - If the input is "You are a cow", reply with something related but sharper.
    - Do not explain the joke, just give the reply.
    - Allow mild roasting but avoid hate speech or extreme profanity.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "No comeback found.";
  } catch (error) {
    console.error("WZX Error:", error);
    return "Error generating comeback.";
  }
};

export const generateQuestions = async (
  categoryInput: Category | Category[], 
  difficulty: Difficulty, 
  count: number = 10,
  gameMode: GameMode = 'CLASSIC',
  language: Language = 'ar'
): Promise<Question[]> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return getMockQuestions(Array.isArray(categoryInput) ? categoryInput[0] : categoryInput, language);
  }

  const modelId = "gemini-2.5-flash";
  
  // Handle Mixed Categories
  const isMixed = Array.isArray(categoryInput);
  const categoryText = Array.isArray(categoryInput) 
    ? categoryInput.join(', ') 
    : categoryInput;

  const langText = language === 'ar' ? 'Arabic' : 'English';

  let prompt = `
    You are a quiz master for a game called 'Sharq > Gharb'.
    Generate ${count} multiple-choice questions in ${langText}.
    Category ID: ${categoryText}
    Difficulty: ${difficulty}
  `;

  // --- GAME MODE SPECIFIC INSTRUCTIONS ---
  if (gameMode === 'KIDS') {
    prompt += `
    
    *** CRITICAL MODE: KIDS (Age 5-10) ***
    - ROLE: Kindergarten/Primary School Teacher.
    - TONE: Fun, Cheerful, Encouraging, Simple.
    - LANGUAGE: Simple ${langText}.
    - RESTRICTIONS: NO violence, NO politics, NO complex history, NO obscure facts.
    - IMAGES: MANDATORY. You MUST find a visual for every question. Use "cartoon", "clipart", or "illustration" in your search queries.
    
    CATEGORY RULES FOR KIDS:
    - ANIMALS: Images of animals. Question about sounds/features.
    - CARTOONS: Famous characters (Disney, SpongeBob). Image of the character.
    - COLORS_SHAPES: Image of a colored object or shape.
    - FOOTBALL: Image of a ball or famous player (Messi/Ronaldo).
    `;
  } else if (gameMode === 'STUDENTS') {
    prompt += `
    
    *** CRITICAL MODE: STUDENTS (Age 12-18) ***
    - ROLE: High School Teacher.
    - TONE: Academic.
    - LANGUAGE: Academic ${langText}.
    - FOCUS: School Curriculum topics.
    - IMAGES: MANDATORY. Use "diagram", "map", or "educational photo" in search.
    `;
  } else {
    // CLASSIC / ORIGINAL
    prompt += `
    *** MODE: ORIGINAL / GENERAL ***
    - AUDIENCE: General Public in Saudi Arabia & Gulf Region.
    - TONE: Entertaining, Trivia Night style.
    - IMAGES: MANDATORY. Find a relevant high-quality image.
    `;
  }

  prompt += `
    Your Goal: 
    1. Generate valid questions.
    2. Use the 'googleSearch' tool to find a REAL, VALID, DIRECT image URL for EVERY question.
    3. Return valid JSON.

    JSON Structure:
    {
      "questions": [
        {
          "text": "Question text in ${langText}",
          "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
          "correctAnswer": "The correct option text",
          "imageUrl": "https://...", 
          "countryCode": "SA", // ONLY for FLAGS category
          "explanation": "Brief explanation in ${langText}"
        }
      ]
    }
  `;

  // --- SPECIFIC CATEGORY RULES ---
  if (categoryInput === Category.FLAGS) {
    prompt += `
      - The 'text' MUST ask "Which country is this?".
      - The 'options' must be 4 distinct country names in ${langText}.
      - CRITICAL: You MUST provide the 'countryCode'.
    `;
  }

  if (categoryInput === Category.MAPS) {
    prompt += `
      *** STRICT RULES FOR 'MAPS' ***
      - QUESTION: "Which country is shown in this map?" or "Identify this country from its outline".
      - IMAGE SEARCH: "Outline map of [Country Name] silhouette", "Map shape of [Country]".
      - CONTENT: Use recognizable country shapes.
    `;
  }

  if (categoryInput === Category.CAPITALS) {
    prompt += `
      - QUESTION: "What is the capital of [Country]?"
      - IMAGE SEARCH: Famous landmark in the capital city.
    `;
  }

  if (categoryInput === Category.VIDEO_GAMES) {
    prompt += `
      - TOPICS: Popular games (FIFA, Call of Duty, Fortnite, League of Legends, Elden Ring, GTA, Minecraft).
      - IMAGES: Gameplay screenshots or Cover art.
    `;
  }

  if (categoryInput === Category.FALCONS_ESPORTS) {
    prompt += `
      *** STRICT RULES FOR 'FALCONS_ESPORTS' ***
      - TOPIC: "Team Falcons" (Saudi Esports Organization).
      - QUESTIONS: About their achievements, tournaments (Gamers8, Esports World Cup), players (Msdossary, etc.), and games they compete in.
      - DO NOT ask about the bird "Falcon" unless it's about the logo.
      - IMAGE SEARCH: "Team Falcons Esports Logo", "Team Falcons players", "Msdossary".
    `;
  }

  if (categoryInput === Category.TRENDS) {
    prompt += `
      *** RULES FOR 'TRENDS' ***
      - TOPICS: Recent viral trends on TikTok, Twitter, Instagram, YouTube (specifically in Saudi Arabia/Arab world and Global).
      - QUESTIONS: About viral memes, challenges, famous influencers, or trending events.
    `;
  }

  if (categoryInput === Category.SAUDI_RESTAURANTS) {
    prompt += `
      *** STRICT RULES FOR 'SAUDI_RESTAURANTS' ***
      - TOPICS: Famous restaurants and fast food chains in Saudi Arabia (e.g., Al Baik, Al Tazaj, Herfy, Kudu, Maestros, Mama Noura).
      - QUESTIONS: Identify the restaurant from logo/food, or ask about famous dishes.
      - IMAGE SEARCH: "Al Baik logo", "Kudu meal", "Herfy burger", "Mama Noura shawarma".
    `;
  }

  if (categoryInput === Category.SAUDI_SWEETS_COFFEE) {
    prompt += `
      *** STRICT RULES FOR 'SAUDI_SWEETS_COFFEE' ***
      - TOPICS: Traditional Saudi sweets (Masoub, Haneeni, Kleija, Dates) and modern coffee culture (Saudi Coffee, famous local cafes).
      - QUESTIONS: "What is this sweet?", "What is the main ingredient of Haneeni?", etc.
      - IMAGE SEARCH: "Masoub dish", "Saudi Coffee pot", "Kleija biscuit".
    `;
  }

  if (categoryInput === Category.OLD_GOOD_TIMES) {
    prompt += `
      *** STRICT RULES FOR 'OLD_GOOD_TIMES' (Zaman Al Tayibeen) ***
      - TOPICS: Nostalgic snacks, candies, toys, and electronics from the 80s and 90s in Saudi Arabia.
      - QUESTION FORMAT: MUST be identification questions like: "What is this game?", "What is this candy?", "What is this cartoon?".
      - IMAGE SEARCH: "Old saudi candy wrappers 90s", "Riko candy", "Ghandour Yamama old", "Atari console", "Captain Majid", "Sun Top juice old".
      - VIBE: Pure Nostalgia.
    `;
  }

  if (categoryInput === Category.COMPLETE_QURAN || (Array.isArray(categoryInput) && categoryInput.includes(Category.COMPLETE_QURAN))) {
    prompt += `
      *** STRICT RULES FOR 'COMPLETE_QURAN' ***
      - QUESTION FORMAT: "Complete the verse: [First part of verse]..."
      - CONTENT: Use FAMOUS and WELL-KNOWN verses from the Holy Quran.
      - ACCURACY: The text MUST be 100% accurate to the standard Quranic text (Uthmani script preferred if possible, but standard Arabic text is mandatory). NO TYPOS.
      - OPTIONS: 
          - 1 Correct completion (the immediate next words of the verse).
          - 3 Incorrect completions (plausible but wrong, or from different verses).
      - LANGUAGE: Must be in Arabic regardless of the 'langText' setting for the verse text itself.
      - IMAGES: Search for "Quran calligraphy" or "Islamic Pattern" or "Mosque".
    `;
  }
  
  if (isMixed) {
    prompt += `
      - Distribute questions evenly across: ${categoryText}.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: gameMode === 'KIDS' ? 0.5 : (categoryInput === Category.COMPLETE_QURAN ? 0.2 : 0.7), 
      }
    });

    const text = response.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const cleanJson = jsonMatch ? jsonMatch[0] : text;
    
    const parsed = JSON.parse(cleanJson);
    
    if (parsed.questions && Array.isArray(parsed.questions)) {
      return parsed.questions.map((q: any, index: number) => {
        let finalImageUrl = q.imageUrl;
        if (categoryInput === Category.FLAGS && q.countryCode) {
          finalImageUrl = `https://flagcdn.com/w640/${q.countryCode.toLowerCase()}.png`;
        }

        return {
          id: `${Date.now()}-${index}`,
          text: q.text,
          options: q.options,
          correctAnswer: q.correctAnswer,
          imageUrl: finalImageUrl,
          countryCode: q.countryCode,
          explanation: q.explanation
        };
      });
    }
    return getMockQuestions(Array.isArray(categoryInput) ? categoryInput[0] : categoryInput, language);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return getMockQuestions(Array.isArray(categoryInput) ? categoryInput[0] : categoryInput, language);
  }
};

const getMockQuestions = (category: Category, language: Language): Question[] => {
  const isAr = language === 'ar';
  return [
    {
      id: 'mock-1',
      text: isAr ? 'سؤال تجريبي: ما هي عاصمة السعودية؟' : 'Test Question: What is the capital of Saudi Arabia?',
      options: isAr ? ['الرياض', 'جدة', 'مكة', 'الدمام'] : ['Riyadh', 'Jeddah', 'Mecca', 'Dammam'],
      correctAnswer: isAr ? 'الرياض' : 'Riyadh',
      imageUrl: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?w=800&q=80',
      explanation: isAr ? 'الرياض هي العاصمة.' : 'Riyadh is the capital.'
    },
    {
      id: 'mock-2',
      text: isAr ? 'سؤال تجريبي: كم عدد قارات العالم؟' : 'Test Question: How many continents are there?',
      options: ['5', '6', '7', '8'],
      correctAnswer: '7',
      imageUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&q=80',
      explanation: isAr ? 'هناك 7 قارات.' : 'There are 7 continents.'
    }
  ];
};
