import { useState } from "react";

interface Assessment {
  id: number;
  title: string;
  type: "mcq" | "coding";
  module: string;
  duration: string;
  questions: number;
  score: number | null;
  status: "completed" | "available" | "locked";
  date?: string;
}

const assessments: Assessment[] = [
  {
    id: 1, title: "Java Fundamentals Quiz", type: "mcq", module: "Java Basics",
    duration: "20 min", questions: 20, score: 90, status: "completed", date: "July 5",
  },
  {
    id: 2, title: "OOP Concepts Test", type: "mcq", module: "Java Basics",
    duration: "15 min", questions: 15, score: 80, status: "completed", date: "July 8",
  },
  {
    id: 3, title: "REST API Challenge", type: "coding", module: "APIs & REST",
    duration: "45 min", questions: 3, score: 75, status: "completed", date: "July 12",
  },
  {
    id: 4, title: "Spring Boot MCQ", type: "mcq", module: "Spring Boot",
    duration: "25 min", questions: 25, score: null, status: "available",
  },
  {
    id: 5, title: "Build a REST Controller", type: "coding", module: "Spring Boot",
    duration: "60 min", questions: 2, score: null, status: "available",
  },
  {
    id: 6, title: "Database & JPA Quiz", type: "mcq", module: "Databases",
    duration: "20 min", questions: 20, score: null, status: "locked",
  },
];

// Sample MCQ for live quiz
const sampleMCQ = [
  {
    q: "Which annotation marks a class as a Spring REST controller?",
    options: ["@Controller", "@RestController", "@Service", "@Component"],
    answer: 1,
  },
  {
    q: "Which HTTP method is idempotent?",
    options: ["POST", "PATCH", "GET", "None"],
    answer: 2,
  },
  {
    q: "What does JPA stand for?",
    options: ["Java Persistence API", "Java Program API", "Java Process API", "Java Port API"],
    answer: 0,
  },
];

export default function Assessments() {
  const [activeTest, setActiveTest] = useState<Assessment | null>(null);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [finished, setFinished] = useState(false);

  const completed = assessments.filter((a) => a.status === "completed");
  const avgScore =
    Math.round(
      completed.filter((a) => a.score !== null).reduce((s, a) => s + (a.score ?? 0), 0) /
        completed.length
    );

  const startTest = (a: Assessment) => {
    if (a.status !== "available") return;
    setActiveTest(a);
    setStep(0);
    setSelected(null);
    setAnswers([null, null, null]);
    setFinished(false);
  };

  const handleAnswer = () => {
    const next = [...answers];
    next[step] = selected;
    setAnswers(next);
    if (step < sampleMCQ.length - 1) {
      setStep(step + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const correctCount = answers.filter((a, i) => a === sampleMCQ[i]?.answer).length;
  const quizScore = Math.round((correctCount / sampleMCQ.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Assessments</h1>
        <p className="text-slate-400 mt-1 text-sm">MCQ tests, coding challenges & your scores</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Tests Taken", value: completed.length, color: "text-indigo-400" },
          { label: "Average Score", value: `${avgScore}%`, color: "text-green-400" },
          { label: "Available", value: assessments.filter((a) => a.status === "available").length, color: "text-yellow-400" },
          { label: "Locked", value: assessments.filter((a) => a.status === "locked").length, color: "text-slate-400" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Assessment list */}
      <div className="space-y-3">
        {assessments.map((a) => (
          <div
            key={a.id}
            className={`bg-slate-800/60 border rounded-xl p-4 flex items-center justify-between gap-4 transition-all ${
              a.status === "locked" ? "border-slate-700/50 opacity-60" : "border-slate-700"
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  a.type === "mcq" ? "bg-indigo-500/20" : "bg-green-500/20"
                }`}
              >
                {a.type === "mcq" ? "🧠" : "💻"}
              </div>
              <div>
                <p className="text-white font-medium text-sm">{a.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">
                  {a.module} · {a.questions} {a.type === "mcq" ? "questions" : "problems"} · {a.duration}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {a.status === "completed" && a.score !== null && (
                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${
                      a.score >= 80 ? "text-green-400" : a.score >= 60 ? "text-yellow-400" : "text-red-400"
                    }`}
                  >
                    {a.score}%
                  </p>
                  <p className="text-slate-500 text-xs">{a.date}</p>
                </div>
              )}
              {a.status === "available" && (
                <button
                  onClick={() => startTest(a)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Start Test
                </button>
              )}
              {a.status === "locked" && (
                <span className="text-slate-500 text-lg">🔒</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Live MCQ Modal */}
      {activeTest && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !finished && setActiveTest(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {!finished ? (
              <>
                <div className="flex justify-between items-center mb-5">
                  <p className="text-indigo-400 text-sm font-medium">{activeTest.title}</p>
                  <p className="text-slate-400 text-sm">
                    {step + 1}/{sampleMCQ.length}
                  </p>
                </div>

                {/* Progress */}
                <div className="h-1.5 bg-slate-700 rounded-full mb-6 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${((step + 1) / sampleMCQ.length) * 100}%` }}
                  />
                </div>

                <p className="text-white font-medium text-base mb-5">{sampleMCQ[step].q}</p>

                <div className="space-y-2 mb-6">
                  {sampleMCQ[step].options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setSelected(i)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                        selected === i
                          ? "border-indigo-500 bg-indigo-500/20 text-white"
                          : "border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </button>
                  ))}
                </div>

                <button
                  disabled={selected === null}
                  onClick={handleAnswer}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors"
                >
                  {step < sampleMCQ.length - 1 ? "Next Question" : "Submit"}
                </button>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-5xl mb-2">{quizScore >= 70 ? "🎉" : "📚"}</div>
                <h2 className="text-white font-bold text-xl">
                  {quizScore >= 70 ? "Great job!" : "Keep practicing!"}
                </h2>
                <p className="text-slate-400">
                  You scored {correctCount} out of {sampleMCQ.length} correct
                </p>
                <p className={`text-4xl font-bold ${quizScore >= 80 ? "text-green-400" : quizScore >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                  {quizScore}%
                </p>
                <button
                  onClick={() => setActiveTest(null)}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors mt-2"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}