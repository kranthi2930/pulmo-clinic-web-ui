export type Language = "en" | "te" | "hi";

export interface AppointmentSlot {
  time: string;
  available: boolean;
}

export interface Appointment {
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

export interface CallbackRequest {
  id: string;
  name: string;
  phone: string;
  preferredTime: string;
  method: string;
  created_at: string;
}

export interface SymptomAnalysis {
  summary: string;
  severity: string;
  warnings: string[];
  nextSteps: string[];
  disclaimer: string;
}

export interface ReportExplanation {
  interpretation: string;
  metricsExplained: { name: string; explanation: string }[];
  suggestedQuestions: string[];
  disclaimer: string;
}

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    heroTitle: "Breathe Better. Live Better.",
    heroSub: "Expert Pulmonary Care with Compassion, Experience, and Personalized Treatment.",
    emergencyBtn: "Need Immediate Consultation?",
    bookBtn: "Book Appointment",
    callBtn: "Call Clinic",
    statsPatients: "12,000+ Patients Treated",
    statsExp: "15+ Years Experience",
    statsCert: "Board Certified",
    concernedTitle: "We Understand Your Concerns",
    concernedSub: "You're in safe hands. We understand your concerns and are here to help.",
    aboutDr: "About the Doctor",
    servicesTitle: "Specialist Pulmonology Services",
    testimonialsTitle: "Stories of Healed Breathing",
    educationTitle: "Active Breathing Health Hub",
    emergencyTitle: "Experiencing Severe Breathing Difficulty?",
    contactTitle: "Location & Patient Access",
    bookingTitle: "Online Appointment Booking",
    callbackTitle: "Prefer Talking to Someone?",
    callbackSub: "Fill out this form and we'll call you right back.",
    quickActionTitle: "Emergency First Actions",
    disclaimerTitle: "Important Clinical Notice",
    symptomCheckerTitle: "AI Lung Symptom Checker",
    reportExplainerTitle: "Lab Report & Spirometry Explainer",
    portalTitle: "Secure Patient Care Portal",
    chatTitle: "BreatheEasy Assistant",
  },
  te: {
    heroTitle: "హాయిగా ఊపిరి తీసుకోండి. ఆనందంగా జీవించండి.",
    heroSub: "కరుణ, అనుభవం మరియు వ్యక్తిగతీకరించిన చికిత్సతో నిపుణులైన ఊపిరితిత్తుల సంరక్షణ.",
    emergencyBtn: "తక్షణ సంప్రదింపులు అవసరమా?",
    bookBtn: "అపాయింట్‌మెంట్ బుక్ చేయండి",
    callBtn: "క్లినిక్‌కి కాల్ చేయండి",
    statsPatients: "12,000+ మంది రోగులకు చికిత్స",
    statsExp: "15+ సంవత్సరాల అనుభవం",
    statsCert: "బోర్డు సర్టిఫైడ్",
    concernedTitle: "మీ ఆందోళనలను మేము అర్థం చేసుకున్నాము",
    concernedSub: "మీరు సురక్షితమైన చేతుల్లో ఉన్నారు. మేము ఇక్కడ సహాయం చేయడానికి ఉన్నాము.",
    aboutDr: "వైద్యుల గురించి",
    servicesTitle: "ప్రత్యేక పల్మనాలజీ సేవలు",
    testimonialsTitle: "రోగుల విజయగాధలు",
    educationTitle: "శ్వాసకోశ ఆరోగ్య సమాచార కేంద్రం",
    emergencyTitle: "తీవ్రమైన శ్వాస తీసుకోవడంలో ఇబ్బందిగా ఉందా?",
    contactTitle: "క్లినిక్ చిరునామా & ప్రయాణ మార్గం",
    bookingTitle: "ఆన్‌లైన్ అపాయింట్‌మెంట్ బుకింగ్",
    callbackTitle: "క్లినిక్ సిబ్బందితో మాట్లాడండి",
    callbackSub: "ఈ ఫారమ్ నింపండి, మేము 15 నిమిషాల్లో మీకు కాల్ చేస్తాము.",
    quickActionTitle: "అత్యవసర ప్రథమ చికిత్స చర్యలు",
    disclaimerTitle: "ముఖ్యమైన వైద్య గమనిక",
    symptomCheckerTitle: "AI శ్వాసకోశ లక్షణాల విశ్లేషణ",
    reportExplainerTitle: "ల్యాబ్ రిపోర్ట్ & స్పిరోమెట్రీ వివరణ",
    portalTitle: "రోగుల కేర్ పోర్టల్",
    chatTitle: "బ్రీత్ ఈజీ చాట్ అసిస్టెంట్",
  },
  hi: {
    heroTitle: "बेहतर सांस लें। बेहतर जिएं।",
    heroSub: "सहानुभूति, अनुभव और व्यक्तिगत उपचार के साथ विशेषज्ञ फुफ्फुसीय देखभाल।",
    emergencyBtn: "तुरंत परामर्श की आवश्यकता है?",
    bookBtn: "अपॉइंटमेंट बुक करें",
    callBtn: "क्लीनिक को कॉल करें",
    statsPatients: "12,000+ मरीजों का सफल इलाज",
    statsExp: "15+ वर्षों का अनुभव",
    statsCert: "बोर्ड प्रमाणित विशेषज्ञ",
    concernedTitle: "हम आपकी चिंताओं को समझते हैं",
    concernedSub: "आप सुरक्षित हाथों में हैं। हम आपकी सहायता के लिए सदैव उपलब्ध हैं।",
    aboutDr: "चिकित्सक के बारे में",
    servicesTitle: "विशेषज्ञ पल्मोनोलॉजी सेवाएं",
    testimonialsTitle: "सफल रिकवरी की सच्ची कहानियां",
    educationTitle: "श्वसन स्वास्थ्य शिक्षा केंद्र",
    emergencyTitle: "क्या सांस लेने में गंभीर कठिनाई हो रही है?",
    contactTitle: "स्थान और सुगम मार्ग",
    bookingTitle: "ऑनलाइन अपॉइंटमेंट बुकिंग",
    callbackTitle: "क्या आप फोन पर बात करना पसंद करेंगे?",
    callbackSub: "यह फॉर्म भरें और हम 15 मिनट में आपको वापस कॉल करेंगे।",
    quickActionTitle: "आपातकालीन त्वरित कदम",
    disclaimerTitle: "महत्वपूर्ण चिकित्सीय सूचना",
    symptomCheckerTitle: "AI फेफड़े और सांस लक्षण जांच",
    reportExplainerTitle: "लैब रिपोर्ट और स्पायरोमेट्री विश्लेषक",
    portalTitle: "सुरक्षित रोगी पोर्टल",
    chatTitle: "ब्रीथईज़ी सहायता सहायक",
  },
};
