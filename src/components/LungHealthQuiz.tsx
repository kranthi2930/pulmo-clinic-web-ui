import React, { useState } from "react";
import { Sparkles, ArrowRight, HelpCircle, RefreshCw } from "lucide-react";

interface QuizProps {
  speakHelp: (text: string) => void;
}

export default function LungHealthQuiz({ speakHelp }: QuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);

  const QUESTIONS = [
    {
      txt: "How frequently do you experience sudden, stubborn coughing fits in Hyderabad?",
      options: [
        { label: "Seldom / Practically never", penalty: 0 },
        { label: "Occasionally, mostly around dusty junctions or cold foods", penalty: 15 },
        { label: "Constantly, including dry hacking coughing that wakes me up", penalty: 25 },
      ]
    },
    {
      txt: "What describes your physical breathing exertion when climbing 2 flights of stairs?",
      options: [
        { label: "Completely healthy; I can talk normally at the top", penalty: 0 },
        { label: "Lightness or slight wheezing; I have to breathe through my mouth", penalty: 15 },
        { label: "Severe air hunger; I must stop mid-landing to recover breath", penalty: 30 },
      ]
    },
    {
      txt: "What are your sleeping rest coordinates? Do you wake up choking or mouth-breathing?",
      options: [
        { label: "Sleep soundly, waking up fully fresh-chested", penalty: 0 },
        { label: "Occasional dry throat, moderate snoring, minor fatigue", penalty: 15 },
        { label: "Wake up gasping/choking, heavy snoring, high morning drowsiness", penalty: 25 },
      ]
    },
    {
      txt: "How often are you exposed to active traffic, metro sweep, or construct dust in Habsiguda?",
      options: [
        { label: "Rarely; most of my days are quiet, filtered indoors", penalty: 0 },
        { label: "Moderate; during my daily office commutes and shopping intervals", penalty: 10 },
        { label: "Extreme; I reside/work right next to heavy active road expansions", penalty: 20 },
      ]
    }
  ];

  const handleSelectOption = (penalty: number) => {
    const updatedAnswers = [...answers, penalty];
    setAnswers(updatedAnswers);

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      speakHelp(`Moving to question ${currentQuestion + 2}`);
    } else {
      setQuizFinished(true);
      const totalPoints = updatedAnswers.reduce((a, b) => a + b, 0);
      const finalScore = Math.max(0, 100 - totalPoints);
      speakHelp(`Pulmonary check completed. Your estimated Lung Wellbeing Score is ${finalScore} percent.`);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setQuizFinished(false);
    speakHelp("Restarted lung capacity health index quiz checklist.");
  };

  const totalPoints = answers.reduce((a, b) => a + b, 0);
  const finalScore = Math.max(0, 100 - totalPoints);

  return (
    <div className="w-full">
      {!quizFinished ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-800 p-2.5 rounded-xl border border-slate-705/30">
            <span className="text-xs text-slate-300 font-mono">
              Question {currentQuestion + 1} of {QUESTIONS.length}
            </span>
            <div className="w-32 bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-teal-400 h-full transition-all duration-300"
                style={{ width: `${((currentQuestion) / QUESTIONS.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <h4 className="font-display font-bold text-base md:text-lg text-teal-100 flex items-start gap-2">
            <HelpCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <span>{QUESTIONS[currentQuestion].txt}</span>
          </h4>

          <div className="grid grid-cols-1 gap-2.5 pt-2">
            {QUESTIONS[currentQuestion].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectOption(opt.penalty)}
                className="w-full text-left bg-slate-800 hover:bg-teal-900/40 p-4 rounded-xl border border-slate-700 hover:border-teal-550 transition-all text-sm flex items-center justify-between group"
              >
                <span>{opt.label}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-all text-xs bg-teal-600 text-white px-2 py-0.5 rounded-full font-mono font-bold">
                  Select →
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Circular Indicator output - cols 4 */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-800 rounded-2xl border border-slate-700 text-center space-y-2">
            <span className="text-xs text-slate-300 uppercase tracking-widest font-mono">Wellbeing Index</span>
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Outer radial curve placeholder */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="72" cy="72" r="64" stroke="#1e293b" strokeWidth="10" fill="transparent" />
                <circle 
                  cx="72" 
                  cy="72" 
                  r="64" 
                  stroke={finalScore >= 80 ? "#10b981" : finalScore >= 55 ? "#f59e0b" : "#ef4444"} 
                  strokeWidth="10" 
                  fill="transparent" 
                  strokeDasharray="402"
                  strokeDashoffset={402 - (402 * finalScore) / 100}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black font-mono tracking-tight">{finalScore}%</span>
                <span className="text-[10px] uppercase font-bold text-slate-300">Lung Score</span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase ${
              finalScore >= 80 ? "bg-emerald-900/50 text-emerald-250 border border-emerald-800" :
              finalScore >= 55 ? "bg-amber-900/50 text-amber-250 border border-amber-800" :
              "bg-red-900/50 text-red-250 border border-red-800 animate-pulse"
            }`}>
              {finalScore >= 80 ? "Healthy Capacity" : finalScore >= 55 ? "Airway Obstruction Risk" : "Attention Required"}
            </span>
          </div>

          {/* Results breakdown & next steps - cols 8 */}
          <div className="md:col-span-8 space-y-4">
            <div className="space-y-1.5">
              <h4 className="text-teal-200 font-bold text-base uppercase font-display">Pulmonary Health report analysis:</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {finalScore >= 80 && "Your self-reported results show healthy respiratory coordinates. Keep practicing active breathing paces. If you visit dusty construction segments in Habsiguda Hyderabad, proceed with standard face mask protection."}
                {finalScore >= 55 && finalScore < 80 && "We noticed symptoms suggesting early airway inflammation or mild bronchial obstruction. This often manifests during seasonal humidity shifts in Telangana. Using the proper spacer technique for active controller inhalers provides significant relief."}
                {finalScore < 55 && "Critical: Restless sleeping coordinates paired with high traffic dust exposure have notably compromised your respiratory comfort. We suggest avoiding long walks next to active busy flyovers and organizing a clinical Spirometry (PFT) test."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-800 p-3 rounded-xl border border-slate-700/60 font-sans">
              <p>🫁 <strong>Asthma risk factors:</strong> {finalScore >= 80 ? "Satisfactory" : finalScore >= 55 ? "Elevated Alert" : "High Severity"}</p>
              <p>💤 <strong>Sleep apnea signs:</strong> {answers[2] >= 25 ? "High warning" : answers[2] > 0 ? "Mild warning" : "Absent"}</p>
              <p>🏗️ <strong>Ambient dust threat:</strong> {answers[3] >= 20 ? "Severe exposure" : "Contained"}</p>
              <p>📋 <strong>Action Plan status:</strong> Recommended to establish</p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => {
                  const el = document.getElementById("booking-box") || document.getElementById("interactive-hub-tabs");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all"
              >
                <span>Book Spirometry (PFT) Test Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              
              <button
                onClick={handleReset}
                className="bg-slate-755 hover:bg-slate-700 text-slate-300 font-medium text-xs py-2.5 px-3.5 rounded-xl border border-slate-700 flex items-center gap-1 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Test Again</span>
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
