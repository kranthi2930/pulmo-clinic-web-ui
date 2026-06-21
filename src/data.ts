import { 
  Activity, Wind, Brain, ShieldAlert, Heart, Info, ClipboardList, BedDouble, AlertTriangle, FileText, HelpCircle, GraduationCap, Microscope, Shield, Award 
} from "lucide-react";

export interface ConcernCard {
  id: string;
  title: string;
  sub: string;
  symptoms: string[];
  reassurance: string;
  icon: any;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  icon: any;
  faqList: { q: string; a: string }[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  condition: string;
  rating: number;
  experience: string;
  journey: string;
  avatarSeed: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  tips: string[];
}

export const USER_CONCERNS: ConcernCard[] = [
  {
    id: "shortness-of-breath",
    title: "Shortness of Breath",
    sub: "Dyspnea / Air Hunger",
    symptoms: ["Difficulty catching breath", "Tightness during exertion", "Feeling of suffocation"],
    reassurance: "Dr. Nuthan will gently test your lung airflow (Spirometry) and build a highly customized strategy so you can get active again with pure comfort.",
    icon: Wind,
  },
  {
    id: "persistent-cough",
    title: "Persistent Cough",
    sub: "Cough lasting > 3-4 weeks",
    symptoms: ["Dry tickle", "Chronic phlegm", "Waking up at night coughing"],
    reassurance: "A long-lasting cough is your body communicating. Dr. Nuthan identifies environmental triggers, silent acid reflux, or early airway twitchiness with empathetic diagnostic tools.",
    icon: Activity,
  },
  {
    id: "asthma-symptoms",
    title: "Asthma Symptoms",
    sub: "Wheezing & Tightness",
    symptoms: ["Whistling noise when breathing", "Fluctuating tightness", "Exercise triggers"],
    reassurance: "Asthma is highly treatable. We don't just write prescriptions; we provide digital mapping of triggers and personalized action plans so you feel safe and free.",
    icon: Heart,
  },
  {
    id: "sleep-apnea",
    title: "Sleep Apnea & Snoring",
    sub: "Restless Night issues",
    symptoms: ["Loud snoring", "Choking in sleep", "Morning headaches / Fatigued mornings"],
    reassurance: "Your body heals when it sleeps. We specialize in comfortable, non-invasive sleep evaluations (Polysomnography) to restore your energy and long-term heart security.",
    icon: BedDouble,
  },
  {
    id: "chest-tightness",
    title: "Chest Tightness",
    sub: "Pressure in lungs",
    symptoms: ["Heaviness with weather changes", "Discomfort during deep breaths", "Allergy flare-ups"],
    reassurance: "Pressure or congestion can stem from bronchial spasming. Let us run simple, comforting tests to rule out serious elements and expand your breath.",
    icon: ClipboardList,
  },
  {
    id: "lung-infections",
    title: "Lung Infections",
    sub: "Pneumonia / Bronchitis",
    symptoms: ["Fever with cold mucus", "Post-viral respiratory lag", "Weakness"],
    reassurance: "Recovering from respiratory infections takes professional guidance. We clear airways, eliminate lingering pathology, and build powerful immune resiliency.",
    icon: ShieldAlert,
  },
];

export const CLINIC_SERVICES: ServiceItem[] = [
  {
    id: "asthma-management",
    title: "Asthma Management",
    shortDesc: "Complete pediatric and adult asthma action plans, allergy triggers evaluation, and rescue-to-controller optimization.",
    longDesc: "We don't just treat attacks; we manage triggers. Our asthma program integrates lung capacity tracking, dynamic inhaler technique feedback, and actionable trigger avoidance mapping for lasting peace of mind.",
    icon: Heart,
    faqList: [
      { q: "What's the difference between a rescue inhaler and controller?", a: "A rescue inhaler instantly dilates airways during emergencies, while controllers are daily preventive medicine to eliminate swelling entirely so attacks never occur." },
      { q: "Can pediatric asthma be cured?", a: "Children often grow out of asthma as their airways enlarge, but outstanding management is required during early years to protect lung tissue integrity." }
    ],
  },
  {
    id: "copd-treatment",
    title: "COPD Treatment",
    shortDesc: "Holistic care for Emphysema and Chronic Bronchitis, focusing on symptom reduction and quality-of-life recovery.",
    longDesc: "COPD demands clinical rigor and heavy empathy. We restore physical tolerance through optimized medication, targeted home breathing devices, and active pulmonary rehabilitation advice.",
    icon: Wind,
    faqList: [
      { q: "Is lung damage from COPD reversible?", a: "While the structural changes aren't fully reversible, we can dramatically clear symptoms, prevent sudden flare-ups (exacerbations), and restore active mobility." }
    ],
  },
  {
    id: "pft",
    title: "Pulmonology Function Testing (PFT)",
    shortDesc: "Comprehensive lung volume checks, Spirometry, DLCO, and resting oxygen transfer metrics.",
    longDesc: "Our in-clinic PFT lab is designed to feel calm and easy. Using state-of-the-art diagnostic sensors, we precisely map how much air your lungs hold and how fast you can push it out.",
    icon: Activity,
    faqList: [
      { q: "Does the spirometry test hurt?", a: "Not at all. You will simply be guided to take deep breaths and blow into a disposable, entirely sterile tube. It's safe for elderly and young children." }
    ],
  },
  {
    id: "sleep-apnea-eval",
    title: "Sleep Apnea Evaluation",
    shortDesc: "Diagnostic home sleep studies and expert CPAP/BiPAP titration and airway comfort adjustments.",
    longDesc: "Obstructive Sleep Apnea can increase high blood pressure and cardiac risks. We offer simplified, comfortable home monitors and guidance to make CPAP therapy completely comfortable.",
    icon: BedDouble,
    faqList: [
      { q: "Do I have to sleep in a laboratory setting?", a: "We prioritize home sleep testing. You get a small, non-invasive wrist-band monitor to wear overnight in your own comfortable bed." }
    ],
  },
  {
    id: "bronchoscopy",
    title: "Bronchoscopy",
    shortDesc: "Safe, minimally invasive visual mapping of windpipes and airways under gentle sedation.",
    longDesc: "Used when standard chest scans need high-fidelity confirmation. Dr. Nuthan evaluates tissue, extracts samples, or clears stubborn plugs using thin, modern, flexible fiber-optic scopes.",
    icon: Microscope,
    faqList: [
      { q: "Is bronchoscopy painful?", a: "No. You will receive targeted throat numbing spray and a gentle, fast-acting sedative. The majority of patients do not remember the procedural minutes." }
    ],
  },
  {
    id: "allergy-respiratory",
    title: "Allergy & Respiratory Care",
    shortDesc: "Allergy testing, modern localized immunotherapy, and chronic rhinosinusitis solutions.",
    longDesc: "We address the connected airway from nose to lungs. We isolate environmental triggers and implement advanced target therapies so allergy season feels like any other peaceful week.",
    icon: Shield,
    faqList: [
      { q: "How long does immunotherapy take to work?", a: "Most patients witness significant relief in the first 3 to 6 months of allergy desensitization, with long-term stability built over 2 to 3 years." }
    ],
  },
];

export const PATIENT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    name: "Ramanathan Swamy",
    location: "Hyderabad",
    condition: "Severe Chronic COPD",
    rating: 5,
    experience: "I couldn't walk 20 steps without sitting down. In three months, Dr. Nuthan turned my life around.",
    journey: "Dr. Nuthan adjusted my inhaler combinations and coached me through pulmonary exercise loops. Last week, I walked my granddaughter to the park without carrying my rescue bottle. His patience and warm smile gave me my freedom back.",
    avatarSeed: "swamy",
  },
  {
    id: "test-2",
    name: "Shalini Sharma",
    location: "New Delhi",
    condition: "Severe Adult Asthma",
    rating: 5,
    experience: "Emergency room visits were a monthly nightmare. Now, my asthma is totally under control.",
    journey: "Other doctors just added more steroids. Dr. Nuthan took 45 minutes on my first session, found my specific humidity triggers, and adjusted a gentle preventive controller. I haven't needed the ER in 14 months. Truly a lifesaver.",
    avatarSeed: "shalini",
  },
  {
    id: "test-3",
    name: "Anand Verma",
    location: "Secunderabad",
    condition: "Severe Sleep Apnea",
    rating: 5,
    experience: "I slept 9 hours but woke up exhausted. Today, my concentration and blood pressure are perfect.",
    journey: "The home sleep study device Dr. Nuthan selected was simple to wear. He calibrated my CPAP settings patiently over three Zoom sessions so it didn't irritate my nose. I finally wake up with a quiet mind and abundant physical energy.",
    avatarSeed: "anand",
  },
];

export const EDUCATION_ARTICLES: ArticleItem[] = [
  {
    id: "art-1",
    title: "Understanding Lung Function (Spirometry): What Do the Percentages Mean?",
    category: "Diagnostics",
    readTime: "4 min read",
    summary: "FEV1, FVC, and obstructive patterns demystified. Learn what your numbers translate to in daily energy.",
    content: `When patients look at their Spirometry reports, words like 'Forced Expiratory Volume' and '80% predicted' can feel incredibly confusing. Your lungs operate like bellows. Let's break down the two main codes:
    
    1. FVC (Forced Vital Capacity): This is the absolute largest amount of air you can breathe out after filling your lungs to maximum.
    2. FEV1 (Forced Expiratory Volume in 1 Second): The volume of air you can forcefully expel in the first second. 
    
    In healthy adults, the ratio (FEV1/FVC) is usually above 75-80%. If your ratio is lower, it simply tells Dr. Nuthan that your bronchial air pipes are experiencing some narrowing (obstructive pattern). This narrowing reacts beautifully to target medication!`,
    tips: [
      "Always take deep, slow breaths before starting your spirometry test.",
      "Avoid using relief inhalers 4-6 hours prior to testing unless medically required.",
      "A percentage rise of 12% after a bronchodilator puff highlights highly responsive airways."
    ]
  },
  {
    id: "art-2",
    title: "Demystifying Silent Sleep Apnea: Is snoring quietly hurting your heart?",
    category: "Sleep Disorders",
    readTime: "5 min read",
    summary: "Why persistent daytime sleepiness is not just stress, but your heart demanding more oxygen.",
    content: `Snoring is more than a bedtime annoyance—it is often a signal of airway collapse. Obstructive Sleep Apnea (OSA) occurs when muscles at the back of your throat relax, sealing your windpipe for 10-30 seconds at a time.
    
    When this happens, your brain undergoes mini-alarms to restart your breathing. This sends adrenaline levels spiking, preventing deep restorative REM stages and causing morning fatigue or high blood pressure. Correcting this with customized dental splints or light CPAP systems transforms longevity and heart strength.`,
    tips: [
      "Try side-sleeping: sleeping on your back gravity-pulls throat muscles.",
      "Limit sedating elements prior to bedtime as they over-relax the nasal airways.",
      "Consult our team if your partner notices breathing stops or gasps."
    ]
  },
  {
    id: "art-3",
    title: "The Airway Connection: How seasonal pollen flares asthma, and how to stop it.",
    category: "Airway Allergies",
    readTime: "3 min read",
    summary: "Practical guidance from Dr. Nuthan to seal clean indoor environments during extreme pollen seasons.",
    content: `Allergic asthma is the most common asthma trigger. When you breathe pollen or dust, an over-active immune cell response causes the muscles surrounding your bronchi to tighten up (bronchospasms).
    
    By controlling nasal allergies first (using doctor-guided sprays and saline rinses), we block the allergy cascade before it ever travels down into your chest, reducing the need for emergency inhalers.`,
    tips: [
      "Keep windows closed during early morning dry hours when pollen counts peak.",
      "Invest in an affordable HEPA indoor air filter for your bedroom.",
      "Change clothing after spending physical hours outdoors to avoid allergen transfer."
    ]
  }
];

export const EDUCATION_VIDEOS = [
  {
    title: "How to Correctly Use a Metered-Dose Inhaler (MDI)",
    duration: "3:40",
    summary: "Dr. Nuthan demonstrates the spacer technique for ensuring medication reaches your airways, not just your throat.",
    url_tag: "https://www.youtube.com/embed/test1"
  },
  {
    title: "Understanding Diaphragmatic Breathing exercises",
    duration: "4:15",
    summary: "Breathe with your belly, not your shoulders. A comforting sequence to ease asthma anxiety instantly.",
    url_tag: "https://www.youtube.com/embed/test2"
  }
];

export const CLINIC_FAQS = [
  {
    category: "Appointments & Fees",
    faqs: [
      { q: "Do I need a doctor referral to see Dr. Nuthan?", a: "No. You can book an appointment directly through this online portal. If you have past referral letters or clinical files, you can upload them inside our Patient Portal." },
      { q: "What is your typical clinic wait time?", a: "By scheduling appointments cleanly in 30-minute intervals through this platform, our average lobby wait time is kept under 12 minutes." }
    ]
  },
  {
    category: "Clinical Procedures",
    faqs: [
      { q: "Are tests done on the same day as my consultation?", a: "Yes. General testing like Spirometry, allergy skin tests, and pulse oxygen mapping can be conducted comfortably right in our clinic during your scheduled visit." },
      { q: "How do I download my prescriptions afterwards?", a: "Once Dr. Nuthan completes your consultation, your verified electronic prescriptions and PFT charts are uploaded to our Secure Patient Portal block for instant download." }
    ]
  }
];
