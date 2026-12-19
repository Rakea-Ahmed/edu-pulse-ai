"use client";

import { CheckCircle2, XCircle } from "lucide-react";

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

interface QuizSectionProps {
  quiz: QuizQuestion[];
  selectedAnswers: Record<number, string>;
  onSelectAnswer: (questionIndex: number, option: string) => void;
  correctCount: number;
}

export default function QuizSection({
  quiz,
  selectedAnswers,
  onSelectAnswer,
  correctCount,
}: QuizSectionProps) {
  if (quiz.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-indigo-400">
          Practice Quiz (1 Attempt per Question)
        </h2>
        <span className="text-sm font-semibold text-emerald-400">
          Score: {correctCount} / {quiz.length}
        </span>
      </div>

      {quiz.map((q, idx) => {
        const chosen = selectedAnswers[idx];
        const hasAnswered = chosen !== undefined;

        return (
          <div
            key={idx}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
          >
            <p className="font-medium text-lg">
              {idx + 1}. {q.question}
            </p>
            <div className="grid gap-2">
              {q.options.map((opt) => {
                const isChosen = chosen === opt;
                const isTrueAnswer = opt === q.answer;

                let buttonStyle =
                  "bg-slate-950 border-slate-800 hover:border-slate-600";

                if (hasAnswered) {
                  if (isTrueAnswer) {
                    buttonStyle =
                      "bg-emerald-950/70 border-emerald-500 text-emerald-300";
                  } else if (isChosen && !isTrueAnswer) {
                    buttonStyle =
                      "bg-rose-950/70 border-rose-500 text-rose-300";
                  } else {
                    buttonStyle =
                      "bg-slate-950/40 border-slate-800/50 text-slate-500";
                  }
                }

                return (
                  <button
                    key={opt}
                    disabled={hasAnswered}
                    onClick={() => onSelectAnswer(idx, opt)}
                    className={`text-left p-3 rounded-lg border transition flex items-center justify-between disabled:cursor-default ${buttonStyle}`}
                  >
                    <span>{opt}</span>
                    {hasAnswered && isTrueAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    )}
                    {hasAnswered && isChosen && !isTrueAnswer && (
                      <XCircle className="w-5 h-5 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}