const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { GoogleGenAI } = require('@google/genai');

// ─── Initialize Gemini ──────────────────────────────
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.warn('⚠️  WARNING: GEMINI_API_KEY is not configured. AI endpoints will return mock data.');
}
const ai = apiKey && apiKey !== 'your_gemini_api_key_here' 
  ? new GoogleGenAI({ apiKey }) 
  : null;
const model = 'gemini-2.0-flash'; // Free-tier friendly, fast, stable

router.use(authMiddleware);

// ─── Helper: Safe AI call with JSON parsing ─────────
async function callAI(prompt, fallbackData) {
  if (!ai) {
    console.log('[AI] No API key configured, returning mock data');
    return fallbackData;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    let data;
    try {
      data = JSON.parse(response.text);
    } catch (parseErr) {
      console.error('[AI] Failed to parse AI response as JSON:', response.text?.substring(0, 200));
      return fallbackData;
    }
    return data;
  } catch (err) {
    console.error('[AI] Gemini API error:', err.message);
    throw err;
  }
}

// ─── 1. Nutritional Deficiency Detection ────────────
router.post('/deficiency-check', async (req, res) => {
  const { foodLogs, age, weight } = req.body;

  // Input validation
  if (!foodLogs || !Array.isArray(foodLogs) || foodLogs.length === 0) {
    return res.status(400).json({ error: 'Missing required field: foodLogs (must be a non-empty array)' });
  }
  if (!age || typeof age !== 'number' || age <= 0 || age > 18) {
    return res.status(400).json({ error: 'Missing or invalid field: age (must be a number between 1-18)' });
  }
  if (!weight || typeof weight !== 'number' || weight <= 0 || weight > 150) {
    return res.status(400).json({ error: 'Missing or invalid field: weight (must be a positive number in kg)' });
  }

  const prompt = `
    You are a pediatric nutrition expert. Analyze the following food logs for a child.
    Child Age: ${age} years, Weight: ${weight} kg.
    Food Logs: ${JSON.stringify(foodLogs)}
    
    Identify any potential nutritional deficiencies (iron, protein, calcium, vitamins A/B/C/D, fiber, zinc).
    Return ONLY valid JSON with NO extra text, using this exact structure:
    {
      "alerts": ["string describing each deficiency found"],
      "riskLevel": "Low" or "Medium" or "High",
      "suggestions": ["actionable dietary suggestions to fix deficiencies"]
    }
  `;

  const fallback = { alerts: [], riskLevel: 'Low', suggestions: ['Ensure a balanced diet with fruits, vegetables, and protein.'] };

  try {
    const data = await callAI(prompt, fallback);
    res.json(data);
  } catch (err) {
    console.error('[deficiency-check] AI ERROR:', err.message);
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

// ─── 2. Meal Plan Generator ─────────────────────────
router.post('/meal-plan', async (req, res) => {
  const { childProfile, preferences, allergies } = req.body;

  // Input validation
  if (!childProfile || typeof childProfile !== 'object') {
    return res.status(400).json({ error: 'Missing required field: childProfile (must be an object)' });
  }
  if (!childProfile.age || !childProfile.weight) {
    return res.status(400).json({ error: 'childProfile must include age and weight' });
  }

  // Sanitize arrays - default to empty if not provided
  const safePreferences = Array.isArray(preferences) ? preferences : [];
  const safeAllergies = Array.isArray(allergies) ? allergies : [];

  const prompt = `
    You are a pediatric nutritionist. Generate a 7-day weekly meal plan for a child.
    Profile: Age ${childProfile.age} years, Weight ${childProfile.weight} kg, Gender: ${childProfile.gender || 'Unknown'}.
    Preferences: ${safePreferences.length > 0 ? safePreferences.join(', ') : 'None'}.
    Allergies: ${safeAllergies.length > 0 ? safeAllergies.join(', ') : 'None'}.
    
    Return ONLY valid JSON with NO extra text, using this exact structure:
    {
      "meals": [
        { "day": "Monday", "breakfast": "food description", "lunch": "food description", "dinner": "food description", "snack": "food description", "nutritionTags": ["Protein", "Iron", "Vitamin C"] }
      ]
    }
    Include all 7 days (Monday through Sunday).
  `;

  const fallback = {
    meals: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(day => ({
      day, breakfast: 'Oatmeal with fruits', lunch: 'Rice with dal and vegetables',
      dinner: 'Chapati with paneer curry', snack: 'Mixed nuts and banana',
      nutritionTags: ['Protein', 'Iron', 'Fiber']
    }))
  };

  try {
    const data = await callAI(prompt, fallback);
    res.json(data);
  } catch (err) {
    console.error('[meal-plan] AI ERROR:', err.message);
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

// ─── 3. Smart Notifications / Reminders ─────────────
router.post('/reminders', async (req, res) => {
  const { upcomingAppointments, recentMeals } = req.body;

  if (!upcomingAppointments && !recentMeals) {
    return res.status(400).json({ error: 'At least one of upcomingAppointments or recentMeals is required' });
  }

  const prompt = `
    You are a smart health assistant for a pediatric nutrition app.
    Based on upcoming appointments: ${JSON.stringify(upcomingAppointments || [])}.
    And recent meals: ${JSON.stringify(recentMeals || [])}.
    
    Determine smart reminders to send (e.g. adjust reminder timing, detect missed meals, send adaptive alerts).
    Return ONLY valid JSON with NO extra text:
    { "reminders": ["reminder string 1", "reminder string 2"] }
  `;

  const fallback = { reminders: ['Remember to log today\'s meals!', 'Upcoming appointment tomorrow — prepare any questions.'] };

  try {
    const data = await callAI(prompt, fallback);
    res.json(data);
  } catch (err) {
    console.error('[reminders] AI ERROR:', err.message);
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

// ─── 4. Growth Analysis ─────────────────────────────
router.post('/growth-analysis', async (req, res) => {
  const { history } = req.body;

  if (!history || !Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: 'Missing required field: history (must be a non-empty array of {date, height, weight})' });
  }

  const prompt = `
    You are an expert pediatric growth analyst.
    Analyze the following height and weight history of a child:
    History: ${JSON.stringify(history)}
    
    Provide growth insights including trend analysis and any risk indicators.
    Return ONLY valid JSON with NO extra text:
    {
      "growthStatus": "On Track" or "Needs Attention" or "At Risk",
      "predictions": "text describing growth trajectory",
      "percentile": "estimated growth percentile range",
      "alerts": ["any concerning trends"]
    }
  `;

  const fallback = { growthStatus: 'On Track', predictions: 'Growth trajectory appears normal.', percentile: '50th-75th', alerts: [] };

  try {
    const data = await callAI(prompt, fallback);
    res.json(data);
  } catch (err) {
    console.error('[growth-analysis] AI ERROR:', err.message);
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

// ─── 5. AI Chat Assistant (NEW) ─────────────────────
router.post('/chat', async (req, res) => {
  const { message, childContext } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Missing required field: message (must be a non-empty string)' });
  }

  // Limit message length to prevent abuse
  if (message.length > 1000) {
    return res.status(400).json({ error: 'Message too long. Maximum 1000 characters.' });
  }

  const contextStr = childContext 
    ? `The caregiver has a child: Age ${childContext.age}, Weight ${childContext.weight}kg, Allergies: ${childContext.allergies || 'None'}, Diet: ${childContext.diet || 'No restrictions'}.`
    : '';

  const prompt = `
    You are a friendly, knowledgeable pediatric nutrition assistant for the HEPS app.
    ${contextStr}
    
    The caregiver asks: "${message.trim()}"
    
    Provide a helpful, concise answer (2-4 sentences). Be warm and supportive.
    Return ONLY valid JSON with NO extra text:
    { "reply": "your helpful response here" }
  `;

  const fallback = { reply: 'I\'m here to help with nutrition questions! Please make sure your AI service is configured.' };

  try {
    const data = await callAI(prompt, fallback);
    res.json(data);
  } catch (err) {
    console.error('[chat] AI ERROR:', err.message);
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

module.exports = router;
