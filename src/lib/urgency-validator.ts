import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API (will degrade gracefully if key is missing)
const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export async function validateUrgency(
  description: string, 
  category: string
): Promise<{ finalUrgency: number, reasoning: string }> {
  
  let aiUrgency = 5; // Default to max if AI fails completely, better safe than sorry
  let aiReasoning = "Local algorithm calculated urgency.";

  // We no longer bypass AI for short descriptions. Words like 'Fire' or 'Help!' are short but critical, 
  // while 'test' or 'demo' are short but fake. The AI/Keywords must evaluate everything.
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
        You are an AI dispatcher for an emergency resource allocation system. 
        A user has reported an emergency in the category "${category}".
        Their description is: "${description}"
        Evaluate objectively how urgent this actually is on a scale of 1 to 5.
        1: Zero urgency, trivial request.
        2: Low urgency, can wait days.
        3: Moderate urgency, needs attention but not life-threatening.
        4: High urgency, needs fast attention.
        5: Critical, life-threatening emergency.
        
        Output strictly in JSON format: { "urgency": number, "reasoning": "1 sentence explanation" }
      `;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text().replace(/```json/g, '').replace(/```/g, '');
      const parsed = JSON.parse(responseText);
      
      aiUrgency = parsed.urgency;
      aiReasoning = parsed.reasoning;
    } catch (error) {
      console.warn("Gemini API failed or rate limited, falling back to local heuristic.", error);
      const fallback = localFallbackValidator(description);
      aiUrgency = fallback.urgency;
      aiReasoning = fallback.reasoning;
    }
  } else {
    // Graceful fallback to local algorithm if API key missing
    const fallback = localFallbackValidator(description);
    aiUrgency = fallback.urgency;
    aiReasoning = fallback.reasoning;
  }

  // The AI is now 100% authoritative based on the text description.
  let finalUrgency = aiUrgency;
  finalUrgency = Math.max(1, Math.min(5, finalUrgency));

  return {
    finalUrgency,
    reasoning: aiReasoning
  };
}

function localFallbackValidator(description: string) {
  const desc = description.toLowerCase();
  
  const highUrgencyKeywords = [
    'die', 'death', 'blood', 'bleed', 'heart attack', 'fire', 'trapped', 
    'unconscious', 'breathing', 'collapsed', 'severe', 'fall', 'fell', 
    'crash', 'accident', 'broken', 'stroke', 'choking', 'emergency', 'help', 'critical'
  ];
  
  const lowUrgencyKeywords = [
    'test', 'hello', 'demo', 'bored', 'nothing', 'blanket', 'food', 
    'cold', 'hungry', 'play', 'games', 'chat', 'talk', 'chill', 'boredom',
    'tired', 'lonely', 'sleep'
  ];

  let matchedHigh = highUrgencyKeywords.some(kw => desc.includes(kw));
  let matchedLow = lowUrgencyKeywords.some(kw => desc.includes(kw));

  if (matchedHigh && !matchedLow) {
    return { urgency: 5, reasoning: "Objective Keyword Analysis detected high-severity terms." };
  } else if (matchedLow) {
    return { urgency: 1, reasoning: "Objective Keyword Analysis detected non-critical requests." };
  }

  // Without a user score, default to 3 (moderate) if we can't definitively match high or low keywords
  return { urgency: 3, reasoning: "Standard heuristic acceptance." };
}
