import { useState, useEffect } from "react";

type AssessmentStatus = "completed" | "available" | "locked";

interface Assessment {
  assessmentId: number;
  title: string;
  type: "mcq" | "coding";
  module: string;
  duration: string;
  questions: number;
  score: number | null;
  status: AssessmentStatus;
  date?: string;
}

// Sample MCQ used for the live quiz modal (same across all courses for now)
const sampleMCQ = [
  {
    q: "Which keyword is used to define a function in Python?",
    options: ["func", "def", "function", "define"],
    answer: 1,
  },
  {
    q: "What does HTTP stand for?",
    options: ["HyperText Transfer Protocol", "High Transfer Text Process", "Hyper Transfer Text Protocol", "None"],
    answer: 0,
  },
  {
    q: "Which data structure uses LIFO order?",
    options: ["Queue", "Array", "Stack", "Linked List"],
    answer: 2,
  },
];

export default function Assessments({ activeCourse }: { activeCourse: string }) {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTest, setActiveTest] = useState<Assessment | null>(null);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [finished, setFinished] = useState(false);

  const fetchAssessments = (token: string, course: string) => {
    fetch(`http://localhost:5000/dashboard/assessments?course=${course}`, {
      headers: { Authorization: token },
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAssessments(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading assessments:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !activeCourse) { setLoading(false); return; }
    setLoading(true);
    fetchAssessments(token, activeCourse);
  }, [activeCourse]);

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

  const submitScore = () => {
    if (!activeTest) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    const correctCount = answers.filter((a, i) => a === sampleMCQ[i]?.answer).length;
    const score = Math.round((correctCount / sampleMCQ.length) * 100);

    fetch("http://localhost:5000/dashboard/assessments/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({ courseSlug: activeCourse, assessmentId: activeTest.assessmentId, score }),
    })
      .then(() => {
        fetchAssessments(token, activeCourse);
        setActiveTest(null);
      })
      .catch((err) => console.error("Error submitting score:", err));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completed = assessments.filter((a) => a.status === "completed");
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((s, a) => s + (a.score ?? 0), 0) / completed.length)
    : 0;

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
          { label: "Average Score", value: completed.length > 0 ? `${avgScore}%` : "—", color: "text-green-400" },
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
      {assessments.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-10 text-center">
          <p className="text-3xl mb-2">🧠</p>
          <p className="text-slate-400 text-sm">No assessments found. Complete onboarding to see your tests.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => (
            <div
              key={a.assessmentId}
              className={`bg-slate-800/60 border rounded-xl p-4 flex items-center justify-between gap-4 transition-all ${
                a.status === "locked" ? "border-slate-700/50 opacity-60" : "border-slate-700"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  a.type === "mcq" ? "bg-indigo-500/20" : "bg-green-500/20"
                }`}>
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
                    <p className={`text-lg font-bold ${
                      a.score >= 80 ? "text-green-400" : a.score >= 60 ? "text-yellow-400" : "text-red-400"
                    }`}>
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
                {a.status === "locked" && <span className="text-slate-500 text-lg">🔒</span>}
              </div>
            </div>
          ))}
        </div>
      )}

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
                  <p className="text-slate-400 text-sm">{step + 1}/{sampleMCQ.length}</p>
                </div>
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
                  onClick={submitScore}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors mt-2"
                >
                  Save Score & Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}