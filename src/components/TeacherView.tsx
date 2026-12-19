"use client";

export interface StudyLog {
  id: string;
  topic: string;
  summary: string;
  score?: string;
  created_at: string;
}

export default function TeacherView({ history }: { history: StudyLog[] }) {
  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-indigo-400">
          Classroom Activity & Attendance Log
        </h2>
        <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full">
          Live Supabase Sync
        </span>
      </div>
      <p className="text-sm text-slate-400">
        Real-time overview of student attendance check-ins and AI-assisted study topics.
      </p>
      <div className="divide-y divide-slate-800">
        {history.map((item) => (
          <div key={item.id} className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-slate-200">{item.topic}</p>
              <p className="text-xs text-slate-400">
                {new Date(item.created_at).toLocaleString()}
              </p>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-md font-medium ${
                item.score === "Checked In"
                  ? "bg-emerald-950 text-emerald-400 border border-emerald-700/40"
                  : "bg-indigo-950 text-indigo-300 border border-indigo-700/40"
              }`}
            >
              {item.score || "Study Log"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}