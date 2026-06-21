import React, { useState, useEffect, useRef } from "react";
import {
  Language,
  TRANSLATIONS,
  AppointmentSlot,
  SymptomAnalysis,
  ReportExplanation
} from "./types";
import {
  USER_CONCERNS,
  CLINIC_SERVICES,
  PATIENT_TESTIMONIALS,
  EDUCATION_ARTICLES,
  CLINIC_FAQS
} from "./data";
import LungHealthQuiz from "./components/LungHealthQuiz";
import SandboxWorkspace from "./components/SandboxWorkspace";
import { generateHealthSummaryHtml } from "./utils/reportGenerator";
import {
  Wind, Activity, Heart, ShieldAlert, Phone, Calendar, Clock, MapPin,
  Volume2, Eye, Accessibility, Languages, Search, HelpCircle,
  CheckCircle, ChevronRight, MessageSquare, AlertCircle, Sparkles, FileText, Check, ArrowRight, RefreshCw, X, User, GraduationCap, Award
} from "lucide-react";

export default function App() {
  // --- STATE MANAGEMENT ---
  const [lang, setLang] = useState<Language>("en");
  const [highContrast, setHighContrast] = useState(false);
  const [largeFont, setLargeFont] = useState(false);
  const [activeTab, setActiveTab] = useState<"advisor" | "booking" | "report" | "faq" | "portal">("booking");

  // Dynamic Greeting Voice Assistant helper
  const [spokenHelper, setSpokenHelper] = useState("");

  // Booking Form State
  const [bookingStep, setBookingStep] = useState(1);
  const [consultationType, setConsultationType] = useState("General Lung Consult");
  const [patientType, setPatientType] = useState("New Patient");
  const todayStr = new Date().toISOString().split("T")[0];
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [availableSlots, setAvailableSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientSymptoms, setPatientSymptoms] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [bookingError, setBookingError] = useState("");

  // Callback State
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbTime, setCbTime] = useState("As soon as possible");
  const [cbSuccess, setCbSuccess] = useState(false);
  const [cbLoading, setCbLoading] = useState(false);

  // AI Symptom Checker State
  const [aiSymptoms, setAiSymptoms] = useState("");
  const [aiHistory, setAiHistory] = useState("");
  const [aiDuration, setAiDuration] = useState("A few days");
  const [aiAge, setAiAge] = useState("Adult (18-65)");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<SymptomAnalysis | null>(null);

  // Report Explainer State
  const [reportText, setReportText] = useState("");
  const [reportType, setReportType] = useState("Spirometry (PFT) Report");
  const [explainerLoading, setExplainerLoading] = useState(false);
  const [explainerResult, setExplainerResult] = useState<ReportExplanation | null>(null);

  // Portal State
  const [portalEmail, setPortalEmail] = useState("");
  const [portalLookupResult, setPortalLookupResult] = useState<any[]>([]);
  const [portalSearched, setPortalSearched] = useState(false);

  // Article Search State
  const [articleSearch, setArticleSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Floating Chat Assistant State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; message: string }>>([
    { role: "assistant", message: "Hello, I am BreatheEasy, Dr. Nuthan's Virtual Assistant. Let me support your breathing care queries!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Upgraded Breathing Pacer & Exercise States
  const [breathingPhase, setBreathingPhase] = useState<"Breathe In" | "Hold" | "Breathe Out" | "Hold Out">("Breathe In");
  const [breathingProgress, setBreathingProgress] = useState(0);
  const [breathingRoutine, setBreathingRoutine] = useState<"relax" | "box" | "equal">("relax"); // relax = 4-7-8, box = Box, equal = Equal
  const [isBreathingActive, setIsBreathingActive] = useState(true);
  const [breathingCycles, setBreathingCycles] = useState(0);

  // Habsiguda, Hyderabad Environmental Risk States
  const [habsigudaPreset, setHabsigudaPreset] = useState<"clear" | "dust" | "monsoon" | "pollen">("clear");
  const [habsigudaAqi, setHabsigudaAqi] = useState(32);
  const [habsigudaHumidity, setHabsigudaHumidity] = useState(45);
  const [habsigudaPollen, setHabsigudaPollen] = useState("Low");
  const [habsigudaPm25, setHabsigudaPm25] = useState(12);

  // Anatomical Respiratory Hotspot Selector
  const [selectedHotspot, setSelectedHotspot] = useState<"trachea" | "bronchi" | "alveoli" | "diaphragm">("bronchi");

  // Patient Lounge Sandbox Demo Profile Toggle
  const [portalSandboxUser, setPortalSandboxUser] = useState<boolean>(false);

  // Dictionary lookup shortcut helper
  const t = (key: string) => {
    return TRANSLATIONS[lang][key] || TRANSLATIONS["en"][key] || key;
  };

  // --- AUDIO TEXT NARRATOR ---
  const speakHelp = (text: string) => {
    setSpokenHelper(text);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.lang = lang === "hi" ? "hi-IN" : lang === "te" ? "te-IN" : "en-US";
      window.speechSynthesis.speak(sentence);
    }
  };

  // --- BREATHING PACER ENGINE (REACTIVE & MULTI-ROUTINE) ---
  useEffect(() => {
    if (!isBreathingActive) return;

    let phases: Array<{ name: "Breathe In" | "Hold" | "Breathe Out" | "Hold Out"; duration: number }> = [];
    if (breathingRoutine === "relax") {
      phases = [
        { name: "Breathe In", duration: 4 },
        { name: "Hold", duration: 7 },
        { name: "Breathe Out", duration: 8 }
      ];
    } else if (breathingRoutine === "box") {
      phases = [
        { name: "Breathe In", duration: 4 },
        { name: "Hold", duration: 4 },
        { name: "Breathe Out", duration: 4 },
        { name: "Hold Out", duration: 4 }
      ];
    } else {
      phases = [
        { name: "Breathe In", duration: 5 },
        { name: "Breathe Out", duration: 5 }
      ];
    }

    let currentIdx = 0;
    let secondsLeft = phases[currentIdx].duration;

    // Set initial values
    setBreathingPhase(phases[currentIdx].name);
    setBreathingProgress(0);

    const timer = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft < 0) secondsLeft = 0;

      const currentPhaseDuration = phases[currentIdx].duration;
      const progress = ((currentPhaseDuration - secondsLeft) / currentPhaseDuration) * 100;
      setBreathingProgress(progress);

      if (secondsLeft <= 0) {
        const nextIdx = (currentIdx + 1) % phases.length;
        const nextPhase = phases[nextIdx].name;

        // Micro vocal assist checks
        if ("speechSynthesis" in window && window.speechSynthesis.speaking === false) {
          const u = new SpeechSynthesisUtterance(nextPhase);
          u.volume = 0.35;
          u.rate = 1.1;
          window.speechSynthesis.speak(u);
        }

        currentIdx = nextIdx;
        secondsLeft = phases[currentIdx].duration;
        setBreathingPhase(phases[currentIdx].name);
        setBreathingProgress(0);

        if (currentIdx === 0) {
          setBreathingCycles(c => c + 1);
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [breathingRoutine, isBreathingActive]);

  // --- SLOT RETRIEVAL ---
  const fetchSlots = async (selectedDate: string) => {
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/appointments/slots?date=${selectedDate}`);
      const data = await res.json();
      if (data && data.slots) {
        setAvailableSlots(data.slots);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    fetchSlots(bookingDate);
  }, [bookingDate]);

  // --- BOOKING SUBMISSION ---
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");
    if (!selectedSlot) {
      setBookingError("Please select an available clock time slot.");
      return;
    }
    try {
      const resp = await fetch("/api/appointments/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultationType,
          patientType,
          date: bookingDate,
          timeSlot: selectedSlot,
          name: patientName,
          phone: patientPhone,
          email: patientEmail,
          symptoms: patientSymptoms
        })
      });
      const data = await resp.json();
      if (resp.ok) {
        setBookingSuccess(data.appointment);
        speakHelp(`Thank you ${patientName}, your appointment has been reserved for ${selectedSlot} on ${bookingDate}. Confirmation instructions have been broadcast to your phone.`);
        setBookingStep(4);
        fetchSlots(bookingDate); // Refresh slots for other bookings
      } else {
        setBookingError(data.error || "A connection difficulty occurred.");
      }
    } catch (err) {
      setBookingError("Server unreachable. Please verify network is live.");
    }
  };

  // --- CALLBACK SUBMISSION ---
  const handleCallbackRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbName || !cbPhone) return;
    setCbLoading(true);
    try {
      const resp = await fetch("/api/callback/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cbName, phone: cbPhone, preferredTime: cbTime })
      });
      if (resp.ok) {
        setCbSuccess(true);
        speakHelp("We received your request. Expect a phone call from Dr. Nuthan Respiratory Clinic in 15 minutes.");
        setCbName("");
        setCbPhone("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCbLoading(false);
    }
  };

  // --- AI SYMPTOM ANALYSIS ---
  const checkSymptoms = async () => {
    if (!aiSymptoms) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const resp = await fetch("/api/ai/symptom-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: aiSymptoms, duration: aiDuration, ageGroup: aiAge, history: aiHistory })
      });
      const data = await resp.json();
      setAiResult(data);
      speakHelp("Diagnostic initial assessment complete. Please review the recommended actions below.");
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // --- LAB REPORT INTERPRETATION ---
  const explainReport = async () => {
    if (!reportText) return;
    setExplainerLoading(true);
    setExplainerResult(null);
    try {
      const resp = await fetch("/api/ai/explain-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportText, reportType })
      });
      const data = await resp.json();
      setExplainerResult(data);
      speakHelp("We have finished translating your laboratory results into simple terms.");
    } catch (err) {
      console.error(err);
    } finally {
      setExplainerLoading(false);
    }
  };

  // Pre-fill Sample Lab Report Templates
  const loadManualTemplate = (type: string) => {
    if (type === "Spirometry") {
      setReportType("Spirometry (PFT) Report");
      setReportText("Spirometry trial indicates: FVC = 3.2L (74% of predicted), FEV1 = 1.9L (55% predicted). FEV1/FVC ratio is 59%. Post-bronchodilator test shows an increase in FEV1 to 2.25L (+18% improvement with Albuterol puff). Slight wheeze in bronchial auscultation.");
    } else if (type === "Sleep Study") {
      setReportType("Polysomnography (Sleep Study)");
      setReportText("Polysomnography results: Total sleep duration 420 mins. Apnea-Hypopnea Index (AHI) is 24 events per hour, primary obstructive nature. Sleep efficiency is low at 68%. Nadir pulse oxygen saturation (SpO2) dropped to 81% during desaturation episodes. Heart rate fluctuated from 52 to 98 bpm under micro-arousing phases.");
    } else {
      setReportType("Chest X-Ray / CT");
      setReportText("Chest radiograph AP: Clear pleural spaces. Visualizes dynamic hyperinflation in bilateral lung arches with low-placed flattened diaphragms. Peripheral airway vascular markings slightly prominent, no acute infiltrates, consolidation or collapse noticed. Cardiac shadow remains normal size.");
    }
  };

  const handleDownloadPatientSummary = (apt: any) => {
    const patientData = {
      id: apt.id || "NUTHAN-REG",
      name: apt.name || "Valued Patient",
      email: apt.email || "patient@example.com",
      phone: apt.phone || "+91 99999 88888",
      age: 34,
      location: "Habsiguda, Hyderabad, Telangana",
      consultationType: apt.consultationType || "Asthma Care & Respiratory Assessment",
      date: apt.date || "2026-06-25",
      timeSlot: apt.timeSlot || "11:30 AM",
      symptoms: apt.symptoms || "Follow-up schedule in Habsiguda Air-Care Clinic.",
      fev1Trend: [
        { date: "Jan 15", value: 65, fvc: 74, notes: "Early bronchial restriction; frequent nocturnal dry cough fits near flyovers." },
        { date: "Feb 28", value: 70, fvc: 76, notes: "Moderate improvement; initiated daily controller respicaps via spacer." },
        { date: "Apr 10", value: 76, fvc: 80, notes: "Excellent progress; lung capacity values trending back to baseline levels." },
        { date: "Jun 18", value: 82, fvc: 84, notes: "Normal ventilation levels; bronchial hyperresponsiveness successfully managed." }
      ],
      medications: [
        { name: "Budesonide Respicap", type: "Daily Controller", dose: "200 mcg — 2 Puffs Daily", schedule: "1 puff morning & 1 puff night with active spacer", status: "84 doses remaining" },
        { name: "Formoterol + Salbutamol", type: "Rescue Reliever", dose: "6 mcg — 1 Puff as needed", schedule: "Use safety reliever under tight dry symptoms or dust triggers", status: "Active Status" }
      ],
      checklistStatus: {
        spacer: true,
        diaphragm: true,
        saline: false,
        peakFlow: true,
        completionPercentage: 75
      }
    };

    const htmlContent = generateHealthSummaryHtml(patientData);
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BreatheEasy_Health_Summary_${(apt.name || "Patient").replace(/\s+/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    speakHelp(`Downloaded clinical health summary report for ${apt.name}.`);
    alert(`Health Summary report downloaded successfully: BreatheEasy_Health_Summary_${(apt.name || "Patient").replace(/\s+/g, '_')}.html! Ready to view or print as a PDF.`);
  };

  // --- PORTAL RESEARCH LOUNGE ---
  const checkPortalRecords = async () => {
    if (!portalEmail) return;
    setPortalSearched(true);

    if (portalEmail.toLowerCase() === "kranthi@gmail.com" || portalEmail.toLowerCase() === "guest@habsiguda.com" || portalEmail.toLowerCase() === "kranthi2930@gmail.com") {
      setPortalSandboxUser(true);
      setPortalLookupResult([{
        id: "NUTHAN-9821",
        consultationType: "Asthma Consultation & Spirometry Test",
        patientType: "Chronic Care Management",
        date: "2026-06-25",
        timeSlot: "11:30 AM",
        name: "Kranthi Kumar",
        phone: "+91 98480 22338",
        email: portalEmail.toLowerCase(),
        symptoms: "Occasional night-time dry cough and wheeziness after walking near Habsiguda chourapasta.",
        created_at: new Date().toISOString()
      }]);
      return;
    } else {
      setPortalSandboxUser(false);
    }

    // Simulate lookup locally and check current live app success states
    const items = [];
    if (bookingSuccess && bookingSuccess.email.toLowerCase() === portalEmail.toLowerCase()) {
      items.push(bookingSuccess);
    }
    // Standard mock list for demonstration
    if (portalEmail.includes("@") && items.length === 0) {
      items.push({
        id: "APT-882910",
        consultationType: "Asthma Follow-up Management",
        patientType: "Follow-up Visit",
        date: "2026-06-25",
        timeSlot: "11:15 AM",
        name: "Patient (Mock Records)",
        phone: "+91 9901847194",
        email: portalEmail,
        symptoms: "Excellent recovery, checking breathing parameters.",
        created_at: new Date().toISOString()
      });
    }
    setPortalLookupResult(items);
  };

  // --- FLOATING CHAT ASSISTANT ---
  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    const history = [...chatMessages, { role: "user" as const, message: userMsg }];
    setChatMessages(history);
    setChatInput("");
    setChatLoading(true);

    try {
      const resp = await fetch("/api/ai/chat-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });
      const data = await resp.json();
      if (data && data.text) {
        setChatMessages([...history, { role: "assistant", message: data.text }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setChatLoading(false);
    }
  };

  const filteredArticles = EDUCATION_ARTICLES.filter((art) => {
    const matchesCat = selectedCategory === "All" || art.category === selectedCategory;
    const matchesSearch = art.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
      art.summary.toLowerCase().includes(articleSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className={`min-h-screen font-sans antialiased text-slate-800 transition-colors duration-300 ${highContrast ? "bg-black text-white" : "bg-gradient-to-b from-teal-50/50 via-white to-slate-50"
      } ${largeFont ? "text-lg" : "text-sm md:text-base"}`}>

      {/* --- ELDERLY ACCESSIBILITY HEADER PANEL --- */}
      <div className={`py-2 px-4 shadow-sm border-b transition-colors ${highContrast ? "bg-slate-900 border-white text-white" : "bg-teal-700 text-white border-teal-800"
        }`}>
        <div className="max-w-7xl mx-auto flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <Accessibility className="w-5 h-5 text-teal-300 animate-pulse" />
            <span className="font-semibold text-xs tracking-wider uppercase font-display select-none">
              Elderly Support Panel / శ్వాస సహాయ కేంద్రం
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Theme Toggle */}
            <button
              id="high-contrast-toggle"
              onClick={() => {
                setHighContrast(!highContrast);
                speakHelp(highContrast ? "Standard high contrast disabled." : "High contrast focus enabled.");
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border border-white/40 hover:bg-white/10"
              title="Toggle Contrast Mode for Better Visibility"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{highContrast ? "💡 Standard Light" : "👁️ Contrast Mode"}</span>
            </button>

            {/* Font Adjuster */}
            <button
              id="font-size-toggle"
              onClick={() => {
                setLargeFont(!largeFont);
                speakHelp(largeFont ? "Returning to normal reader text size." : "Text size enlarged. Enjoy easier reading.");
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border border-white/40 hover:bg-white/10"
              title="Enlarge Letters for Elderly Comfort"
            >
              <span className="font-bold text-xs">A<sup>+</sup></span>
              <span>{largeFont ? "Normal Font" : "Large Font"}</span>
            </button>

            {/* Language Selector */}
            <div className="flex items-center gap-1 select-none border-l border-white/30 pl-3">
              <Languages className="w-3.5 h-3.5 mr-1" />
              {(["en", "te", "hi"] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLang(l);
                    speakHelp(l === "te" ? "తెలుగు భాష విజయవంతంగా అమర్చబడింది." : l === "hi" ? "हिंदी अनुवाद सक्रिय हो गया है।" : "English configured successfully.");
                  }}
                  className={`px-2 py-0.5 text-xs font-semibold rounded uppercase transition-all ${lang === l ? "bg-white text-teal-900 shadow-md scale-105" : "text-white/80 hover:bg-white/10"
                    }`}
                >
                  {l === "en" ? "Eng" : l === "te" ? "తెలు" : "हिं"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- VOICE ANNOUNCEMENTS (SCREEN READER STATUS) --- */}
      {spokenHelper && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 py-2.5 px-4 text-xs font-mono">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <Volume2 className="w-4 h-4 shrink-0 text-amber-600" />
            <p><strong>Spoken Assist Status:</strong> "{spokenHelper}"</p>
          </div>
        </div>
      )}

      {/* --- EMERGENCY BANNER --- */}
      <div className="bg-red-600 text-white font-semibold py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="animate-breathe inline-block w-3 h-3 rounded-full bg-white"></span>
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-display tracking-tight text-sm md:text-base">
              {t("emergencyTitle")}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs tracking-wider opacity-90 hidden sm:inline">📞 Hotline: +1-800-BREATHE</span>
            <a
              href="#emergency-guide"
              className="bg-white text-red-700 px-3.5 py-1 rounded-md text-xs font-bold font-display hover:bg-red-50 hover:scale-105 transition-all text-center"
            >
              Emergency Fast Actions →
            </a>
          </div>
        </div>
      </div>

      {/* --- MAIN HEADER (COMPACT AND WARM) --- */}
      <header className={`sticky top-0 z-40 transition-colors border-b ${highContrast ? "bg-black border-white text-white" : "bg-white/95 backdrop-blur-md border-slate-100 shadow-sm"
        }`}>
        <div id="main-nav" className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center text-white shadow-md animate-breathe">
              <Wind className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-tight text-teal-800 flex items-center gap-2 transition-all">
                Dr. Nuthan Respiratory Clinic
                <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-sans font-medium">MD (Pulmonology)</span>
              </h1>
              <p className="text-xs text-slate-500 font-sans tracking-wide">
                Specialist Pulmonologist — Studied MD Pulmonology in RIMS, Manipur
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-2 md:gap-4 items-center">
            {/* Quick Links with ids for target validation */}
            <a href="#booking" id="nav-book" className="text-xs md:text-sm font-semibold hover:text-teal-600 px-1 py-1">Appointment</a>
            <a href="#concerns" id="nav-concerns" className="text-xs md:text-sm font-semibold hover:text-teal-600 px-1 py-1">Care & Symptoms</a>
            <a href="#services" id="nav-services" className="text-xs md:text-sm font-semibold hover:text-teal-600 px-1 py-1">Clinical Services</a>
            <a href="#doctor" id="nav-doctor" className="text-xs md:text-sm font-semibold hover:text-teal-600 px-1 py-1">Dr. Profile</a>
            <a href="#education" id="nav-edu" className="text-xs md:text-sm font-semibold hover:text-teal-600 px-1 py-1">Health Education</a>

            <a
              href="tel:+18002732843"
              id="cta-telecall"
              className="ml-2 flex items-center gap-1 bg-teal-100 text-teal-800 font-semibold px-3 py-1.5 rounded-full text-xs hover:bg-teal-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Clinic</span>
            </a>
          </nav>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <section className={`relative pt-12 pb-16 px-4 overflow-hidden transition-colors ${highContrast ? "bg-slate-950 border-b border-white" : "bg-gradient-to-tr from-teal-50/40 via-white to-sky-50/35"
        }`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-50 to-teal-100 text-teal-900 border border-teal-200 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-semibold uppercase tracking-wider">Compassionate Airway & Sleep Medicine</span>
            </div>

            <h1 className="font-display font-black text-4xl md:text-6xl tracking-tight text-slate-900 leading-none">
              {t("heroTitle")}
            </h1>

            <p className="text-lg text-slate-600 tracking-relaxed max-w-2xl leading-relaxed">
              {t("heroSub")}
            </p>

            {/* Quick stats grid */}
            <div className="grid grid-cols-3 gap-3 md:gap-4 pt-4">
              <div className="p-3.5 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-100 shadow-sm text-center">
                <span className="block font-display font-extrabold text-lg sm:text-2xl text-teal-600">15+ Yrs</span>
                <span className="text-xs text-slate-500 font-sans tracking-wide">Expert Experience</span>
              </div>
              <div className="p-3.5 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-100 shadow-sm text-center">
                <span className="block font-display font-extrabold text-lg sm:text-2xl text-teal-600">12,000+</span>
                <span className="text-xs text-slate-500 font-sans tracking-wide">Lungs Healed</span>
              </div>
              <div className="p-3.5 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-100 shadow-sm text-center">
                <span className="block font-display font-extrabold text-lg sm:text-2xl text-teal-600">FCCP</span>
                <span className="text-xs text-slate-500 font-sans tracking-wide">American Fellow</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <a
                href="#booking"
                id="hero-book-cta"
                onClick={() => {
                  setActiveTab("booking");
                  speakHelp("Navigating to appointment coordinator scanner below.");
                }}
                className="bg-teal-600 text-white font-bold px-7 py-3.5 rounded-xl hover:bg-teal-700 hover:scale-[1.02] shadow-lg shadow-teal-500/10 transition-all font-display text-center flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                <span>{t("bookBtn")}</span>
              </a>

              <a
                href="tel:+18002732843"
                id="hero-call-cta"
                className="bg-slate-100 text-slate-800 font-semibold px-7 py-3.5 rounded-xl hover:bg-slate-200 transition-all text-center flex items-center justify-center gap-2 border border-slate-200/60"
              >
                <Phone className="w-4 h-4" />
                <span>{t("callBtn")}</span>
              </a>
            </div>

            <p className="text-xs text-slate-400 italic">
              ✨ Affiliation Notice: Apollo Hospital Specialist network, Resident Fellow at American College of Chest Physicians.
            </p>
          </div>

          {/* RIGHT COL - BREATHING REHABILITATION STUDIO */}
          <div className="lg:col-span-5 flex flex-col items-center bg-white/40 p-6 rounded-3xl border border-teal-100/50 backdrop-blur-sm shadow-sm space-y-4 w-full max-w-md">
            <div className="w-full text-center space-y-1">
              <span className="text-[10px] bg-teal-100/80 text-teal-900 border border-teal-200 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider inline-block">
                🧘 Live Breathing Rehab Studio
              </span>
              <p className="text-xs text-slate-500">Coordinate exercises guided by Dr. Nuthan's protocols</p>
            </div>

            {/* Routine Selectors */}
            <div className="grid grid-cols-3 gap-1.5 w-full bg-slate-100 p-1 rounded-xl text-[11px] font-medium text-slate-700">
              <button
                onClick={() => {
                  setBreathingRoutine("relax");
                  setBreathingCycles(0);
                  setIsBreathingActive(true);
                  speakHelp("Activated 4 7 8 relax breathing exercise cycle");
                }}
                className={`py-1.5 px-2 rounded-lg transition-all ${breathingRoutine === "relax" ? "bg-teal-600 text-white font-bold shadow-sm" : "hover:bg-white/50"
                  }`}
                title="4-7-8 Breathing (In 4s, Hold 7s, Out 8s)"
              >
                4-7-8 Relax
              </button>
              <button
                onClick={() => {
                  setBreathingRoutine("box");
                  setBreathingCycles(0);
                  setIsBreathingActive(true);
                  speakHelp("Activated box breathing exercise cycle");
                }}
                className={`py-1.5 px-2 rounded-lg transition-all ${breathingRoutine === "box" ? "bg-teal-600 text-white font-bold shadow-sm" : "hover:bg-white/50"
                  }`}
                title="Box Rhythm (In 4s, Hold 4s, Out 4s, Hold 4s)"
              >
                Box Focus
              </button>
              <button
                onClick={() => {
                  setBreathingRoutine("equal");
                  setBreathingCycles(0);
                  setIsBreathingActive(true);
                  speakHelp("Activated equal flow deep breathing cycle");
                }}
                className={`py-1.5 px-2 rounded-lg transition-all ${breathingRoutine === "equal" ? "bg-teal-600 text-white font-bold shadow-sm" : "hover:bg-white/50"
                  }`}
                title="Equal breathing (In 5s, Out 5s)"
              >
                Equal Flow
              </button>
            </div>

            <div className="relative w-80 h-72 flex items-center justify-center">
              {/* Pulsing Breathing Circle with visual scale matching breathingPhase */}
              <div
                id="breathing-bubble"
                className={`absolute w-56 h-56 rounded-full bg-gradient-to-tr from-teal-500/10 to-teal-500/20 flex flex-col items-center justify-center border border-teal-200/60 shadow-inner transition-all duration-1000 ${!isBreathingActive ? "opacity-50" : ""
                  }`}
              >
                <div
                  className={`w-32 h-32 rounded-full bg-teal-500/10 border-2 border-teal-500/80 flex items-center justify-center transition-all duration-1000 ${!isBreathingActive ? "scale-[0.9]" :
                    breathingPhase === "Breathe In" ? "scale-[1.18] bg-teal-500/25 shadow-lg shadow-teal-500/20" :
                      breathingPhase === "Hold" ? "scale-[1.18] bg-amber-400/20 border-amber-500/80 shadow-lg shadow-amber-500/10" :
                        breathingPhase === "Breathe Out" ? "scale-[0.82] bg-teal-500/5" : "scale-[0.82] bg-slate-400/15"
                    }`}
                >
                  <Wind className={`w-10 h-10 text-teal-600 ${isBreathingActive ? "animate-pulse" : ""}`} />
                </div>

                {/* Dynamic Phase Text */}
                <span className="font-display font-extrabold text-sm tracking-widest text-teal-900 uppercase mt-4 select-none">
                  {isBreathingActive ? breathingPhase : "PAUSED"}
                </span>

                {/* Progress bar inside bubble */}
                <div className="w-24 bg-teal-200/50 h-1 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="bg-teal-600 h-full transition-all duration-300"
                    style={{ width: `${isBreathingActive ? breathingProgress : 0}%` }}
                  ></div>
                </div>

                {/* Description Helper Sub-note */}
                <span className="text-[9px] text-slate-500 mt-1 uppercase font-semibold">
                  {breathingRoutine === "relax" ? "4s In • 7s Hold • 8s Out" :
                    breathingRoutine === "box" ? "4s Box Timing Model" : "Steady 5s Balanced In & Out"}
                </span>
              </div>

              {/* Decorative tags */}
              <div className="absolute top-2 -left-2 bg-white px-2.5 py-1 rounded-lg border border-slate-100 shadow-md text-[10px] font-semibold flex items-center gap-1">
                <Check className="w-3 text-teal-600" />
                <span>Air Filter Cilia Assist</span>
              </div>

              <div className="absolute bottom-2 -right-2 bg-white px-2.5 py-1 rounded-lg border border-slate-100 shadow-md text-[10px] font-semibold flex items-center gap-1">
                <Heart className="w-3 text-red-500" />
                <span>Relaxed Pulses</span>
              </div>
            </div>

            {/* Manual Controls Toolbar */}
            <div className="flex items-center justify-between w-full border-t border-slate-100 pt-3 text-[11px] font-sans">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsBreathingActive(!isBreathingActive);
                    speakHelp(isBreathingActive ? "Paused breathing pacer" : "Resumed breathing pacer");
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all text-xs ${isBreathingActive
                    ? "bg-slate-200 hover:bg-slate-300 text-slate-800"
                    : "bg-teal-600 hover:bg-teal-700 text-white animate-pulse"
                    }`}
                >
                  {isBreathingActive ? "⏸️ Pause" : "▶️ Start"}
                </button>
                <button
                  onClick={() => {
                    setBreathingCycles(0);
                    setBreathingProgress(0);
                    speakHelp("Reset breathing rounds completed counter");
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                >
                  Reset Counter
                </button>
              </div>

              <div className="bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-100 text-teal-850 font-bold text-center">
                🏆 Rounds completed: <span className="text-teal-700 text-xs font-mono">{breathingCycles}</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* --- PATIENT SYMPTOM ASSESSOR & CONCERNS ("We Understand Your Concerns") --- */}
      <section id="concerns" className="py-16 px-4 bg-white scroll-mt-6 transition-colors">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">
              Symptom Compass / మీ ఆరోగ్య క్షేమం
            </span>
            <h2 className="font-display font-black text-3xl md:text-4xl text-slate-900">
              {t("concernedTitle")}
            </h2>
            <p className="text-slate-600">
              {t("concernedSub")} Selecting a care card below pre-fills your appointment or analyzer to save cognitive efforts during breath distress.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {USER_CONCERNS.map((card) => {
              const LoggedIcon = card.icon;
              return (
                <div
                  key={card.id}
                  id={`concern-${card.id}`}
                  className="p-6 bg-teal-50/20 border border-teal-100 hover:border-teal-400 hover:bg-teal-50/40 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                      <LoggedIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">{card.title}</h3>
                      <p className="text-xs text-teal-700 font-semibold">{card.sub}</p>
                    </div>

                    {/* Common indicator list */}
                    <ul className="text-xs text-slate-600 space-y-1 bg-white/70 p-3 rounded-lg border border-slate-100/60">
                      {card.symptoms.map((s, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="text-[13px] text-slate-600 italic">
                      💡 {card.reassurance}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-teal-500/10 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setAiSymptoms(`I experience ${card.title} with signs like ${card.symptoms.join(", ")}.`);
                        setActiveTab("advisor");
                        document.getElementById("interactive-hub-tabs")?.scrollIntoView({ behavior: "smooth" });
                        speakHelp(`Preconfigured symptoms for ${card.title} loaded into the AI Symptom Advisor tool.`);
                      }}
                      className="text-xs text-teal-700 font-bold hover:underline flex items-center gap-1"
                    >
                      <span>Analyze Risk</span>
                      <Sparkles className="w-3 h-3" />
                    </button>

                    <button
                      onClick={() => {
                        setConsultationType(card.title);
                        setBookingStep(1);
                        setActiveTab("booking");
                        document.getElementById("booking-box")?.scrollIntoView({ behavior: "smooth" });
                        speakHelp(`Appointment type synchronized to ${card.title}. Please proceed with choosing dates.`);
                      }}
                      className="bg-teal-600 text-white font-bold p-2 text-xs rounded-lg hover:bg-teal-700 transition"
                    >
                      Book Care Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* --- DR. NUTHAN'S INTERACTIVE DIAGNOSTIC & ENVIRONMENTAL AIR-CARE LAB --- */}
      <section id="interactive-lab" className="py-16 px-4 bg-gradient-to-b from-white to-slate-50 border-t border-slate-100 scroll-mt-6">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-teal-600 font-extrabold uppercase tracking-wider text-xs">
              Interactive Diagnostic & Airway Lab / ప్రత్యక్ష ప్రయోగశాల
            </span>
            <h2 className="font-display font-black text-3xl md:text-4xl text-slate-950 tracking-tight">
              Dr. Nuthan's Environmental & Anatomical Explorer
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore how everyday domestic allergens in Habsiguda affect your bronchial tubes, simulate weather triggers, or calculate your respiratory score based on verified clinical metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* MODULE 1: ANATOMICAL EXPLORER - COLS 7 */}
            <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-3xl border border-slate-200/70 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-1.5">
                    <Activity className="w-5 h-5 text-teal-600" />
                    <span>Airway & Pulmonary Hotspots Mapping</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Click or tap hotspots on the vector model below to see diagnostic pathways</p>
                </div>
                <span className="text-[10px] bg-teal-50 border border-teal-200 text-teal-800 font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                  Active Diagram
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">

                {/* SVG Anatomy Model - cols 5 */}
                <div className="sm:col-span-5 flex justify-center bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-200 relative">
                  <svg viewBox="0 0 200 240" className="w-full max-w-[170px] h-auto drop-shadow-md">
                    {/* Trachea Windpipe */}
                    <path
                      d="M100 20 L100 80"
                      stroke="#475569"
                      strokeWidth="12"
                      strokeLinecap="round"
                      className={`cursor-pointer transition-colors duration-200 ${selectedHotspot === "trachea" ? "stroke-teal-600 filter drop-shadow-[0_0_4px_rgba(20,184,166,0.6)]" : "hover:stroke-slate-500"
                        }`}
                      onClick={() => {
                        setSelectedHotspot("trachea");
                        speakHelp("Inspecting trachea windpipe mapping and core upper airway irritants.");
                      }}
                    />
                    {/* Trachea Inner Ribbing */}
                    <line x1="95" y1="35" x2="105" y2="35" stroke="#fff" strokeWidth="2" />
                    <line x1="95" y1="50" x2="105" y2="50" stroke="#fff" strokeWidth="2" />
                    <line x1="95" y1="65" x2="105" y2="65" stroke="#fff" strokeWidth="2" />

                    {/* Bronchial Bifurcation (Trachea splits to lungs) */}
                    <path
                      d="M100 78 L80 100"
                      stroke="#475569"
                      strokeWidth="10"
                      strokeLinecap="round"
                      className={`cursor-pointer transition-colors duration-200 ${selectedHotspot === "bronchi" ? "stroke-teal-600 filter drop-shadow-[0_0_4px_rgba(20,184,166,0.6)]" : "hover:stroke-slate-500"
                        }`}
                      onClick={() => {
                        setSelectedHotspot("bronchi");
                        speakHelp("Viewing bronchial tubes airway pipelines, susceptible to asthma and allergen triggers.");
                      }}
                    />
                    <path
                      d="M100 78 L120 100"
                      stroke="#475569"
                      strokeWidth="10"
                      strokeLinecap="round"
                      className={`cursor-pointer transition-colors duration-200 ${selectedHotspot === "bronchi" ? "stroke-teal-600 filter drop-shadow-[0_0_4px_rgba(20,184,166,0.6)]" : "hover:stroke-slate-500"
                        }`}
                      onClick={() => {
                        setSelectedHotspot("bronchi");
                      }}
                    />

                    {/* Left Lung Lobe */}
                    <path
                      d="M75 105 C40 110, 30 150, 45 190 C55 210, 85 205, 92 190 C96 170, 92 120, 75 105 Z"
                      fill={selectedHotspot === "alveoli" ? "rgba(20, 184, 166, 0.2)" : "rgba(148, 163, 184, 0.15)"}
                      stroke={selectedHotspot === "alveoli" ? "#14b8a6" : "#64748b"}
                      strokeWidth={selectedHotspot === "alveoli" ? "3" : "1.5"}
                      className="cursor-pointer transition-all duration-300 hover:fill-teal-500/10"
                      onClick={() => {
                        setSelectedHotspot("alveoli");
                        speakHelp("Analyzing microscopic alveoli air sacs where real time oxygen exchange takes place.");
                      }}
                    />

                    {/* Right Lung Lobe */}
                    <path
                      d="M125 105 C160 110, 170 150, 155 190 C145 210, 115 205, 108 190 C104 170, 108 120, 125 105 Z"
                      fill={selectedHotspot === "alveoli" ? "rgba(20, 184, 166, 0.2)" : "rgba(148, 163, 184, 0.15)"}
                      stroke={selectedHotspot === "alveoli" ? "#14b8a6" : "#64748b"}
                      strokeWidth={selectedHotspot === "alveoli" ? "3" : "1.5"}
                      className="cursor-pointer transition-all duration-300 hover:fill-teal-500/10"
                      onClick={() => {
                        setSelectedHotspot("alveoli");
                      }}
                    />

                    {/* Alveolar Micro sac dots */}
                    <circle cx="56" cy="150" r="4" fill="#f59e0b" className="animate-pulse" />
                    <circle cx="68" cy="175" r="4" fill="#f59e0b" className="animate-pulse" />
                    <circle cx="144" cy="150" r="4" fill="#f59e0b" className="animate-pulse" />
                    <circle cx="132" cy="175" r="4" fill="#f59e0b" className="animate-pulse" />

                    {/* Diaphragm Arc boundary */}
                    <path
                      d="M30 215 Q100 185 170 215"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="6"
                      strokeLinecap="round"
                      className={`cursor-pointer transition-colors duration-200 ${selectedHotspot === "diaphragm" ? "stroke-teal-600 filter drop-shadow-[0_0_4px_rgba(20,184,166,0.6)]" : "hover:stroke-slate-500"
                        }`}
                      onClick={() => {
                        setSelectedHotspot("diaphragm");
                        speakHelp("Checking the diaphragm breathing muscle. Main source of chest ventilation capacity.");
                      }}
                    />
                  </svg>

                  {/* Absolute Target Hotspot Indicator labels on graphic */}
                  <div className="absolute top-4 left-4 flex flex-col gap-1 text-[8px] bg-white border shadow-sm p-1 rounded-md max-w-[80px]">
                    <span className="font-bold flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span> Trachea
                    </span>
                    <span className="font-bold flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Bronchi
                    </span>
                    <span className="font-bold flex items-center gap-0.5 animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Alveoli
                    </span>
                    <span className="font-bold flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span> Diaphragm
                    </span>
                  </div>
                </div>

                {/* Hotspot details - cols 7 */}
                <div className="sm:col-span-7 space-y-4">
                  {selectedHotspot === "trachea" && (
                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border transition-all animate-fadeIn">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Selected Hotspot Zone:</span>
                      <h4 className="font-display font-bold text-slate-900 text-base">Trachea & Upper Airway / గాలి గొట్టం</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        The principal pipeline delivering atmospheric air cleanly to your lower chest. It is lined with protective specialized sweeping cilia to filter dust particles. Viral exposures or Habsiguda chourapasta flyover dust allergens trigger reflex spasms (cough fits).
                      </p>
                      <div className="p-3 bg-white rounded-xl border space-y-1 text-xs">
                        <p className="font-bold text-teal-800">🩺 Dr. Nuthan's Rehab Instruction:</p>
                        <p className="text-slate-600">Avoid cold morning thermal spikes. Inhale humid filtered steam to calm upper tickling nerves.</p>
                      </div>
                      <p className="text-[10px] text-amber-700 italic">★ Typical Diagnoses: Upper Bronchitis & Reactive Laryngitis. Diagnostic test is rigid or fiber-optic Bronchoscopy.</p>
                    </div>
                  )}

                  {selectedHotspot === "bronchi" && (
                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border transition-all animate-fadeIn">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Selected Hotspot Zone:</span>
                      <h4 className="font-display font-bold text-slate-900 text-base">Bronchial Airway Pipes / శ్వాస నాళాలు</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        These air paths divide like tree branches deeper inside lungs. Under asthma attacks, muscle rings wrapping these tubes actively contract (bronchospasm), restricting clean exhaust. This causes musical wheezing or whistling chest breathing.
                      </p>
                      <div className="p-3 bg-white rounded-xl border space-y-1 text-xs">
                        <p className="font-bold text-teal-800">🩺 Dr. Nuthan's Rehab Instruction:</p>
                        <p className="text-slate-600">Never inhale medicine straight without a spacer. A medical spacer provides 4x superior bronchial depth and reduces throat dry irritation.</p>
                      </div>
                      <p className="text-[10px] text-emerald-800 italic">★ Primary tests: In-office Spirometry (PFT) with Bronchodilator testing mapping capacity levels.</p>
                    </div>
                  )}

                  {selectedHotspot === "alveoli" && (
                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border transition-all animate-fadeIn">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Selected Hotspot Zone:</span>
                      <h4 className="font-display font-bold text-slate-900 text-base">Alveoli Micro Air Sacs / వాయు కోశాలు</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Millions of tiny, elastic balloon-like clusters exchanging pure oxygen into blood capillaries while discharging waste CO2. Heavy cigarette smoking, dust-mite allergies, or emphysema splits these thin walls, causing chronic shortness of breath.
                      </p>
                      <div className="p-3 bg-white rounded-xl border space-y-1 text-xs">
                        <p className="font-bold text-teal-800">🩺 Dr. Nuthan's Rehab Instruction:</p>
                        <p className="text-slate-600">Incorporate Pursed-Lip Breathing (exhaling through straw shape twice as long as inhaling) to prevent early air sac collapse during walking.</p>
                      </div>
                      <p className="text-[10px] text-pink-800 italic">★ Advanced evaluations: Pulse Oxygen tracking, Carbon Monoxide lung diffusion (DLCO), & HRCT chest scans.</p>
                    </div>
                  )}

                  {selectedHotspot === "diaphragm" && (
                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border transition-all animate-fadeIn">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Selected Hotspot Zone:</span>
                      <h4 className="font-display font-bold text-slate-900 text-base">Diaphragm Core Vent Muscle / ఉదరవితానం</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        The heavy, dome-shaped muscular floor that drives 80% of total inhalation efforts. Poor posture, anxiety-driven shallow hyperventilation, or advanced COPD overworks shoulder muscles instead of the diaphragm, forcing severe chest exhaustion.
                      </p>
                      <div className="p-3 bg-white rounded-xl border space-y-1 text-xs">
                        <p className="font-bold text-teal-800">🩺 Dr. Nuthan's Rehab Instruction:</p>
                        <p className="text-slate-600">Practice Diaphragmatic belly-rising loops (place hand on abdomen to feel rising on breathing in). Restores long term capacity.</p>
                      </div>
                      <p className="text-[10px] text-teal-800 italic">★ Clinical study: Sniff Fluoroscopy & Spirometric maximum inspiratory force measurement.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* MODULE 2: HABSIGUDA AQI & RISK CENTER - COLS 5 */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-white p-6 md:p-8 rounded-3xl border border-slate-200/70 shadow-sm space-y-5">
              <div className="border-b pb-4 space-y-1">
                <span className="text-[9px] text-teal-700 font-extrabold uppercase tracking-widest block font-mono">📍 Habsiguda, Hyderabad Station</span>
                <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-5 h-5 text-red-500" />
                  <span>Environmental Air Quality & Allergy Risk Analyzer</span>
                </h3>
                <p className="text-[11px] text-slate-500">Simulate ambient atmospheric flares in Hyderabad to review Dr. Nuthan's advice</p>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <button
                  onClick={() => {
                    setHabsigudaPreset("clear");
                    setHabsigudaAqi(32);
                    setHabsigudaHumidity(45);
                    setHabsigudaPm25(12);
                    setHabsigudaPollen("Low");
                    speakHelp("Simulating Clear Garden Morning at Habsiguda area.");
                  }}
                  className={`p-2.5 rounded-xl border font-bold transition-all ${habsigudaPreset === "clear" ? "bg-emerald-50 border-emerald-400 text-emerald-950 scale-[1.01]" : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                >
                  🌳 Clear Morning
                </button>
                <button
                  onClick={() => {
                    setHabsigudaPreset("dust");
                    setHabsigudaAqi(148);
                    setHabsigudaHumidity(32);
                    setHabsigudaPm25(72);
                    setHabsigudaPollen("Medium");
                    speakHelp("Warning: Simulating active road flyover construction dust storm.");
                  }}
                  className={`p-2.5 rounded-xl border font-bold transition-all ${habsigudaPreset === "dust" ? "bg-amber-50 border-amber-400 text-amber-950 scale-[1.01]" : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                >
                  🏗️ Road flyover Dust
                </button>
                <button
                  onClick={() => {
                    setHabsigudaPreset("monsoon");
                    setHabsigudaAqi(45);
                    setHabsigudaHumidity(84);
                    setHabsigudaPm25(18);
                    setHabsigudaPollen("Low");
                    speakHelp("Simulating monsoon high humidity mold allergy spikes.");
                  }}
                  className={`p-2.5 rounded-xl border font-bold transition-all ${habsigudaPreset === "monsoon" ? "bg-sky-50 border-sky-450 text-sky-950 scale-[1.01]" : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                >
                  🌧️ Monsoon Moisture
                </button>
                <button
                  onClick={() => {
                    setHabsigudaPreset("pollen");
                    setHabsigudaAqi(92);
                    setHabsigudaHumidity(52);
                    setHabsigudaPm25(29);
                    setHabsigudaPollen("High");
                    speakHelp("Simulating spring flowering pollen allergens.");
                  }}
                  className={`p-2.5 rounded-xl border font-bold transition-all ${habsigudaPreset === "pollen" ? "bg-orange-50 border-orange-450 text-orange-950 scale-[1.01]" : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                >
                  🌾 Grass Pollens
                </button>
              </div>

              {/* Status Meter */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Atmospheric Dashboard</span>
                  <span className="text-[11px] font-bold text-teal-400 animate-pulse">● Station Active</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50 text-center">
                    <span className="text-[10px] text-slate-400 block">Air Quality Index (AQI):</span>
                    <strong className="text-2xl font-bold font-mono tracking-tight text-white block">{habsigudaAqi}</strong>
                    <span className="text-[9px] text-slate-400">Excellent to Moderate scale</span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50 text-center">
                    <span className="text-[10px] text-slate-400 block">Relative Humidity:</span>
                    <strong className="text-2xl font-bold font-mono tracking-tight text-white block">{habsigudaHumidity}%</strong>
                    <span className="text-[9px] text-slate-400">Ideal range is 40%-50%</span>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50 text-center">
                    <span className="text-[9px] text-slate-400 block">Particulate PM2.5:</span>
                    <strong className="text-sm font-bold font-mono text-white block">{habsigudaPm25} µg/m³</strong>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/50 text-center">
                    <span className="text-[9px] text-slate-400 block">Weed Grass Pollens:</span>
                    <strong className="text-sm font-bold font-mono text-amber-400 block">{habsigudaPollen} Level</strong>
                  </div>
                </div>
              </div>

              {/* Dr guidance panel */}
              <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-200/80 text-xs text-amber-900 space-y-2">
                <p className="font-bold flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Clinical Advice for {habsigudaPreset === "clear" ? "Quiet Clear mornings" : habsigudaPreset === "dust" ? "High construction dust" : habsigudaPreset === "monsoon" ? "Rainy mold spikes" : "Airborne grass pollens"}:</span>
                </p>
                <p className="leading-relaxed text-slate-700">
                  {habsigudaPreset === "clear" && "Optimal conditions. Ideal for deep physical therapies, long botanical park walks in Habsiguda, and ventilating your flat cleanly."}
                  {habsigudaPreset === "dust" && "Warning: Micro fly-ash dry particulate traps under construction arches. Triggers airway spasms. Wear an airtight N95 mask, close street-facing doors between 5-8 PM, and keep a rescue inhaler in your active pocket."}
                  {habsigudaPreset === "monsoon" && "Alert: Relative moisture above 70% accelerates indoor dust-mite nesting. Clean bedroom mattresses regularly with dry steam, use dehumidifier settings, and dry sheets in direct Hyderabad sunlight."}
                  {habsigudaPreset === "pollen" && "Alert: Weed flowering triggers allergic rhinitis (nose congestion) leading to downstream asthma coughing due to throat drip. Use salt-water nasal rinses before bed and take prescribed controller sprays."}
                </p>
                <p className="text-[10px] text-slate-500 font-medium border-t pt-1.5 italic">
                  * Clinical recommendation configured specifically for Telangana geography by Dr. Nuthan (MD, Chest Specialist).
                </p>
              </div>
            </div>

          </div>

          {/* LUNG WELLBEING QUIZ MODULE */}
          <div className="bg-gradient-to-tr from-teal-800 to-slate-900 text-white p-6 md:p-8 rounded-3xl border border-slate-800 shadow-md">
            <h3 className="font-display font-bold text-xl text-teal-200 flex items-center gap-2 mb-2">
              <GraduationCap className="w-5 h-5 text-teal-300" />
              <span>Interactive Local Pulmonary Health Index self-assessment</span>
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl mb-6">
              Complete these brief self-audit points representing airway sensitivity and cough frequencies to estimate whether you require clinical testing.
            </p>

            <LungHealthQuiz speakHelp={speakHelp} />
          </div>

        </div>
      </section>

      {/* --- INTEGRATED CLINICAL HUB PLATFORM --- */}
      <section id="interactive-hub-tabs" className="py-12 bg-slate-50 border-y border-slate-100 transition-colors scroll-mt-6">
        <div className="max-w-7xl mx-auto px-4">

          <div className="flex flex-wrap justify-center gap-2 mb-8 bg-slate-200/50 p-1.5 rounded-xl max-w-4xl mx-auto">
            <button
              onClick={() => setActiveTab("booking")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-display text-sm font-bold tracking-tight transition-all flex items-center justify-center gap-2 ${activeTab === "booking" ? "bg-teal-600 text-white shadow-md scale-[1.01]" : "text-slate-700 hover:bg-white/40"
                }`}
            >
              <Calendar className="w-4 h-4" />
              <span>1. Booking Desk</span>
            </button>

            <button
              onClick={() => setActiveTab("advisor")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-display text-sm font-bold tracking-tight transition-all flex items-center justify-center gap-2 ${activeTab === "advisor" ? "bg-teal-600 text-white shadow-md scale-[1.01]" : "text-slate-700 hover:bg-white/40"
                }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>2. AI Symptom Check</span>
            </button>

            <button
              onClick={() => setActiveTab("report")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-display text-sm font-bold tracking-tight transition-all flex items-center justify-center gap-2 ${activeTab === "report" ? "bg-teal-600 text-white shadow-md scale-[1.01]" : "text-slate-700 hover:bg-white/40"
                }`}
            >
              <FileText className="w-4 h-4" />
              <span>3. Lab Report Explainer</span>
            </button>

            <button
              onClick={() => setActiveTab("portal")}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-display text-sm font-bold tracking-tight transition-all flex items-center justify-center gap-2 ${activeTab === "portal" ? "bg-teal-600 text-white shadow-md scale-[1.01]" : "text-slate-700 hover:bg-white/40"
                }`}
            >
              <User className="w-4 h-4" />
              <span>4. Patient Portal Lounge</span>
            </button>
          </div>

          {/* --- TAB VIEW 1: BOOKING EXPERIENCE --- */}
          {activeTab === "booking" && (
            <div id="booking-box" className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto">

              {/* Online Stepper Form */}
              <div className="lg:col-span-8 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-md">

                {/* Stepper Progress Bar */}
                <div className="flex items-center justify-between mb-8 select-none border-b border-slate-100 pb-5">
                  {[1, 2, 3, 4].map((stepNo) => (
                    <div key={stepNo} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs select-none ${bookingStep === stepNo ? "bg-teal-600 text-white" :
                        bookingStep > stepNo ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-400"
                        }`}>
                        {stepNo < 4 && bookingStep > stepNo ? <Check className="w-4 h-4" /> : stepNo}
                      </div>
                      <span className={`text-xs font-semibold hidden sm:inline ${bookingStep === stepNo ? "text-teal-700" : "text-slate-400"}`}>
                        {stepNo === 1 ? "Consult Type" : stepNo === 2 ? "Pick Schedule" : stepNo === 3 ? "Your Info" : "Success"}
                      </span>
                    </div>
                  ))}
                </div>

                {bookingStep === 1 && (
                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-lg text-slate-900">Step 1: Choose Care Path & Status</h3>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Consultation Requirement:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          "General Lung Consult", "Asthma Evaluation",
                          "COPD Care Study", "Polysomnography (Sleep Apnea)",
                          "Pulmonary Function Test (PFT)", "Teleconsultation Review"
                        ].map((cType) => (
                          <button
                            key={cType}
                            onClick={() => setConsultationType(cType)}
                            className={`p-3.5 text-left border rounded-xl text-sm transition-all flex items-center justify-between ${consultationType === cType ? "border-teal-500 bg-teal-50/60 font-semibold" : "border-slate-200 hover:bg-slate-50"
                              }`}
                          >
                            <span>{cType}</span>
                            {consultationType === cType && <CheckCircle className="w-4 h-4 text-teal-600" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Patient Intake Status:
                      </label>
                      <div className="flex gap-4">
                        {["New Patient", "Follow-up Visit"].map((pStatus) => (
                          <button
                            key={pStatus}
                            onClick={() => setPatientType(pStatus)}
                            className={`flex-1 py-3 border rounded-xl text-sm font-semibold transition-all ${patientType === pStatus ? "bg-teal-50 border-teal-500 text-teal-800" : "bg-white border-slate-200 hover:bg-slate-50"
                              }`}
                          >
                            {pStatus}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t flex justify-end">
                      <button
                        onClick={() => {
                          setBookingStep(2);
                          speakHelp("Step one completed. Please select a booking day and preferred hour.");
                        }}
                        className="bg-teal-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-teal-700 transition flex items-center gap-1.5"
                      >
                        <span>Next Step</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 2 && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-display font-bold text-lg text-slate-900">Step 2: Real-time Schedule Scanner</h3>
                      <span className="text-xs text-slate-500">Current Local Time: 2026-06-20</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Date selection */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Select consultation date:</label>
                        <input
                          type="date"
                          min={todayStr}
                          value={bookingDate}
                          onChange={(e) => {
                            setBookingDate(e.target.value);
                            setSelectedSlot("");
                          }}
                          className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-teal-500"
                        />
                        <span className="text-xs text-slate-400 block block-italic">Note: Sunday is clinic closure day.</span>
                      </div>

                      {/* Consultation Fee indicators */}
                      <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-xl text-xs space-y-2">
                        <span className="font-bold text-teal-800 uppercase tracking-widest block">Intake Parameters:</span>
                        <p>💼 Outpatient Specialty: <strong>Pulmonology</strong></p>
                        <p>💳 Approximate Fee: <strong>{patientType === "New Patient" ? "₹800 ($10 USD)" : "₹500 ($6 USD)"}</strong></p>
                        <p>⏱️ Consult Duration: <strong>~30-40 Minutes Duration</strong></p>
                      </div>
                    </div>

                    {/* Time slots */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Available Time Slots for {bookingDate}:</label>
                        {loadingSlots && <span className="text-xs text-teal-600 animate-pulse">Syncing slots...</span>}
                      </div>

                      {availableSlots.length === 0 ? (
                        <div className="p-4 text-center border rounded-xl bg-slate-50 text-slate-500 text-xs text-teal-600">
                          Fetching available slots for your requested date. Please wait...
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot.time}
                              disabled={!slot.available}
                              onClick={() => {
                                if (slot.available) {
                                  setSelectedSlot(slot.time);
                                  speakHelp(`Time selected ${slot.time}`);
                                }
                              }}
                              className={`p-2.5 rounded-lg text-xs font-semibold text-center border transition-all ${!slot.available ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through" :
                                selectedSlot === slot.time ? "bg-teal-600 border-teal-600 text-white font-bold" : "bg-white border-slate-200 hover:border-teal-500 text-slate-800"
                                }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t flex justify-between">
                      <button
                        onClick={() => setBookingStep(1)}
                        className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => {
                          if (!selectedSlot) {
                            setBookingError("Please select a valid time slot before moving forward.");
                            return;
                          }
                          setBookingError("");
                          setBookingStep(3);
                          speakHelp("Schedule mapped. Please complete patient credentials.");
                        }}
                        className="bg-teal-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-teal-700 transition flex items-center gap-1"
                      >
                        <span>Patient Info</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 3 && (
                  <form onSubmit={handleBooking} className="space-y-4">
                    <h3 className="font-display font-bold text-lg text-slate-900">Step 3: Secure Patient Verification</h3>

                    {bookingError && (
                      <div className="p-3 bg-red-50 text-red-900 border border-red-200 rounded-xl text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{bookingError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500">Full Name:</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Anand Murthy"
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          className="w-full border rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500">Phone Number (SMS Alert):</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +91 9900828104"
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          className="w-full border rounded-xl p-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-500">Email Address (Google/Outlook Calendar Invites):</label>
                      <input
                        type="email"
                        placeholder="patient.care@example.com"
                        value={patientEmail}
                        onChange={(e) => setPatientEmail(e.target.value)}
                        className="w-full border rounded-xl p-2.5 text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-500">Brief Symptoms / Notes for Dr. Nuthan:</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Coughing at night for three weeks, slight shortness of breath after walk."
                        value={patientSymptoms}
                        onChange={(e) => setPatientSymptoms(e.target.value)}
                        className="w-full border rounded-xl p-2.5 text-sm"
                      ></textarea>
                    </div>

                    <div className="bg-teal-50 p-3.5 rounded-xl text-xs text-teal-900 flex items-start gap-2 border border-teal-100">
                      <CheckCircle className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <p>
                        By ticking this slot, you will receive secondary calendar integrations as well as reminder alerts 2 hours prior to medical testing.
                      </p>
                    </div>

                    <div className="pt-4 border-t flex justify-between">
                      <button
                        type="button"
                        onClick={() => setBookingStep(2)}
                        className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="bg-teal-600 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-teal-700 transition flex items-center gap-1"
                      >
                        <span>Confirm Appointment Reservation</span>
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}

                {bookingStep === 4 && bookingSuccess && (
                  <div className="text-center py-6 space-y-6">
                    <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mx-auto">
                      <Check className="w-8 h-8" />
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-display font-bold text-2xl text-teal-900">Care Successfully Booked!</h4>
                      <p className="text-sm text-slate-600">
                        Dr. Nuthan is ready to support you. Your generated validation code is <strong>{bookingSuccess.id}</strong>.
                      </p>
                    </div>

                    <div className="p-4 bg-teal-50 inline-block text-left rounded-xl text-xs space-y-1 border border-teal-100 max-w-sm mx-auto">
                      <p>👥 <strong>Patient Name:</strong> {bookingSuccess.name}</p>
                      <p>🗓️ <strong>Scheduled Date:</strong> {bookingSuccess.date}</p>
                      <p>⏱️ <strong>Appointment Time:</strong> {bookingSuccess.timeSlot}</p>
                      <p>🩺 <strong>Category:</strong> {bookingSuccess.consultationType}</p>
                    </div>

                    <div className="pt-4 border-t space-y-3">
                      <div className="flex flex-wrap gap-2 justify-center">
                        <button
                          onClick={() => {
                            speakHelp("Simulating secure Google Calendar Sync Event trigger.");
                            alert("Sync Event simulated: Added Dr. Nuthan consult on " + bookingSuccess.date + " to Google Calendar successfully!");
                          }}
                          className="bg-white hover:bg-slate-50 border text-slate-800 font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
                        >
                          📅 Sync Google Calendar
                        </button>
                        <button
                          onClick={() => {
                            speakHelp("Simulating secure Outlook Calendar Event download.");
                            alert("Sync Event simulated: (.ics) file trigger dispatched to browser system!");
                          }}
                          className="bg-white hover:bg-slate-50 border text-slate-800 font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
                        >
                          📅 Sync Outlook
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          setBookingStep(1);
                          setBookingSuccess(null);
                          setSelectedSlot("");
                        }}
                        className="text-xs text-teal-700 underline font-semibold cursor-pointer block"
                      >
                        Reserve Another Appointment
                      </button>
                    </div>
                  </div>
                )}

              </div>

              {/* Offline Tele-booking / Quick Callback Desk */}
              <div className="lg:col-span-4 space-y-6">

                {/* Offline panel */}
                <div className="bg-gradient-to-br from-teal-800 to-teal-950 text-white p-6 rounded-3xl space-y-6 shadow-md shadow-slate-900/10">
                  <div className="space-y-2">
                    <span className="text-[10px] bg-teal-500/30 text-teal-200 border border-teal-500/50 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">
                      Dynamic Assistance
                    </span>
                    <h3 className="font-display font-bold text-xl">{t("callbackTitle")}</h3>
                    <p className="text-xs text-teal-50 px-0.5">
                      {t("callbackSub")} We typically call back in 15 minutes.
                    </p>
                  </div>

                  {cbSuccess ? (
                    <div className="bg-white/10 p-4 rounded-xl space-y-3">
                      <p className="text-xs font-semibold text-teal-200 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>Callback is Registered!</span>
                      </p>
                      <p className="text-xs text-white/90">Our front-desk manager is dialing your number momentarily. Keep your line active.</p>
                      <button
                        onClick={() => setCbSuccess(false)}
                        className="text-xs text-teal-200 underline mt-1 block"
                      >
                        Request another call
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCallbackRequest} className="space-y-3">
                      <div className="space-y-1">
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={cbName}
                          onChange={(e) => setCbName(e.target.value)}
                          className="w-full bg-white/10 border border-white/20 rounded-xl p-2.5 text-xs text-white placeholder-white/60 focus:bg-white/25 outline-none font-sans"
                        />
                      </div>
                      <div className="space-y-1">
                        <input
                          type="tel"
                          required
                          placeholder="Your Phone Number"
                          value={cbPhone}
                          onChange={(e) => setCbPhone(e.target.value)}
                          className="w-full bg-white/10 border border-white/20 rounded-xl p-2.5 text-xs text-white placeholder-white/60 focus:bg-white/25 outline-none font-sans"
                        />
                      </div>
                      <div className="space-y-1">
                        <select
                          value={cbTime}
                          onChange={(e) => setCbTime(e.target.value)}
                          className="w-full bg-teal-900 border border-white/20 rounded-xl p-2 text-xs text-white outline-none"
                        >
                          <option value="As soon as possible">As soon as possible (Within 15 Mins)</option>
                          <option value="Within 1 Hour">Within 1 Hour</option>
                          <option value="In Evening (5:00 PM - 8:00 PM)">Evening (5:00 PM - 8:00 PM)</option>
                          <option value="Tomorrow Morning">Tomorrow Morning</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={cbLoading}
                        className="w-full bg-white text-teal-900 font-bold p-3 rounded-xl hover:bg-slate-100 transition text-xs font-display flex items-center justify-center gap-1.5"
                      >
                        {cbLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                        <span>Request 15-Minute Instant Callback</span>
                      </button>
                    </form>
                  )}

                  <div className="border-t border-white/10 pt-4 space-y-2 text-xs text-teal-100">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-teal-300" />
                      <span>Direct Clinic Access: +1-800-BREATHE</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span>💬 WhatsApp Assist:</span>
                      <a href="https://wa.me/18002732843?text=Hi%20Dr%20Nuthan%20Clinic" target="_blank" className="font-bold underline text-white hover:text-teal-200">
                        Chat on WhatsApp Now
                      </a>
                    </p>
                  </div>
                </div>

                {/* Patient Checklist Card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-xs space-y-3">
                  <h4 className="font-bold uppercase text-slate-700 tracking-wider flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-teal-600" />
                    <span>Your Visit Preparation Guide</span>
                  </h4>
                  <p className="text-slate-500">To help Dr. Nuthan form a perfect breathing mapping at your appointment, please bring:</p>
                  <ul className="space-y-1.5 text-slate-600 font-sans">
                    <li className="flex items-start gap-1">✔️ <span>All active inhaler spacers & pills</span></li>
                    <li className="flex items-start gap-1">✔️ <span>Past chest X-ray scans or lab reports</span></li>
                    <li className="flex items-start gap-1">✔️ <span>Standard Health History document and insurance card</span></li>
                  </ul>
                </div>

              </div>

            </div>
          )}

          {/* --- TAB VIEW 2: AI SYMPTOM ADVISOR --- */}
          {activeTab === "advisor" && (
            <div id="ai-advisor" className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-md space-y-6">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-amber-200">
                    ⚠️ Online Advisory Helper
                  </div>
                  <h3 className="font-display font-black text-2xl text-slate-900">{t("symptomCheckerTitle")}</h3>
                  <p className="text-xs text-slate-500 font-sans">Powered secure AI analytics. Use to safely test risk factors preceding clinical triage.</p>
                </div>
                <div className="shrink-0 bg-teal-50 text-teal-900 text-xs py-2 px-3 rounded-xl border border-teal-100 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Interactive Real-time Assessor</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

                {/* Inputs */}
                <div className="md:col-span-5 space-y-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Type Symptoms & Wheeze Signs:</label>
                    <textarea
                      rows={3}
                      value={aiSymptoms}
                      onChange={(e) => setAiSymptoms(e.target.value)}
                      placeholder="e.g. Coughing with sticky yellow mucus for 10 days, chest feels heavy when climbing up stairs, no fever."
                      className="w-full border rounded-xl p-2.5 text-sm"
                    ></textarea>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Symptoms Duration:</label>
                    <select
                      value={aiDuration}
                      onChange={(e) => setAiDuration(e.target.value)}
                      className="w-full border rounded-xl p-2 text-xs text-slate-800 bg-white"
                    >
                      <option value="1-3 Days">1 to 3 Days</option>
                      <option value="A few days">A few days (~1 week)</option>
                      <option value="More than 3 weeks">More than 3 weeks (Chronic)</option>
                      <option value="Months / Fluctuate monthly">Months (Slowing building up)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Medical History / Past Smoking:</label>
                    <input
                      type="text"
                      value={aiHistory}
                      onChange={(e) => setAiHistory(e.target.value)}
                      placeholder="e.g. Past minor allergies, non-smoker, high BP."
                      className="w-full border rounded-xl p-2 text-xs"
                    />
                  </div>

                  <button
                    onClick={checkSymptoms}
                    disabled={aiLoading || !aiSymptoms}
                    className="w-full bg-teal-600 text-white font-bold p-3 rounded-xl hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 font-display text-sm flex items-center justify-center gap-1.5"
                  >
                    {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 hover:scale-110" />}
                    <span>Assess Pulmonary Risk Level</span>
                  </button>

                  <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 italic block">
                    {t("disclaimerTitle")}: This clinical module uses server-side processing to assist triaging. If your chest tightness represents pain, seek emergency support immediately.
                  </div>
                </div>

                {/* Outputs */}
                <div className="md:col-span-7 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 min-h-[300px]">
                  {aiLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 space-y-3">
                      <RefreshCw className="w-8 h-8 text-teal-600 animate-spin" />
                      <p className="text-sm font-semibold text-slate-600">Analyzing respiratory variables with Gemini AI models...</p>
                      <p className="text-xs text-slate-400">Evaluating wheeziness, infection patterns, and duration triggers</p>
                    </div>
                  ) : aiResult ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Analysis Assessment Outcome:</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-serif font-black ${aiResult.severity.includes("High") ? "bg-red-100 text-red-900 border border-red-300 animate-pulse" :
                          aiResult.severity.includes("Moderate") ? "bg-amber-100 text-amber-900 border border-amber-300" :
                            "bg-emerald-100 text-emerald-950 border border-emerald-300"
                          }`}>
                          🚨 {aiResult.severity}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-bold text-sm text-slate-800">Review Summary:</h4>
                        <p className="text-xs text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border">
                          {aiResult.summary}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-red-800">⚠️ Critical Red Flags to Watch For:</h4>
                        <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
                          {aiResult.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-teal-900">🩺 Recommended Actions:</h4>
                        <ul className="text-xs text-slate-600 space-y-1 pl-4 list-decimal">
                          {aiResult.nextSteps.map((s, idx) => <li key={idx} className="font-medium text-slate-800">{s}</li>)}
                        </ul>
                      </div>

                      <p className="text-[10px] text-slate-400 italic font-sans border-t pt-3">
                        📋 {aiResult.disclaimer}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                      <Wind className="w-12 h-12 text-slate-300 animate-breathe" />
                      <p className="text-sm font-semibold text-slate-500">Your AI Assessment is Ready</p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        Please insert symptom duration, key clinical issues, and medical histories to receive real-time respiratory triaged feedback instantly.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* --- TAB VIEW 3: LAB REPORT EXPLAINER --- */}
          {activeTab === "report" && (
            <div id="ai-report" className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-md space-y-6">

              <div className="space-y-2 border-b pb-4">
                <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">Medical Jargon Demystifier / స్పిరోమెట్రీ మరియు పరీక్షా సహాయ కేంద్రం</span>
                <h3 className="font-display font-black text-2xl text-slate-900">{t("reportExplainerTitle")}</h3>
                <p className="text-xs text-slate-500 font-sans">
                  Paste raw results text from chest scans, PFT tests, and sleep parameters to safely read parsed layperson clarifications.
                </p>
              </div>

              {/* Template quick loader triggers */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-600 block">Select standard clinical template to test explainer:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => loadManualTemplate("Spirometry")}
                    className="bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    📊 PFT Spirometry Sample (Obstructive)
                  </button>
                  <button
                    onClick={() => loadManualTemplate("Sleep Study")}
                    className="bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    🛌 Sleep Study Sample (AHI 24)
                  </button>
                  <button
                    onClick={() => loadManualTemplate("X-Ray")}
                    className="bg-slate-50 text-slate-800 border border-slate-200 hover:bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    🩻 Chest Radiograph Sample (Hyperinflation)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

                {/* Inputs */}
                <div className="md:col-span-5 space-y-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Diagnostic Category:</label>
                    <select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      className="w-full border rounded-xl p-2 text-xs bg-white text-slate-800"
                    >
                      <option>Spirometry (PFT) Report</option>
                      <option>Polysomnography (Sleep Study)</option>
                      <option>Chest X-Ray / CT Scan</option>
                      <option>Allergy Blood / Patch Test</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Paste raw results report details:</label>
                    <textarea
                      rows={5}
                      value={reportText}
                      onChange={(e) => setReportText(e.target.value)}
                      placeholder="Insert copy of medical notes here..."
                      className="w-full border rounded-xl p-2.5 text-xs font-mono"
                    ></textarea>
                  </div>

                  <button
                    onClick={explainReport}
                    disabled={explainerLoading || !reportText}
                    className="w-full bg-teal-600 text-white font-bold p-3 rounded-xl hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 font-display text-sm flex items-center justify-center gap-1.5"
                  >
                    {explainerLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    <span>Demystify Report Findings</span>
                  </button>
                </div>

                {/* Outputs */}
                <div className="md:col-span-7 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 min-h-[340px] space-y-4">
                  {explainerLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-3 text-center">
                      <RefreshCw className="w-8 h-8 text-teal-600 animate-spin" />
                      <p className="text-sm font-semibold text-slate-600">Translating specialized jargon to compassionate context...</p>
                      <p className="text-xs text-slate-400">Converting clinical FEV1 or desaturations indices to simple metrics</p>
                    </div>
                  ) : explainerResult ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Executive Overview:</h4>
                        <p className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border leading-relaxed mt-1">
                          {explainerResult.interpretation}
                        </p>
                      </div>

                      {explainerResult.metricsExplained && explainerResult.metricsExplained.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Jargon Simplified:</h4>
                          <div className="grid grid-cols-1 gap-2">
                            {explainerResult.metricsExplained.map((met, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-slate-100 text-xs">
                                <span className="font-bold text-teal-800 block">🩺 {met.name}</span>
                                <span className="text-slate-600 text-[11px] block mt-0.5">{met.explanation}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {explainerResult.suggestedQuestions && explainerResult.suggestedQuestions.length > 0 && (
                        <div className="space-y-2 bg-teal-50/50 p-3 rounded-xl border border-teal-100">
                          <h4 className="font-bold text-xs text-teal-950 uppercase tracking-wider flex items-center gap-1">
                            <HelpCircle className="w-4 h-4 text-teal-600" />
                            <span>Recommended Questions for Dr. Nuthan:</span>
                          </h4>
                          <ul className="text-xs text-slate-700 space-y-1.5 pl-4 list-decimal font-medium">
                            {explainerResult.suggestedQuestions.map((q, idx) => <li key={idx}>{q}</li>)}
                          </ul>
                        </div>
                      )}

                      <p className="text-[10px] text-slate-400 italic border-t pt-3">
                        📋 {explainerResult.disclaimer}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
                      <FileText className="w-12 h-12 text-slate-300 animate-pulse" />
                      <p className="text-sm font-semibold text-slate-500">Paste your report or click templates above</p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        Our parsing engine deciphers complex indicators (FEV1 predicted % or AHI apneic stops) to restore patient peace of mind instantly.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* --- TAB VIEW 4: SECURE PATIENT LOUNGE --- */}
          {activeTab === "portal" && (
            <div id="patient-portal" className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-md space-y-6">

              <div className="space-y-2 border-b pb-4">
                <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">Secure Lung Records Desk / సురక్షిత రోగి పోర్టల్</span>
                <h3 className="font-display font-black text-2xl text-slate-900">{t("portalTitle")}</h3>
                <p className="text-xs text-slate-500 font-sans">
                  Verify scheduled dates, review medication details, and instantly download patient action plans without waiting.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                {/* Find section */}
                <div className="md:col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">Identify Lung File:</span>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-700 block">Enter Patient Email Address:</label>
                    <input
                      type="email"
                      placeholder="e.g. patient@example.com"
                      value={portalEmail}
                      onChange={(e) => setPortalEmail(e.target.value)}
                      className="w-full border rounded-xl p-2.5 text-xs bg-white"
                    />
                  </div>

                  <button
                    onClick={checkPortalRecords}
                    disabled={!portalEmail}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold p-2.5 text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <span>Retrieve Records</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <p className="text-[10px] text-slate-500 italic block border-b pb-3">
                    Privacy Protection: Record authentication checks email alignment configured in Step 3. Feel safe knowing server storage is fully sandboxed.
                  </p>

                  <div className="pt-2 text-center space-y-2">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">OR EXPLORE HIGH-FIDELITY DEMO:</span>
                    <button
                      onClick={() => {
                        setPortalEmail("kranthi@gmail.com");
                        setPortalSandboxUser(true);
                        setPortalSearched(true);
                        setPortalLookupResult([{
                          id: "NUTHAN-9821",
                          consultationType: "Asthma Consultation & Spirometry Test",
                          patientType: "Chronic Care Management",
                          date: "2026-06-25",
                          timeSlot: "11:30 AM",
                          name: "Kranthi Kumar",
                          phone: "+91 98480 22338",
                          email: "kranthi@gmail.com",
                          symptoms: "Occasional night-time dry cough and wheeziness after walking near Habsiguda.",
                          created_at: new Date().toISOString()
                        }]);
                        speakHelp("Opening Kranthi Kumar's therapeutic airway patient dashboard. Let's inspect the metrics.");
                      }}
                      className="w-full text-xs font-bold bg-gradient-to-r from-teal-800 to-slate-900 hover:from-teal-900 hover:to-black text-white p-2.5 text-center rounded-xl transition shadow flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-teal-300 animate-pulse" />
                      <span>Sandbox: Kranthi Kumar</span>
                    </button>
                    <p className="text-[9px] text-slate-400">Instantly inspect progress logs, active spacer inhalers, & direct chats.</p>
                  </div>
                </div>

                {/* Patient details section */}
                <div className="md:col-span-8 space-y-4 min-h-[300px]">
                  {portalSearched ? (
                    <div>
                      {portalSandboxUser ? (
                        <SandboxWorkspace
                          email={portalEmail || "kranthi@gmail.com"}
                          speakHelp={speakHelp}
                          onDownloadPlan={() => {
                            speakHelp("Standard action plan pdf package downloaded successfully.");
                            alert("Medical Document Download simulated: Registered BreatheEasy_ActionPlan_DrNuthan.pdf! Contains customized dust, humidity, allergies and spirometry schedules.");
                          }}
                        />
                      ) : portalLookupResult.length === 0 ? (
                        <div className="text-center py-12 border border-dashed rounded-2xl bg-amber-50/50 p-6 space-y-3">
                          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
                          <h4 className="font-bold text-sm text-slate-800">No scheduled appointments noticed for "{portalEmail}"</h4>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            Please check if you filled the correct email address, or book a fresh lung consultation in our Booking Desk tab.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 block">✔️ Records Identified successfully</span>

                          {/* Lists */}
                          {portalLookupResult.map((apt) => (
                            <div key={apt.id} className="bg-teal-50/35 border border-teal-100 p-5 rounded-2xl relative space-y-3">
                              <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center bg-white p-3 rounded-lg border border-slate-100">
                                <span className="text-xs font-bold text-teal-800">📋 Action Plan & Prescription Docs:</span>
                                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                                  <button
                                    onClick={() => {
                                      speakHelp("Standard action plan pdf package downloaded successfully.");
                                      alert("Medical Document Download simulated: Registered BreatheEasy_ActionPlan_DrNuthan.pdf! Contains customized dust, humidity, allergies and spirometry schedules.");
                                    }}
                                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-1.5 rounded-md transition flex-grow sm:flex-grow-0"
                                  >
                                    📥 Action Plan
                                  </button>
                                  <button
                                    onClick={() => handleDownloadPatientSummary(apt)}
                                    className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-md transition flex items-center justify-center gap-1.5 flex-grow sm:flex-grow-0"
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>📋 Health Summary PDF</span>
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3 text-xs bg-white p-4 rounded-xl border border-slate-100">
                                <p>🎫 <strong>File Reference:</strong> {apt.id}</p>
                                <p>👤 <strong>Patient:</strong> {apt.name}</p>
                                <p>🗓️ <strong>Date Reserved:</strong> {apt.date}</p>
                                <p>⏱️ <strong>Clock Time:</strong> {apt.timeSlot}</p>
                                <p>🩺 <strong>Care Path:</strong> {apt.consultationType}</p>
                                <p>📞 <strong>Registered Tel:</strong> {apt.phone}</p>
                              </div>

                              <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-[11px] text-amber-900 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse"></span>
                                <span>Appointment is fully active. Follow-up SMS alert dispatches exactly 2 hours prior to start.</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-20 space-y-3">
                      <User className="w-12 h-12 text-slate-300 animate-pulse" />
                      <p className="text-sm font-semibold text-slate-500">Secure Records Desk</p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        Please insert your registered patient email address on the left to verify active appointment queues, access medication files, and download customized breathing pamphlets.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>
      </section>

      {/* --- ABOUT DR. ARIS MD --- */}
      <section id="doctor" className="py-20 px-4 bg-white transition-colors scroll-mt-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Portrait representation with responsive accessibility */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative bg-gradient-to-tr from-teal-50 via-teal-100 to-sky-100 rounded-3xl p-8 border border-teal-200 shadow-md text-center group">
              {/* Doctor Avatar representation */}
              <div className="w-48 h-48 rounded-full bg-white border-4 border-teal-500 shadow-lg mx-auto overflow-hidden relative flex items-center justify-center">
                <Wind className="w-24 h-24 text-teal-600 animate-breathe" />
              </div>

              <div className="mt-6 space-y-1">
                <h3 className="font-display font-black text-2xl text-slate-900">Dr. Nuthan, MD</h3>
                <p className="text-xs text-teal-700 font-bold uppercase tracking-wider">Chief Consultant Pulmonologist</p>
                <p className="text-xs text-slate-400">American College of Chest Physicians Registered Fellow</p>
              </div>

              {/* Patient satisfaction metrics requested */}
              <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t border-teal-400/20 text-xs">
                <div>
                  <span className="block font-bold text-teal-800">15+ Years</span>
                  <span className="text-[11px] text-slate-500">Clinical Focus</span>
                </div>
                <div>
                  <span className="block font-bold text-teal-800">99.4% Rate</span>
                  <span className="text-[11px] text-slate-500">Patient Satisfaction</span>
                </div>
              </div>
            </div>

            {/* Quote block */}
            <div className="p-4 bg-slate-50 rounded-2xl border text-xs italic text-slate-600 border-slate-100 text-center">
              "Helping people breathe comfortably and live healthier lives is not just my clinical specialty—it is my personal mission."
            </div>
          </div>

          {/* Credentials and narrative info */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="text-teal-600 font-bold text-xs uppercase tracking-wider block">{t("aboutDr")}</span>
              <h3 className="font-display font-black text-3xl md:text-4xl text-slate-900">
                Helping You Breath Freely, Day & Night
              </h3>
            </div>

            <div className="text-sm text-slate-600 space-y-4 font-sans leading-relaxed">
              <p>
                Dr. Nuthan chose Pulmonology after witnessing how respiratory ailments like asthma and sleep apnea significantly exhaust patient life satisfaction. He is passionate about looking beyond standard scans and understanding everyday domestic triggers (dust allergens, occupational stress, sleep environments) to solve core issues.
              </p>
              <p>
                Under his leadership, Dr. Nuthan Respiratory Clinic has received recognized awards for patient accessibility and outsized recovery loops, pioneering customized spirometry testing structures right within central healing modules.
              </p>
            </div>

            {/* Academic block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="space-y-2">
                <h4 className="font-display font-bold text-teal-900 flex items-center gap-1.5">
                  <GraduationCap className="w-5 h-5" />
                  <span>Education & Credentials</span>
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 font-sans">
                  <li>🎓 MD in Pulmonology — RIMS, Manipur</li>
                  <li>🎓 FCCP — Fellow, American College of Chest Physicians</li>
                  <li>🎓 Sleep Specialist Fellowship — National Sleep Center</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-bold text-teal-900 flex items-center gap-1.5">
                  <Award className="w-5 h-5" />
                  <span>Memberships & Awards</span>
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 font-sans">
                  <li>🎖️ Active Member — European Respiratory Society</li>
                  <li>🎖️ Best Young Pulmonologist Medal (2020)</li>
                  <li>🎖️ Principal Chair for Asthma Airway Studies</li>
                </ul>
              </div>
            </div>

            <div className="pt-4">
              <a
                href="#booking"
                className="inline-flex items-center gap-2 bg-teal-600 text-white font-bold font-display text-sm px-6 py-3 rounded-xl hover:bg-teal-700 transition shadow-md"
              >
                <span>Consult Dr. Nuthan Directly</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>
      </section>

      {/* --- CLINICAL SERVICES VIEW --- */}
      <section id="services" className="py-16 px-4 bg-slate-50 transition-colors border-t border-slate-100 scroll-mt-6">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">Excellence in Chest Care</span>
            <h2 className="font-display font-black text-3xl md:text-4xl text-slate-900">
              {t("servicesTitle")}
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              Providing holistic pathways from in-clinic diagnosis to long-term prevention protocols. Click a card to expand common therapeutic FAQs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CLINIC_SERVICES.map((s) => {
              const ServiceIcon = s.icon;
              return (
                <div
                  key={s.id}
                  id={`service-${s.id}`}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <ServiceIcon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-slate-900">{s.title}</h3>
                    <p className="text-xs text-slate-500 font-sans leading-relaxed">{s.shortDesc}</p>
                    <p className="text-xs text-slate-600 p-3 bg-teal-50/20 rounded-xl leading-relaxed">{s.longDesc}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-50 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Service FAQs:</span>
                    <div className="space-y-1.5">
                      {s.faqList.map((f, idx) => (
                        <div key={idx} className="bg-slate-50 p-2.5 rounded-lg text-[11px]">
                          <span className="font-semibold text-slate-900 block">Q: {f.q}</span>
                          <span className="text-slate-500 block mt-0.5">A: {f.a}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setConsultationType(s.title);
                        setActiveTab("booking");
                        setBookingStep(1);
                        document.getElementById("booking-box")?.scrollIntoView({ behavior: "smooth" });
                        speakHelp(`Appointment type configured to ${s.title}`);
                      }}
                      className="w-full mt-2 bg-teal-600 hover:bg-teal-700 hover:scale-[1.01] transition-all text-white font-bold py-2 text-xs rounded-lg"
                    >
                      Book for {s.title}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* --- PATIENT STORY TESTIMONIALS --- */}
      <section className="py-20 px-4 bg-white transition-colors scroll-mt-6 border-b border-slate-100">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">Stories of Restored Vitality / రోగి విజయ సంకల్పం</span>
            <h2 className="font-display font-black text-3xl md:text-4xl text-slate-900">
              {t("testimonialsTitle")}
            </h2>
            <p className="text-slate-600">
              Read how specialized breathing controllers and home-sleep solutions empowered our patients to walk further and sleep deeper.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PATIENT_TESTIMONIALS.map((test) => (
              <div key={test.id} className="p-6 bg-teal-50/10 border border-teal-50 hover:bg-teal-50/30 transition-all rounded-2xl flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className="text-amber-400 text-sm">★</span>
                    ))}
                  </div>
                  <h4 className="font-display font-bold text-sm text-teal-900">"{test.experience}"</h4>
                  <p className="text-xs text-slate-600 font-sans leading-relaxed italic">
                    "{test.journey}"
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-4 border-t border-teal-500/10 mt-6 md:mt-8">
                  <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-black flex items-center justify-center text-xs">
                    {test.name[0]}
                  </div>
                  <div>
                    <span className="block font-bold text-xs text-slate-800">{test.name}</span>
                    <span className="text-[10px] text-slate-400">{test.location} — {test.condition}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Lobby wait stats requested */}
          <div className="max-w-4xl mx-auto bg-slate-50 p-6 rounded-2xl border border-slate-200/60 text-center grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
            <div>
              <span className="block font-bold text-teal-800 text-base">Average Lobby Wait</span>
              <span className="text-slate-500 mt-0.5 block">&lt; 12 Minutes</span>
            </div>
            <div>
              <span className="block font-bold text-teal-800 text-base">Follow-up Success</span>
              <span className="text-slate-500 mt-0.5 block">98.2% Airway Stability</span>
            </div>
            <div>
              <span className="block font-bold text-teal-800 text-base">Affiliations Verified</span>
              <span className="text-slate-500 mt-0.5 block">Apollo Specialists Certified</span>
            </div>
          </div>

        </div>
      </section>

      {/* --- EDUCATION & HEALTH RESOURCE CENTER --- */}
      <section id="education" className="py-16 px-4 bg-slate-50 transition-colors scroll-mt-6 border-b border-slate-100">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs">Respiratory Knowledge Portal</span>
            <h2 className="font-display font-black text-3xl md:text-4xl text-slate-900">
              {t("educationTitle")}
            </h2>
            <p className="text-slate-600">
              Enhance your understanding of diagnostics, airway metrics, and triggers. Content written and verified by Dr. Nuthan.
            </p>
          </div>

          {/* Search bar & filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-100 max-w-3xl mx-auto">
            <div className="relative w-full sm:w-2/3">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search lung articles (e.g., FEV1, Snoring, Asthma)..."
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border rounded-lg focus:border-teal-500 outline-none"
              />
            </div>

            <div className="flex gap-1.5 w-full sm:w-auto overflow-x-auto select-none sm:overflow-visible">
              {["All", "Diagnostics", "Sleep Disorders", "Airway Allergies"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${selectedCategory === cat ? "bg-teal-600 text-white shadow-sm" : "hover:bg-slate-100 text-slate-600"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Articles list */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {filteredArticles.map((art) => (
              <div key={art.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">{art.category}</span>
                    <span className="text-slate-400">{art.readTime}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 leading-snug">{art.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">{art.summary}</p>
                </div>

                <div className="pt-4 border-t border-slate-50 space-y-3">
                  {/* Doctor verified tip */}
                  <div className="bg-amber-50/50 p-2.5 rounded-lg text-[10px] text-amber-900 leading-relaxed border border-amber-100">
                    <strong>💡 Dr. Nuthan's Care Advice:</strong> {art.tips[0]}
                  </div>

                  {/* Expansion reader */}
                  <button
                    onClick={() => {
                      speakHelp(`Reading article on ${art.title}`);
                      alert(`Verified Medical Article: \n\n${art.title}\n\n${art.content}`);
                    }}
                    className="text-xs text-teal-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Read Verified Document →</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* --- REASSURING EMERGENCY GUIDE SECTION --- */}
      <section id="emergency-guide" className="py-16 px-4 bg-rose-900 text-white transition-all scroll-mt-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">

          <div className="md:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-200 block">🛑 Lifeline Triaging</span>
            <h2 className="font-display font-black text-3xl">
              {t("quickActionTitle")}
            </h2>
            <p className="text-sm text-rose-100 leading-relaxed font-sans max-w-3xl">
              Severe breath deprivation requires immediate focused steps. Follow these core procedures immediately while emergency specialists are travelling to your location:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-black/20 p-5 rounded-2xl border border-white/10">
              <p>🪑 <strong>1. Stay Elevated:</strong> Sit directly upward in a steady chair. Do not lie down; gravity compresses chest airways.</p>
              <p>🚶 <strong>2. Slow Down (Pursed Lips):</strong> Breathe in static nose loops, and blow out gently through pursed lips like cooling soup.</p>
              <p>💨 <strong>3. Emergency Rescue:</strong> Administer 2 to 4 puffs of your rescue bronchodilator spacer if accessible.</p>
              <p>📱 <strong>4. Dial Directly:</strong> Contact dispatchers immediately if blue shadows appear on lips.</p>
            </div>
          </div>

          <div className="md:col-span-4 bg-black/20 border border-white/10 p-6 rounded-2xl space-y-4 text-center">
            <AlertCircle className="w-12 h-12 text-rose-300 mx-auto animate-pulse" />
            <span className="font-display font-extrabold text-sm block">Urgently Need Help?</span>

            <div className="space-y-1">
              <a
                href="tel:911"
                className="block bg-white text-rose-950 font-black p-3 rounded-xl text-sm transition-all hover:bg-slate-50"
              >
                🚨 Dial Local Emergency
              </a>
              <span className="text-[10px] text-rose-200 font-mono block">or click clinic desk helpline below:</span>
              <a
                href="tel:+18002732843"
                className="block text-white hover:underline text-xs font-semibold"
              >
                📞 Clinic Registry: +1-800-BREATHE
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* --- CONTACT, LOCATION AND DIRECTIONS --- */}
      <section className="py-20 px-4 bg-white transition-colors scroll-mt-6 select-none">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-teal-600 font-bold text-xs uppercase tracking-wider block">{t("contactTitle")}</span>
              <h3 className="font-display font-black text-3xl text-slate-900">
                Easy Accessibility for Elderly Patients
              </h3>
            </div>

            <p className="text-sm text-slate-500 font-sans leading-relaxed">
              Dr. Nuthan's clinic is specifically situated at Habsiguda, Hyderabad, designed with zero-stair elevator bays, wide lobby entryways, and dedicated valet drop-offs to accommodate wheelchairs and oxygen carts comfortably.
            </p>

            <div className="space-y-4 text-xs font-sans text-slate-700 bg-slate-50 p-5 rounded-2xl border">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Clinic Address:</strong>
                  <span>Plot no.8, Road no.6, Habsiguda, Hyderabad, Telangana.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t pt-3">
                <Clock className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Clinic Operational Hours:</strong>
                  <span>Monday - Saturday Morning: <strong>9:00 AM - 1:00 PM</strong></span>
                  <span className="block mt-0.5">Monday - Saturday Evening: <strong>5:00 PM - 8:00 PM</strong></span>
                  <span className="text-xs text-red-600 block block-italic font-bold mt-1">Closed on Sundays / అత్యవసర సేవలు మినహా ఆదివారం క్లినిక్ మూసివేయబడుతుంది.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t pt-3">
                <Accessibility className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Transit & Parking Instructions:</strong>
                  <span>🚍 Bus Access: Metro line Station 4 or Bus Stop Apex Arena is directly 50m away.</span>
                  <span className="block mt-0.5">🚗 Parking: Dedicated basement level 1 and level 2 car parking space with wide medical bays and direct lift support.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive lookalike Google Map visualization */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative border border-slate-200 rounded-3xl overflow-hidden shadow-sm bg-teal-50/20 max-w-2xl mx-auto h-[320px] flex flex-col justify-between">

              {/* Graphic map grid indicator */}
              <div className="p-8 text-center space-y-3 my-auto">
                <MapPin className="w-10 h-10 text-teal-700 mx-auto animate-bounce" />
                <h4 className="font-display font-bold text-slate-900">Dr. Nuthan Respiratory Clinic Location Map</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Plot no.8, Road no.6, Habsiguda, Hyderabad, Telangana. Parking spaces, patient elevators, and wheelchair assistance ramps are fully active.
                </p>
                <button
                  onClick={() => {
                    speakHelp("Simulating standard Google Maps directions link.");
                    window.open("https://maps.google.com", "_blank");
                  }}
                  className="bg-teal-600 text-white text-xs font-bold font-display px-4 py-2 rounded-lg hover:bg-teal-700 transition inline-block shadow-md"
                >
                  🚀 Fetch Google Maps Navigation Directions
                </button>
              </div>

              {/* accessibility notice */}
              <div className="bg-teal-800 text-white py-2 px-4 text-xs font-sans text-center">
                🛡️ WCAG ADA Compliant Facility: Fully accessibility-checked.
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* --- CHAT CO-PILOT FLOATING WIDGET --- */}
      <div className="fixed bottom-6 right-6 z-50">
        {isChatOpen ? (
          <div className="w-80 md:w-96 h-[460px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col justify-between overflow-hidden animate-fade-in">

            {/* Header */}
            <div className="bg-teal-700 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-teal-200 animate-breathe" />
                <div>
                  <h4 className="font-display font-bold text-sm tracking-tight">{t("chatTitle")}</h4>
                  <span className="text-[10px] text-teal-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>Support Desk Online</span>
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Message window */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 font-sans text-xs">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${msg.role === "user" ? "bg-teal-600 text-white" : "bg-white text-slate-800 border shadow-sm"
                    }`}>
                    {msg.message}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-slate-500 border p-3 rounded-2xl flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Preparing compassionate review...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input area */}
            <div className="p-3 border-t bg-white flex gap-2">
              <input
                type="text"
                placeholder="Ask about asthma triggers, hours, fees..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendChatMessage();
                }}
                className="flex-1 border rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none"
              />
              <button
                onClick={sendChatMessage}
                disabled={!chatInput.trim() || chatLoading}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center transition disabled:bg-slate-100 disabled:text-slate-400"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>

          </div>
        ) : (
          <button
            onClick={() => {
              setIsChatOpen(true);
              speakHelp("Copilot chat assistance open. Please enter any respiratory queries.");
            }}
            id="chat-trigger-btn"
            className="bg-teal-600 text-white font-bold px-4 py-3 rounded-full shadow-2xl hover:bg-teal-700 hover:scale-105 transition-all flex items-center gap-2 border-2 border-white"
          >
            <MessageSquare className="w-5 h-5 animate-pulse" />
            <span className="text-xs font-display hidden sm:inline">Ask Copilot</span>
          </button>
        )}
      </div>

      {/* --- FOOTER STATEMENT --- */}
      <footer className={`py-12 border-t px-4 transition-colors ${highContrast ? "bg-black border-white text-white" : "bg-slate-900 text-slate-400 border-slate-800"
        }`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs font-sans">

          <div className="space-y-3">
            <h4 className="font-display font-extrabold text-sm text-teal-300">Dr. Nuthan Respiratory Clinic</h4>
            <p className="leading-relaxed">
              Serving Habsiguda, Hyderabad, Telangana and global teleconsultation pathways with premium clinical diagnostics and respiratory support.
            </p>
            <p className="text-[10px] text-slate-500">
              © 2026 Dr. Nuthan Clinic. All rights reserved. Registered MD, Chest Specialist.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-extrabold text-sm text-teal-300">Patient Resources</h4>
            <div className="flex flex-col gap-1.5 underline">
              <a href="#booking" className="hover:text-teal-200">Online Slot Coordinator</a>
              <a href="#services" className="hover:text-teal-200 font-sans">PFT (Spirometry) Details</a>
              <a href="#education" className="hover:text-teal-200">Patient Education Hub Map</a>
              <a href="#emergency-guide" className="hover:text-amber-300 font-sans font-bold text-amber-200">Emergency Actions Guide</a>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-extrabold text-sm text-teal-300">Clinical Affiliations</h4>
            <p className="leading-relaxed">
              Dr. Nuthan Respiratory Care is fully certified under national clinical registries, in partnering with American Thoracic Society standards.
            </p>
            <p className="text-[10px] text-slate-500 font-mono">
              Site Version: 2.1.0 ADA (WCAG) AAA Accessible Format
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
