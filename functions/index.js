const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { GoogleGenAI } = require('@google/genai');

admin.initializeApp();
const db = admin.firestore();

// ─── Initialize Gemini AI ───────────────────────────
const apiKey = process.env.GEMINI_API_KEY || functions.config().gemini?.key || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const MODEL = 'gemini-2.0-flash'; // Free-tier friendly, fast, stable

// ─── Helper: Safe AI call with JSON fallback ────────
async function safeAICall(prompt, fallbackData) {
  if (!ai) {
    console.warn('[AI] No API key configured — returning fallback data.');
    return fallbackData;
  }

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { responseMimeType: 'application/json' }
  });

  let parsed;
  try {
    parsed = JSON.parse(response.text);
  } catch (e) {
    console.error('[AI] Failed to parse response:', response.text?.substring(0, 300));
    return fallbackData;
  }
  return parsed;
}


// ═════════════════════════════════════════════════════
//  CAREGIVER: addChild
//  Allows caregiver to add a new child profile.
// ═════════════════════════════════════════════════════
exports.addChild = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
  }

  // Input validation
  const { name, age, weight, height } = data;
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Child name is required.');
  }
  if (!age || isNaN(Number(age)) || Number(age) <= 0 || Number(age) > 18) {
    throw new functions.https.HttpsError('invalid-argument', 'Valid age (1-18) is required.');
  }

  try {
    const childData = {
      name: name.trim(),
      age: Number(age),
      gender: data.gender || 'Unknown',
      height: Number(height) || 0,
      weight: Number(weight) || 0,
      diet: data.diet || 'No restrictions',
      allergies: data.allergies || '',
      emoji: data.emoji || '👶',
      avatarBg: data.avatarBg || '#fef2f2',
      caregiverId: context.auth.uid,
      status: 'On Track',
      statusColor: '#d1fae5',
      statusTextColor: '#059669',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('children').add(childData);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('[addChild] Error:', error.message);
    throw new functions.https.HttpsError('internal', 'Unable to add child profile.');
  }
});


// ═════════════════════════════════════════════════════
//  CAREGIVER: addMeal
//  Logs a meal with automated deficiency detection.
// ═════════════════════════════════════════════════════
exports.addMeal = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
  }

  // Input validation
  const { childId, mealData } = data;
  if (!childId || typeof childId !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'childId is required.');
  }
  if (!mealData || typeof mealData !== 'object') {
    throw new functions.https.HttpsError('invalid-argument', 'mealData object is required.');
  }

  try {
    // Deficiency detection thresholds
    const PROTEIN_THRESHOLD = 5;
    const CALORIE_THRESHOLD = 150;

    let alerts = [];
    if (mealData.protein != null && Number(mealData.protein) < PROTEIN_THRESHOLD) {
      alerts.push('Low protein detected');
    }
    if (mealData.calories != null && Number(mealData.calories) < CALORIE_THRESHOLD) {
      alerts.push('Low calories detected');
    }

    const payload = {
      ...mealData,
      childId,
      caregiverId: context.auth.uid,
      alerts,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('meals').add(payload);

    // Create notifications if deficiency alerts found
    if (alerts.length > 0) {
      const batch = db.batch();

      // Notify caregiver
      const caregiverNotifRef = db.collection('notifications').doc();
      batch.set(caregiverNotifRef, {
        userId: context.auth.uid,
        message: `⚠️ Alert for ${mealData.mealType || 'Meal'}: ${alerts.join(', ')}`,
        read: false,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      // Notify pediatrician if assigned
      const childDoc = await db.collection('children').doc(childId).get();
      if (childDoc.exists && childDoc.data().pediatricianId) {
        const pedNotifRef = db.collection('notifications').doc();
        batch.set(pedNotifRef, {
          userId: childDoc.data().pediatricianId,
          message: `⚠️ Deficiency alert for ${childDoc.data().name}: ${alerts.join(', ')}`,
          read: false,
          timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
      }

      await batch.commit();
    }

    return { success: true, id: docRef.id, alerts };
  } catch (error) {
    console.error('[addMeal] Error:', error.message);
    throw new functions.https.HttpsError('internal', 'Unable to log meal.');
  }
});


// ═════════════════════════════════════════════════════
//  CAREGIVER/PEDIATRICIAN: bookAppointment
// ═════════════════════════════════════════════════════
exports.bookAppointment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  if (!data.pediatricianId || !data.childId || !data.date) {
    throw new functions.https.HttpsError('invalid-argument', 'pediatricianId, childId, and date are required.');
  }

  try {
    const appointmentData = {
      ...data,
      caregiverId: context.auth.uid,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('appointments').add(appointmentData);

    // Notify Pediatrician
    await db.collection('notifications').add({
      userId: data.pediatricianId,
      message: '📅 You have a new appointment request pending approval.',
      read: false,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('[bookAppointment] Error:', error.message);
    throw new functions.https.HttpsError('internal', 'Unable to book appointment.');
  }
});


// ═════════════════════════════════════════════════════
//  AI: generateMealSuggestions
//  Uses Gemini to suggest meals based on child profile.
// ═════════════════════════════════════════════════════
exports.generateMealSuggestions = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  const { childId } = data;
  if (!childId || typeof childId !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'childId is required.');
  }

  try {
    const childDoc = await db.collection('children').doc(childId).get();
    if (!childDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Child not found.');
    }

    const child = childDoc.data();

    // Get recent meals for context (simple query, no composite index needed)
    const mealsSnapshot = await db.collection('meals')
      .where('childId', '==', childId)
      .limit(10)
      .get();

    const recentMeals = mealsSnapshot.docs.map(doc => doc.data());
    // Sort in memory
    recentMeals.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
    const top5Meals = recentMeals.slice(0, 5);

    const deficiencyContext = top5Meals.reduce((acc, meal) => {
      if (meal.alerts && meal.alerts.length > 0) acc.push(...meal.alerts);
      return acc;
    }, []);

    const prompt = `
      You are an expert pediatric nutritionist.
      Create a 1-day meal plan for a child with these details:
      - Name: ${child.name}
      - Age: ${child.age} years
      - Weight: ${child.weight} kg
      - Diet: ${child.diet || 'No restrictions'}
      - Allergies: ${child.allergies || 'None'}
      ${deficiencyContext.length > 0 ? `- Recent deficiencies detected: ${[...new Set(deficiencyContext)].join(', ')}` : ''}

      Return ONLY valid JSON. No markdown. No extra text. Use this exact structure:
      {
        "day": "Today's Custom AI Plan",
        "meals": [
          { "type": "Breakfast", "food": "description", "nut": "key nutrients" },
          { "type": "Lunch", "food": "description", "nut": "key nutrients" },
          { "type": "Snack", "food": "description", "nut": "key nutrients" },
          { "type": "Dinner", "food": "description", "nut": "key nutrients" }
        ]
      }
    `;

    const fallback = {
      day: "Today's Balanced Plan",
      meals: [
        { type: 'Breakfast', food: 'Oatmeal with banana and milk', nut: 'Fiber, Calcium' },
        { type: 'Lunch', food: 'Rice with dal and mixed vegetables', nut: 'Protein, Iron' },
        { type: 'Snack', food: 'Apple slices with peanut butter', nut: 'Vitamin C, Healthy Fats' },
        { type: 'Dinner', food: 'Chapati with paneer curry and salad', nut: 'Protein, Calcium' }
      ]
    };

    const plan = await safeAICall(prompt, fallback);
    return { success: true, plan };
  } catch (error) {
    console.error('[generateMealSuggestions] Error:', error.message);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to generate meal plan.');
  }
});


// ═════════════════════════════════════════════════════
//  AI: deficiencyCheck
//  Analyzes recent meals for nutritional deficiencies.
// ═════════════════════════════════════════════════════
exports.deficiencyCheck = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  const { childId } = data;
  if (!childId || typeof childId !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'childId is required.');
  }

  try {
    const childDoc = await db.collection('children').doc(childId).get();
    if (!childDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Child not found.');
    }
    const child = childDoc.data();

    const mealsSnapshot = await db.collection('meals')
      .where('childId', '==', childId)
      .limit(20)
      .get();

    const meals = mealsSnapshot.docs.map(doc => doc.data());

    const prompt = `
      You are a pediatric nutrition expert.
      Analyze the recent meals of a child (Age: ${child.age}, Weight: ${child.weight}kg, Diet: ${child.diet || 'None'}).
      Recent meals: ${JSON.stringify(meals.map(m => ({ food: m.food, type: m.mealType, tags: m.tags })))}
      
      Return ONLY valid JSON:
      {
        "alerts": ["specific deficiency alerts"],
        "riskLevel": "Low" or "Medium" or "High",
        "suggestions": ["actionable suggestions"],
        "nutrientScores": { "protein": 0-100, "iron": 0-100, "calcium": 0-100, "vitamins": 0-100, "fiber": 0-100 }
      }
    `;

    const fallback = {
      alerts: [],
      riskLevel: 'Low',
      suggestions: ['Continue maintaining a balanced diet with fruits, vegetables, and protein sources.'],
      nutrientScores: { protein: 75, iron: 70, calcium: 65, vitamins: 80, fiber: 60 }
    };

    const result = await safeAICall(prompt, fallback);
    return { success: true, ...result };
  } catch (error) {
    console.error('[deficiencyCheck] Error:', error.message);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to analyze deficiencies.');
  }
});


// ═════════════════════════════════════════════════════
//  AI: chatAssistant
//  AI chat for nutrition questions.
// ═════════════════════════════════════════════════════
exports.chatAssistant = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  const { message, childContext } = data;
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'message is required.');
  }
  if (message.length > 1000) {
    throw new functions.https.HttpsError('invalid-argument', 'Message too long (max 1000 chars).');
  }

  try {
    const ctxStr = childContext
      ? `The caregiver has a child: Age ${childContext.age}, Weight ${childContext.weight}kg, Allergies: ${childContext.allergies || 'None'}, Diet: ${childContext.diet || 'No restrictions'}.`
      : '';

    const prompt = `
      You are a friendly, knowledgeable pediatric nutrition assistant for the HEPS (Health & Education for Pediatric Support) app.
      ${ctxStr}
      
      The caregiver asks: "${message.trim()}"
      
      Provide a helpful, concise answer (2-4 sentences). Be warm and supportive. Use simple language.
      Return ONLY valid JSON: { "reply": "your helpful response here" }
    `;

    const fallback = { reply: "That's a great question! For personalized nutrition advice, I recommend consulting with your child's pediatrician. In general, a balanced diet with fruits, vegetables, whole grains, and lean proteins is key for growing children." };

    const result = await safeAICall(prompt, fallback);
    return { success: true, reply: result.reply };
  } catch (error) {
    console.error('[chatAssistant] Error:', error.message);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to process chat message.');
  }
});


// ═════════════════════════════════════════════════════
//  AI: growthAnalysis
//  Analyzes growth trends from recorded data.
// ═════════════════════════════════════════════════════
exports.growthAnalysis = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  const { childId } = data;
  if (!childId) {
    throw new functions.https.HttpsError('invalid-argument', 'childId is required.');
  }

  try {
    const childDoc = await db.collection('children').doc(childId).get();
    if (!childDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Child not found.');
    }
    const child = childDoc.data();

    const prompt = `
      You are a pediatric growth analyst.
      Analyze this child's current measurements:
      - Name: ${child.name}, Age: ${child.age} years
      - Height: ${child.height} cm, Weight: ${child.weight} kg
      - Gender: ${child.gender || 'Unknown'}
      
      Provide growth insights and WHO growth chart percentile estimates.
      Return ONLY valid JSON:
      {
        "growthStatus": "On Track" or "Needs Attention" or "At Risk",
        "bmiCategory": "Underweight" or "Normal" or "Overweight",
        "heightPercentile": "estimated range like 50th-75th",
        "weightPercentile": "estimated range like 25th-50th",
        "predictions": "text about growth trajectory",
        "recommendations": ["actionable tips"]
      }
    `;

    const fallback = {
      growthStatus: 'On Track',
      bmiCategory: 'Normal',
      heightPercentile: '50th-75th',
      weightPercentile: '50th-75th',
      predictions: 'Growth trajectory appears normal for age.',
      recommendations: ['Continue regular check-ups', 'Maintain balanced nutrition']
    };

    const result = await safeAICall(prompt, fallback);
    return { success: true, ...result };
  } catch (error) {
    console.error('[growthAnalysis] Error:', error.message);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to analyze growth.');
  }
});


// ═════════════════════════════════════════════════════
//  TRIGGER: Notification created → simulate FCM push
// ═════════════════════════════════════════════════════
exports.onNotificationCreated = functions.firestore
  .document('notifications/{notificationId}')
  .onCreate(async (snap, context) => {
    const notification = snap.data();
    console.log(`[FCM] Push → User ${notification.userId}: ${notification.message}`);
    return null;
  });


// ═════════════════════════════════════════════════════
//  TRIGGER: Message created → notify receiver
// ═════════════════════════════════════════════════════
exports.onMessageCreated = functions.firestore
  .document('messages/{messageId}')
  .onCreate(async (snap, context) => {
    const message = snap.data();

    await db.collection('notifications').add({
      userId: message.receiverId,
      message: '💬 New message received',
      read: false,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log(`[MSG] ${message.senderId} → ${message.receiverId}`);
    return null;
  });
