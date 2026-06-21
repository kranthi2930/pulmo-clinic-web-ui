import React, { useState } from "react";
import { 
  Check, Heart, Wind, MessageSquare, FileText, Sparkles, AlertCircle, ChevronRight, Play 
} from "lucide-react";
import { generateHealthSummaryHtml, PatientSummaryData } from "../utils/reportGenerator";

interface SandboxProps {
  email: string;
  speakHelp: (text: string) => void;
  onDownloadPlan: () => void;
}

export default function SandboxWorkspace({ email, speakHelp, onDownloadPlan }: SandboxProps) {
  // Checklist State
  const [spacerDone, setSpacerDone] = useState(true);
  const [diaphragmDone, setDiaphragmDone] = useState(false);
  const [salineDone, setSalineDone] = useState(false);
  const [peakFlowDone, setPeakFlowDone] = useState(true);

  // Chat/Notes sending state
  const [userMessages, setUserMessages] = useState<Array<{ sender: string; time: string; text: string }>>([
    { 
      sender: "Dr. Nuthan", 
      time: "Jun 18, 12:45 PM", 
      text: "Excellent progress, Kranthi! Your Spirometry peak flow grew to 470 L/min, and your FEV1% is now 84%, showing your airway restriction has dramatically cleared up. Continue your daily preventive Budesonide. We will re-test lung diffusion in our Habsiguda clinic next quarter." 
    },
    { 
      sender: "Kranthi (You)", 
      time: "Jun 18, 12:50 PM", 
      text: "Thank you, doctor! Using the spacer made a massive difference. Getting zero throat soreness now." 
    }
  ]);
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setUserMessages([
      ...userMessages,
      {
        sender: "Kranthi (You)",
        time: "Just Now",
        text: newMessage
      }
    ]);
    setNewMessage("");
    speakHelp("Message sent safely to Dr. Nuthan's electronic desk.");
  };

  const handleDownloadSummary = () => {
    const patientData: PatientSummaryData = {
      id: "NUTHAN-9821",
      name: "Kranthi Kumar",
      email: email,
      phone: "+91 98480 22338",
      age: 34,
      location: "Habsiguda, Hyderabad, Telangana",
      consultationType: "Asthma Consultation & Spirometry Test",
      date: "2026-06-25",
      timeSlot: "11:30 AM",
      symptoms: "Occasional night-time dry cough and wheeziness after walking near Habsiguda chourapasta.",
      fev1Trend: [
        { date: "Jan 15", value: 62, fvc: 72, notes: "Triggered daily near Habsiguda flyover construction; severe nocturnal dry cough fits." },
        { date: "Feb 28", value: 68, fvc: 75, notes: "Mild relief; initiated daily preventive Budesonide respicaps with spacer guide." },
        { date: "Apr 10", value: 75, fvc: 78, notes: "Excellent improvement; wheezing diminished, evening dry throat under humid climate." },
        { date: "Jun 18", value: 84, fvc: 85, notes: "Optimal ventilation levels; airway restriction completely cleared. Resumed morning walks." }
      ],
      medications: [
        { name: "Budesonide Respicap", type: "Daily Controller", dose: "200 mcg — 2 Puffs Daily", schedule: "1 puff morning & 1 puff night with active spacer", status: "84 doses remaining" },
        { name: "Formoterol + Salbutamol", type: "Rescue Reliever", dose: "6 mcg — 1 Puff as needed", schedule: "Use during tight dry symptoms or flyover dust spikes", status: "12 DOSES LEFT (LOW LOGS)" }
      ],
      checklistStatus: {
        spacer: spacerDone,
        diaphragm: diaphragmDone,
        saline: salineDone,
        peakFlow: peakFlowDone,
        completionPercentage: completionPercentage
      }
    };

    const htmlContent = generateHealthSummaryHtml(patientData);
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BreatheEasy_Health_Summary_Kranthi_Kumar.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    speakHelp("Downloaded Kranthi Kumar's formatted clinical health summary. Open the downloaded file to view or print as a PDF.");
    alert("Clinical Health Summary report downloaded successfully: BreatheEasy_Health_Summary_Kranthi_Kumar.html! This contains your comprehensive appointment trends and longitudinal spirometry graph, ready to print to PDF.");
  };

  // Checklist Calculations
  const totalTasks = 4;
  const completedCount = 
    (spacerDone ? 1 : 0) + 
    (diaphragmDone ? 1 : 0) + 
    (salineDone ? 1 : 0) + 
    (peakFlowDone ? 1 : 0);
  const completionPercentage = Math.round((completedCount / totalTasks) * 100);

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      
      {/* Patient header card */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-900 text-white p-5 rounded-2xl border border-teal-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="bg-teal-100 text-teal-900 border border-teal-200 text-[9px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider inline-block mb-1.5">
            📋 Verified Patient Record
          </span>
          <h4 className="font-display font-black text-xl flex items-center gap-2">
            <span>Kranthi Kumar</span>
            <span className="text-xs bg-teal-700 text-teal-250 px-2 py-0.5 rounded-md font-mono">ID: NUTHAN-9821</span>
          </h4>
          <p className="text-xs text-teal-100 mt-1">
            Registered Email: <span className="font-mono text-white">{email}</span> • Age: 34 • Location: Habsiguda, Hyderabad
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={onDownloadPlan}
            className="bg-teal-700 hover:bg-teal-600 text-white border border-teal-600/40 font-bold px-4 py-2 text-xs rounded-xl flex items-center gap-1.5 transition shadow-sm"
          >
            <span>📥 Download Action Plan PDF</span>
          </button>

          <button
            onClick={handleDownloadSummary}
            className="bg-white hover:bg-slate-50 text-teal-950 font-bold px-4 py-2 text-xs rounded-xl flex items-center gap-1.5 transition shadow-sm border border-slate-200"
          >
            <FileText className="w-3.5 h-3.5 text-teal-600" />
            <span>📋 Download Health Summary PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN - SPIROMETRY GRAPH & PRESCRIPTIONS: COLS 7 */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Spirometry graph widget */}
          <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-inner space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-teal-400 font-mono">Longitudinal Lung Capacity Progress</h5>
                <h4 className="font-display font-bold text-sm text-white">Spirometry FEV1% & FVC% Trends (Airway Obstruction Recovery)</h4>
              </div>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-mono py-0.5 px-2 rounded">
                Verified Labs
              </span>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="relative pt-2">
              <svg viewBox="0 0 500 220" className="w-full h-auto" style={{ minHeight: "150px" }}>
                {/* Horizontal Grid lines */}
                <line x1="40" y1="30" x2="460" y2="30" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <text x="15" y="34" fill="#64748b" className="text-[9px] font-mono">100%</text>

                <line x1="40" y1="70" x2="460" y2="70" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <text x="15" y="74" fill="#64748b" className="text-[9px] font-mono">80%</text>

                <line x1="40" y1="110" x2="460" y2="110" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <text x="15" y="114" fill="#64748b" className="text-[9px] font-mono">60%</text>

                <line x1="40" y1="150" x2="460" y2="150" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
                <text x="15" y="154" fill="#64748b" className="text-[9px] font-mono">40%</text>

                <line x1="40" y1="180" x2="460" y2="180" stroke="#475569" strokeWidth="1" />
                <text x="15" y="184" fill="#64748b" className="text-[9px] font-mono">20%</text>

                {/* X Axis Date labels */}
                <text x="60" y="200" fill="#94a3b8" className="text-[10px] font-bold text-center">Jan 15</text>
                <text x="180" y="200" fill="#94a3b8" className="text-[10px] font-bold text-center">Feb 28</text>
                <text x="300" y="200" fill="#94a3b8" className="text-[10px] font-bold text-center">Apr 10</text>
                <text x="420" y="200" fill="#94a3b8" className="text-[10px] font-bold text-center">Jun 18 (Today)</text>

                {/* AREA UNDER CURVE gradients (FEV1) */}
                <path 
                  d="M 60 180 L 60 121.2 L 180 106.8 L 300 90 L 420 68.4 L 420 180 Z" 
                  fill="url(#fevArea)" 
                  opacity="0.12" 
                />

                {/* Chart Line 1: FEV1% (TEAL) */}
                <path 
                  d="M 60 121.2 L 180 106.8 L 300 90 L 420 68.4" 
                  fill="none" 
                  stroke="#2dd4bf" 
                  strokeWidth="3.5" 
                  strokeLinecap="round"
                />

                {/* Chart Line 2: FVC% (EMERALD) */}
                <path 
                  d="M 60 102 L 180 92.4 L 300 80.4 L 420 66" 
                  fill="none" 
                  stroke="#34d399" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                  strokeDasharray="4,2"
                />

                {/* Legend gradients */}
                <defs>
                  <linearGradient id="fevArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Node Circles (FEV1%) */}
                <circle cx="60" cy="121.2" r="6" fill="#0f172a" stroke="#2dd4bf" strokeWidth="2.5" />
                <text x="54" y="112" fill="#2dd4bf" className="text-[10px] font-mono font-bold">62%</text>

                <circle cx="180" cy="106.8" r="6" fill="#0f172a" stroke="#2dd4bf" strokeWidth="2.5" />
                <text x="174" y="98" fill="#2dd4bf" className="text-[10px] font-mono font-bold">68%</text>

                <circle cx="300" cy="90" r="6" fill="#0f172a" stroke="#2dd4bf" strokeWidth="2.5" />
                <text x="294" y="81" fill="#2dd4bf" className="text-[10px] font-mono font-bold">75%</text>

                <circle cx="420" cy="68.4" r="7" fill="#2dd4bf" stroke="#0f172a" strokeWidth="2" className="animate-pulse" />
                <text x="414" y="58" fill="#5eead4" className="text-[11px] font-mono font-black">84%</text>

                {/* Node Circles (FVC%) */}
                <circle cx="60" cy="102" r="4.5" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
                <circle cx="180" cy="92.4" r="4.5" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
                <circle cx="300" cy="80.4" r="4.5" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
                <circle cx="420" cy="66" r="4.5" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
                <text x="430" y="70" fill="#34d399" className="text-[9px] font-mono">85% FVC</text>
              </svg>
            </div>

            {/* Chart Legend */}
            <div className="flex items-center justify-center gap-6 pt-2 text-xs border-t border-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-1 bg-[#2dd4bf] rounded-full inline-block"></span>
                <span>FEV1 (Forced Expiratory Volume in 1 sec - Goal: &gt;80%)</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-1 border-b border-dashed border-[#34d399] inline-block"></span>
                <span>FVC (Total Forced Vital Capacity - Goal: &gt;80%)</span>
              </span>
            </div>
            
            <p className="text-[10.5px] text-slate-400 text-center italic">
              ⭐ Clinician Insight: FEV1 improved by 22% over 5 months. Indicates significant reversal of the obstructive asthma flare in Habsiguda.
            </p>
          </div>

          {/* Active spacer prescription wallet */}
          <div className="space-y-3.5">
            <h5 className="text-xs font-extrabold uppercase tracking-widest text-teal-800 block">💳 Dynamic spacer & Controller medication wallet</h5>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Preventive Budesonide */}
              <div className="p-4 bg-teal-50/20 border border-teal-100 rounded-2xl relative flex flex-col justify-between">
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-[8.5px] font-black uppercase px-2 py-0.5 rounded-full inline-block mb-1.5">
                    Daily Controller (పోషణ ఔషధం)
                  </span>
                  <h5 className="font-bold text-sm text-slate-800">Budesonide Respicap (Steroidal)</h5>
                  <p className="text-xs text-slate-500 font-serif mt-1">Dose: 200 mcg inhaler — 2 Puffs Daily</p>
                  <p className="text-[11px] text-teal-800 mt-2">🕒 Schedule: 1 puff morning & 1 puff night. Inhale using customized spacer, then wash mouth cleanly to prevent dry sour hoarseness.</p>
                </div>

                <div className="mt-4 pt-3 border-t border-teal-100/40 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-[10px] text-slate-600 font-bold">84 doses remaining</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Refill in 40 days</span>
                </div>
              </div>

              {/* Rescue Formoterol with urgent refill alert */}
              <div className="p-4 bg-amber-50/25 border border-amber-200/80 rounded-2xl relative flex flex-col justify-between">
                <div>
                  <span className="bg-amber-100 text-amber-950 text-[8.5px] font-black uppercase px-2 py-0.5 rounded-full inline-block mb-1.5 animate-pulse">
                    ⚠️ Rescue Reliever (అత్యవసర సహాయం)
                  </span>
                  <h5 className="font-bold text-sm text-slate-800">Formoterol + Salbutamol</h5>
                  <p className="text-xs text-slate-500 font-serif mt-1">Dose: 6 mcg — 1 Puff as needed</p>
                  <p className="text-[11px] text-amber-900 mt-2">⚠️ Trigger: Only use when experiencing acute chest tightness, heavy dust dyspnea, or wheezing fits.</p>
                </div>

                <div className="mt-4 pt-3 border-t border-amber-100/40 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                    <span className="text-[10px] text-red-700 font-extrabold font-mono">12 DOSES LEFT - LOW LOGS!</span>
                  </div>
                  <button 
                    onClick={() => {
                      alert("Refill request dispatches to Habsiguda Local Pharmacy network safely (BreatheEasy Rx synchronized). Notification dispatches to your cellular phone.");
                      speakHelp("Synchronized automatic prescription refill request with Habsiguda pharmaceuticals.");
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold p-1 text-[9px] rounded"
                  >
                    🚀 Refill Rx
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - DAILY LOG CHECKLIST & CLINIC CHAT: COLS 5 */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Daily self-care checklist */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase tracking-wider text-teal-800 font-mono">Therapy compliance dashboard</span>
              <h4 className="font-display font-bold text-sm text-slate-800">Kranthi's Daily Respiratory Checklist</h4>
            </div>

            {/* Checklist progress bar */}
            <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-500">Therapy completion matching metrics:</span>
                <strong className="text-teal-600 font-mono">{completionPercentage}%</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-teal-600 h-full transition-all duration-400"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Checklist checkbox loops */}
            <div className="space-y-3 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer bg-white p-2.5 rounded-xl border hover:border-teal-300 transition-colors">
                <input 
                  type="checkbox" 
                  checked={spacerDone}
                  onChange={(e) => {
                    setSpacerDone(e.target.checked);
                    speakHelp(e.target.checked ? "Checked controller spacer dose complete." : "Unchecked spacer dose.");
                  }}
                  className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Airway Spacer dosage used</p>
                  <p className="text-[10px] text-slate-500">200mcg Budesonide taken with spacer; throat rinsed.</p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer bg-white p-2.5 rounded-xl border hover:border-teal-300 transition-colors">
                <input 
                  type="checkbox" 
                  checked={diaphragmDone}
                  onChange={(e) => {
                    setDiaphragmDone(e.target.checked);
                    speakHelp(e.target.checked ? "Checked diaphragmatic lung exercises completed." : "Unchecked diaphragmatic exercise.");
                  }}
                  className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Diaphragm Rehabilitation (🧘 10 mins)</p>
                  <p className="text-[10px] text-slate-500">Conducted belly-rising and pursed-lip air cycles.</p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer bg-white p-2.5 rounded-xl border hover:border-teal-300 transition-colors">
                <input 
                  type="checkbox" 
                  checked={salineDone}
                  onChange={(e) => {
                    setSalineDone(e.target.checked);
                    speakHelp(e.target.checked ? "Completed bedtime saline nasal passage rinse." : "Unchecked saline wash.");
                  }}
                  className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Saline Nasal passage flush (rhinitis care)</p>
                  <p className="text-[10px] text-slate-500">Sweeps allergens before bedtime to block throat drip cough triggers.</p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer bg-white p-2.5 rounded-xl border hover:border-teal-300 transition-colors">
                <input 
                  type="checkbox" 
                  checked={peakFlowDone}
                  onChange={(e) => {
                    setPeakFlowDone(e.target.checked);
                    speakHelp(e.target.checked ? "Recorded peak respiratory flow metrics." : "Unchecked peak flow.");
                  }}
                  className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Peak flow scale calculation</p>
                  <p className="text-[10px] text-slate-500">Calculated peak respiratory flow above 460 L/min today.</p>
                </div>
              </label>
            </div>
          </div>

          {/* Secure clinic chat notes */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-3.5 flex flex-col justify-between min-h-[250px]">
            <div className="space-y-1 border-b pb-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-teal-800 font-mono">Secure Telehealth Communication</h5>
              <h4 className="font-display font-black text-xs text-slate-950 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                <span>Conversations: Dr. Nuthan (MD)</span>
              </h4>
            </div>

            {/* Chat threads layout */}
            <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1 text-xs">
              {userMessages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`p-2.5 rounded-xl space-y-1 ${
                    msg.sender.includes("Dr") ? "bg-teal-50/40 border border-teal-100 text-slate-800 self-start" : "bg-slate-150/70 border border-slate-200 text-slate-800 self-end"
                  }`}
                >
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400">
                    <span>{msg.sender}</span>
                    <span>{msg.time}</span>
                  </div>
                  <p className="leading-relaxed text-[11px] text-slate-700">{msg.text}</p>
                </div>
              ))}
            </div>

            {/* Message input */}
            <form onSubmit={handleSendMessage} className="flex gap-1.5 pt-2 border-t">
              <input 
                type="text" 
                placeholder="Ask Dr. Nuthan about spacer adjustments..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-grow border rounded-xl px-2.5 py-1.5 text-xs bg-slate-50 focus:bg-white"
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-3 py-1.5 text-xs rounded-xl"
              >
                Send
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
