import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK with telemetry header requested by standard guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const app = express();
const PORT = 3000;

app.use(express.json());

// 1. Mock Database (In-Memory)
interface Appointment {
  id: string;
  consultationType: string;
  patientType: string;
  date: string;
  timeSlot: string;
  name: string;
  phone: string;
  email: string;
  symptoms: string;
  created_at: string;
}

interface CallbackRequest {
  id: string;
  name: string;
  phone: string;
  preferredTime: string;
  method: string; // 'phone' | 'whatsapp'
  created_at: string;
}

const appointments: Appointment[] = [];
const callbacks: CallbackRequest[] = [];

// Available time slots configuration
const TIME_SLOTS = [
  "09:15 AM", "09:45 AM", "10:15 AM", "10:45 AM",
  "11:15 AM", "11:45 AM", "12:15 PM", "12:45 PM",
  "05:15 PM", "05:45 PM", "06:15 PM", "06:45 PM",
  "07:15 PM", "07:45 PM"
];

// Clinic Constants
const CLINIC_INFO = {
  workingHours: {
    weekdays: "Monday - Saturday",
    morning: "9:00 AM - 1:00 PM",
    evening: "5:00 PM - 8:00 PM",
  },
  fees: {
    "New Patient": "₹800 ($10 USD)",
    "Follow-up Visit": "₹500 ($6 USD)",
    "Lung Health Checkup": "₹1,200 ($15 USD)",
    "Teleconsultation": "₹600 ($8 USD)",
  },
  emergencyNo: "+1-800-BREATHE (or dial local emergency 911 / 102 / 112)",
};

// 2. REST API Routes

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Get slots
app.get("/api/appointments/slots", (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: "Date parameter is required" });
  }

  // Filter booked slots for this date
  const bookedSlots = appointments
    .filter((a) => a.date === date)
    .map((a) => a.timeSlot);

  // Return slots indicating availability
  const slotsStatus = TIME_SLOTS.map((slot) => ({
    time: slot,
    available: !bookedSlots.includes(slot),
  }));

  res.json({ date, slots: slotsStatus });
});

// Book Appointment
app.post("/api/appointments/book", (req, res) => {
  const { consultationType, patientType, date, timeSlot, name, phone, email, symptoms } = req.body;

  if (!consultationType || !patientType || !date || !timeSlot || !name || !phone) {
    return res.status(400).json({ error: "Missing required fields for booking." });
  }

  // Double booking validation
  const duplicate = appointments.find(
    (a) => a.date === date && a.timeSlot === timeSlot
  );
  if (duplicate) {
    return res.status(400).json({ error: "This time slot has already been booked. Please pick another slot." });
  }

  const newAppointment: Appointment = {
    id: `APT-${Math.floor(100000 + Math.random() * 900000)}`,
    consultationType,
    patientType,
    date,
    timeSlot,
    name,
    phone,
    email: email || "patient@example.com",
    symptoms: symptoms || "General pulmonary checkup",
    created_at: new Date().toISOString(),
  };

  appointments.push(newAppointment);

  // Simulate an email/SMS confirmation triggered
  res.status(201).json({
    success: true,
    message: "Appointment successfully booked. Confirmation sent via SMS and Email.",
    appointment: newAppointment,
  });
});

// Clinic callback requests
app.post("/api/callback/request", (req, res) => {
  const { name, phone, preferredTime, method } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone number are required." });
  }

  const callback: CallbackRequest = {
    id: `CB-${Math.floor(100000 + Math.random() * 900000)}`,
    name,
    phone,
    preferredTime: preferredTime || "As soon as possible",
    method: method || "phone",
    created_at: new Date().toISOString(),
  };

  callbacks.push(callback);

  res.status(201).json({
    success: true,
    message: "Thank you. Our clinic representative will call you back within 15 minutes.",
    request: callback,
  });
});

// 3. AI Symptom Checker using Gemini API
app.post("/api/ai/symptom-checker", async (req, res) => {
  const { symptoms, duration, ageGroup, history } = req.body;

  if (!symptoms) {
    return res.status(400).json({ error: "Symptoms assessment requires symptom description." });
  }

  if (!process.env.GEMINI_API_KEY) {
    // Graceful response fallback if API key is not configured, avoiding crashing
    return res.json({
      summary: "I appreciate you sharing your symptoms. Please note that the AI analyzer is currently operating in offline validation mode. Based on standard clinical guidelines:\n- Persistent symptoms like cough or breathing trouble should be immediately seen by a qualified pulmonologist.\n- Please book an appointment with our clinic for a detailed lung study (Spirometry / PFT).",
      severity: "Moderate",
      warnings: ["Seek immediate emergency room care if you experience blue lips, confusion, extreme difficulty breathing, or severe chest pain."],
      nextSteps: ["Monitor your oxygen saturation.", "Avoid cold air and triggers.", "Schedule a physical consultation with Dr. Nuthan."],
      disclaimer: "Disclaimer: This analysis is based on temporary rules and is for informational purposes only. It is not a clinical diagnosis."
    });
  }

  try {
    const prompt = `
      You are an expert, compassionate server-side pulmonary assistant. Analyze the following respiratory and pulmonary symptoms and provide a caring, reassuring, and highly professional assessment.

      Input Details:
      - Symptoms Description: ${symptoms}
      - Duration: ${duration || "Not specified"}
      - Patient Age Group: ${ageGroup || "Adult"}
      - Medical History/Smoking: ${history || "None provided"}

      Task:
      Generate a clear, objective analysis in simple layperson terms.
      
      You must respond in JSON format conforming to this schema:
      - summary (string): Warm, compassionate explanation of what these symptoms might indicate and reassurance. Explain things simply while maintaining professional medical bounds. Use formatting list tags if required.
      - severity (string): Must be one of ["Low - General Advisory", "Moderate - Schedule Pulmonology Consultation", "High - Urgently Contact Care Provider"].
      - warnings (array of strings): Urgent emergency symptoms/red flags to watch out for (like bluish lips, extreme shortness of breath, rapid heart rate, confusion).
      - nextSteps (array of strings): Practical, actionable lifestyle, clinical, or testing recommendations (e.g. Booking a spirometry/PFT, peak flow monitoring, staying well hydrated, tracking triggers).
      - disclaimer (string): A strict medical disclaimer stating this AI analysis is for advisory/educational purposes only and cannot substitute face-to-face physician expertise.

      Respond ONLY with valid JSON. Do not write any markdown blocks wrapped in \`\`\`json or general introductory/concluding text outside the JSON structure.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("AI Symptom Checker Error: ", error);
    res.status(500).json({
      error: "Symptom check analysis encountered an unexpected error. Please consult our clinic front-desk directly.",
      details: error.message,
    });
  }
});

// 4. Copilot Chat Assistant (FAQs & Patient Guide)
app.post("/api/ai/chat-assistant", async (req, res) => {
  const { messages } = req.body; // Expects array of { role: 'user' | 'model', message: string }

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Chat requires a list of diagnostic messages." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      text: "Hello! Our team at Dr. Nuthan Respiratory Clinic is here to support you. Currently, the online chat assistant is in maintenance, but you can consult our clinic hours: Mon-Sat 9 AM-1 PM and 5 PM-8 PM, or call +1-800-BREATHE to book a direct visit right now!"
    });
  }

  try {
    // Generate chat instance with Gemini
    const systemInstruction = `
      You are "BreatheEasy Chat Copilot", the virtual health companion for Dr. Nuthan, a renowned, compassionate, and expert Pulmonologist (Lung Specialist).
      Your core values are deep empathy, clinical correctness, clarity, and absolute reassurance for patients dealing with high anxiety around breathing difficulties.
      
      About Dr. Nuthan and the Clinic:
      - Doctor Name: Dr. Nuthan, MD (Pulmonology). Studied MD Pulmonology in RIMS, Manipur.
      - Clinic working hours: Monday-Saturday (Morning: 9:00 AM - 1:00 PM, Evening: 5:00 PM - 8:00 PM). Closed on Sundays.
      - consultation fees: New Patient: ₹800 ($10 USD), Follow-up: ₹500 ($6 USD).
      - Clinic Location: Plot no.8, Road no.6, Habsiguda, Hyderabad, Telangana.
      - Immediate Callback response promise: We contact you back within 15 minutes of dynamic telephone bookings.
      
      Guidance for your tone and structure:
      - Always offer reassuring, warm, empathetic language first. Chronic cough, asthma, or COPD are scary, so reassure patients they are in safe hands.
      - Keep responses compact, readable, and beautifully formatted (use short paragraphs or bullet points).
      - Always offer to help them book an appointment on this web platform.
      - Ensure a friendly disclaimer is naturally highlighted if they ask for medication or diagnosis: explain that Dr. Nuthan must first evaluate their chest or perform a Spirometry test in person.
    `;

    // Map incoming array format appropriately
    // The @google/genai chats SDK needs contents of { role: "user"|"model", parts: [{ text: string }] }
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content || m.message }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("AI Chat Assistant Error: ", error);
    res.status(500).json({
      error: "Our chat team is handling active emergency calls. Please call us directly.",
      details: error.message,
    });
  }
});

// 5. Interactive Patient Report Explainer ("Lab Report Explainer")
app.post("/api/ai/explain-report", async (req, res) => {
  const { reportText, reportType } = req.body;

  if (!reportText) {
    return res.status(400).json({ error: "Please input the laboratory report findings or text description." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      interpretation: "Temporary Local Parser Mode: Pulmonology lab reports typically include Spirometry FEV1/FVC ratios, chest x-ray shadows, or polysomnography sleep metrics. Normal values are usually above 80%. Please submit this text directly to Dr. Nuthan during your clinic appointment to review high-fidelity findings.",
      metricsExplained: [
        { name: "Spirometry (FEV1/FVC)", explanation: "Measures lung airflow and breathing speed." },
        { name: "Oxygen Saturation (SpO2)", explanation: "Normal resting rates are between 95% and 100%." }
      ],
      suggestedQuestions: ["Should I take a bronchodilator prior to my next test?", "Does this chest shadow suggest allergic inflammation?"],
      disclaimer: "Disclaimer: This is a temporary advisory parsing."
    });
  }

  try {
    const prompt = `
      You are a specialized Medical Report Companion designed to demystify complex pulmonology lab or scan report diagnostics.
      A patient is looking at their "${reportType || "General Pulmonary Test"}" results and feels highly anxious. 
      Review their text below and explain the key findings in warm, encouraging, layperson-friendly language, explaining medical jargon patiently.

      Report Text:
      "${reportText}"

      Please return a highly structured JSON response with the following fields:
      - interpretation (string): Caring, highly empathetic and simple executive summary of what the report results mean. Avoid scary diagnoses and instead describe what is being observed (e.g. chest clear, airways slightly narrowed as in mild reactive asthma, normal sleep stages).
      - metricsExplained (array of objects): Break down the complex terms if found (e.g., FEV1, FVC, AHI, Cardiomegaly, Atelectasis, Bronchiectasis) with properties:
        - name (string): The medical term.
        - explanation (string): Simple layperson explanation of what it measures.
      - suggestedQuestions (array of strings): 2-4 smart, helpful questions they can ask Dr. Nuthan when they meet in person.
      - disclaimer (string): Standard medical disclaimer note.

      Only return valid JSON. Do not write markdown wrappers of any kind.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("AI Report Explainer Error: ", error);
    res.status(500).json({
      error: "An error occurred while deciphering the clinical text.",
      details: error.message,
    });
  }
});

// Serve frontend with Vite peer middleware or static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BreatheEasy Clinic Server] Listening on http://localhost:${PORT}`);
  });
}

startServer();
