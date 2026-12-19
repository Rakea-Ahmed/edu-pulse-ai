"use client";

import { useState } from "react";
import { BookOpen, Sparkles, CheckCircle2, XCircle } from "lucide-react";

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

export default function EduPulseHome() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [checkedIn, setCheckedIn] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setSummary("");
    setQuiz([]);
    setSelectedAnswers({});

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (data.summary) setSummary(data.summary);
      if (data.quiz) setQuiz(data.quiz);
    } catch {
      alert("Something went wrong generating your quiz.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header & Attendance Check-In */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2 text-indigo-400">
              <BookOpen className="w-8 h-8" /> EduPulse AI
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Smart Study Assistant, Quiz Generator & Session Check-In
            </p>
          </div>
          <button
            onClick={() => setCheckedIn(true)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition ${
              checkedIn
                ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {checkedIn ? "✓ Checked In Today" : "Quick Session Check-In"}
          </button>
        </header>

        {/* Notes Input */}
        <section className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">
            Paste your lecture notes or topic summary below:
          </label>
          <textarea
            rows={5}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste notes here (e.g., Photosynthesis is the process used by plants to convert light energy into chemical energy...)"
            className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4 text-slate-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !notes.trim()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold transition"
          >
            <Sparkles className="w-5 h-5" />
            {loading ? "Generating Study Guide..." : "Generate Summary & Quiz"}
          </button>
        </section>

        {/* AI Summary Output */}
        {summary && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
            <h2 className="text-lg font-semibold text-indigo-400">Key Summary</h2>
            <p className="text-slate-300 leading-relaxed">{summary}</p>
          </section>
        )}

        {/* Interactive Quiz Output */}
        {quiz.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-semibold text-indigo-400">Practice Quiz</h2>
            {quiz.map((q, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
              >
                <p className="font-medium text-lg">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt) => {
                    const isSelected = selectedAnswers[idx] === opt;
                    const isCorrect = opt === q.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [idx]: opt }))
                        }
                        className={`text-left p-3 rounded-lg border transition flex items-center justify-between ${
                          isSelected
                            ? isCorrect
                              ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                              : "bg-rose-950/60 border-rose-500 text-rose-300"
                            : "bg-slate-950 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <span>{opt}</span>
                        {isSelected &&
                          (isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400" />
                          ))}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
