"use client";

import { useState, useEffect, useCallback } from "react";
import { BookOpen, Sparkles, Award, Flame, CalendarCheck, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AuthForm from "@/components/AuthForm";
import QuizSection, { QuizQuestion } from "@/components/QuizSection";
import StudentDashboard, { StudyLog } from "@/components/StudentDashboard";

export default function EduPulseHome() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>("");
  const [authChecking, setAuthChecking] = useState(true);
  const [view, setView] = useState<"study" | "dashboard">("study");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [checkedIn, setCheckedIn] = useState(false);
  const [history, setHistory] = useState<StudyLog[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setUserEmail(user?.email ?? null);
      setStudentName(user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student");
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setUserEmail(user?.email ?? null);
      setStudentName(user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student");
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchHistory = useCallback(async () => {
    if (!userEmail) return;
    const { data } = await supabase
      .from("study_logs")
      .select("*")
      .eq("user_email", userEmail)
      .order("created_at", { ascending: false })
      .limit(15);
    if (data) setHistory(data);
  }, [userEmail]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  if (authChecking) return <div className="min-h-screen bg-slate-950" />;
  if (!userEmail) return <AuthForm />;

  const correctCount = quiz.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const handleCheckIn = async () => {
    if (checkedIn) return;
    setCheckedIn(true);
    await supabase.from("study_logs").insert([
      {
        user_email: userEmail,
        topic: "Daily Study Session Check-In",
        summary: "Logged daily self-study session.",
        score: "Checked In",
      },
    ]);
    fetchHistory();
  };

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
      if (!res.ok) {
        alert(data.error || "Failed to generate study guide.");
        return;
      }

      if (data.summary) {
        setSummary(data.summary);
        const topicTitle = notes.trim().slice(0, 45) + (notes.length > 45 ? "..." : "");
        await supabase.from("study_logs").insert([
          { user_email: userEmail, topic: topicTitle, summary: data.summary, score: "AI Study Guide" },
        ]);
        fetchHistory();
      }
      if (data.quiz) setQuiz(data.quiz);
    } catch {
      alert("Something went wrong generating your quiz.");
    } finally {
      setLoading(false);
    }
  };

  const checkInCount = history.filter((h) => h.score === "Checked In").length;
  const studySessionCount = history.filter((h) => h.score !== "Checked In").length;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2 text-indigo-400">
              <BookOpen className="w-8 h-8" /> EduPulse AI
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Welcome back, <span className="font-semibold text-white">{studentName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-slate-900 border border-slate-800 p-1 rounded-lg flex text-xs font-medium">
              <button
                onClick={() => setView("study")}
                className={`px-3 py-1.5 rounded-md transition ${
                  view === "study" ? "bg-indigo-600 text-white" : "text-slate-400"
                }`}
              >
                Study Workspace
              </button>
              <button
                onClick={() => setView("dashboard")}
                className={`px-3 py-1.5 rounded-md transition ${
                  view === "dashboard" ? "bg-indigo-600 text-white" : "text-slate-400"
                }`}
              >
                Student Dashboard
              </button>
            </div>

            <button
              onClick={handleCheckIn}
              className={`px-3.5 py-2 rounded-lg font-medium text-xs transition ${
                checkedIn
                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
              }`}
            >
              {checkedIn ? "✓ Studied Today" : "Daily Check-In"}
            </button>

            <button
              onClick={() => supabase.auth.signOut()}
              title="Sign Out"
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <CalendarCheck className="w-6 h-6 text-indigo-400" />
            <div>
              <p className="text-xs text-slate-400">Study Check-Ins</p>
              <p className="text-xl font-bold">{checkInCount} Days</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <Award className="w-6 h-6 text-emerald-400" />
            <div>
              <p className="text-xs text-slate-400">Latest Quiz Score</p>
              <p className="text-xl font-bold">
                {quiz.length > 0 ? `${correctCount} / ${quiz.length}` : "Ready"}
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <Flame className="w-6 h-6 text-amber-400" />
            <div>
              <p className="text-xs text-slate-400">Topics Mastered</p>
              <p className="text-xl font-bold">{studySessionCount} Guides</p>
            </div>
          </div>
        </section>

        {view === "dashboard" ? (
          <StudentDashboard history={history} />
        ) : (
          <>
            <section className="space-y-4">
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paste your lecture notes to generate a clear summary and 1-click practice quiz..."
                className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleGenerate}
                disabled={loading || !notes.trim()}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold transition"
              >
                <Sparkles className="w-5 h-5" />
                {loading ? "Generating & Saving..." : "Generate Summary & Quiz"}
              </button>
            </section>

            {summary && (
              <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2">
                <h2 className="text-lg font-semibold text-indigo-400">Key Summary</h2>
                <p className="text-slate-300 leading-relaxed">{summary}</p>
              </section>
            )}

            <QuizSection
              quiz={quiz}
              selectedAnswers={selectedAnswers}
              onSelectAnswer={(idx, opt) =>
                setSelectedAnswers((prev) => ({ ...prev, [idx]: opt }))
              }
              correctCount={correctCount}
            />
          </>
        )}
      </div>
    </main>
  );
}
