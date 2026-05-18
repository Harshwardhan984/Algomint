import { useState } from "react";

interface Module {
  id: number;
  title: string;
  status: "completed" | "in-progress" | "locked";
  lessons: Lesson[];
}

interface Lesson {
  id: number;
  title: string;
  type: "video" | "pdf" | "quiz" | "code" | "assignment";
  duration?: string;
  completed: boolean;
}

const modules: Module[] = [
  {
    id: 1,
    title: "Java Basics",
    status: "completed",
    lessons: [
      { id: 1, title: "Introduction to Java", type: "video", duration: "18 min", completed: true },
      { id: 2, title: "Variables & Data Types", type: "video", duration: "22 min", completed: true },
      { id: 3, title: "Java Basics Notes", type: "pdf", completed: true },
      { id: 4, title: "Hello World Practice", type: "code", completed: true },
      { id: 5, title: "Module 1 Quiz", type: "quiz", completed: true },
    ],
  },
  {
    id: 2,
    title: "APIs & REST",
    status: "completed",
    lessons: [
      { id: 6, title: "What is an API?", type: "video", duration: "15 min", completed: true },
      { id: 7, title: "REST Architecture", type: "video", duration: "28 min", completed: true },
      { id: 8, title: "REST API Cheat Sheet", type: "pdf", completed: true },
      { id: 9, title: "Build a REST Client", type: "code", completed: true },
      { id: 10, title: "API Quiz", type: "quiz", completed: true },
    ],
  },
  {
    id: 3,
    title: "Spring Boot",
    status: "in-progress",
    lessons: [
      { id: 11, title: "Spring Boot Introduction", type: "video", duration: "32 min", completed: true },
      { id: 12, title: "Dependency Injection", type: "video", duration: "25 min", completed: true },
      { id: 13, title: "Spring Boot Notes", type: "pdf", completed: false },
      { id: 14, title: "Build a CRUD App", type: "code", completed: false },
      { id: 15, title: "Assignment: REST API", type: "assignment", completed: false },
      { id: 16, title: "Spring Boot Quiz", type: "quiz", completed: false },
    ],
  },
  {
    id: 4,
    title: "Databases & JPA",
    status: "locked",
    lessons: [
      { id: 17, title: "SQL Foundations", type: "video", duration: "20 min", completed: false },
      { id: 18, title: "JPA & Hibernate", type: "video", duration: "35 min", completed: false },
      { id: 19, title: "Database Design Notes", type: "pdf", completed: false },
      { id: 20, title: "Module 4 Quiz", type: "quiz", completed: false },
    ],
  },
];

const typeIcon: Record<string, string> = {
  video: "▶",
  pdf: "📄",
  quiz: "🧠",
  code: "💻",
  assignment: "📝",
};

const typeColor: Record<string, string> = {
  video: "text-blue-400",
  pdf: "text-orange-400",
  quiz: "text-purple-400",
  code: "text-green-400",
  assignment: "text-yellow-400",
};

export default function Training() {
  const [openModule, setOpenModule] = useState<number | null>(3);
  const [activeTab, setActiveTab] = useState<"modules" | "downloads">("modules");

  const completedCount = modules.filter((m) => m.status === "completed").length;
  const totalLessons = modules.flatMap((m) => m.lessons).length;
  const completedLessons = modules.flatMap((m) => m.lessons).filter((l) => l.completed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Training Modules</h1>
        <p className="text-slate-400 mt-1 text-sm">Your complete learning path</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Modules Done", value: `${completedCount}/${modules.length}`, color: "text-indigo-400" },
          { label: "Lessons Done", value: `${completedLessons}/${totalLessons}`, color: "text-green-400" },
          { label: "In Progress", value: "1", color: "text-yellow-400" },
          { label: "Locked", value: "1", color: "text-slate-400" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700">
        {(["modules", "downloads"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-4 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? "text-indigo-400 border-b-2 border-indigo-400"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "modules" && (
        <div className="space-y-3">
          {modules.map((mod) => {
            const isOpen = openModule === mod.id;
            const modCompleted = mod.lessons.filter((l) => l.completed).length;

            return (
              <div
                key={mod.id}
                className={`border rounded-xl overflow-hidden transition-all ${
                  mod.status === "locked"
                    ? "border-slate-700/50 opacity-60"
                    : "border-slate-700 hover:border-slate-600"
                }`}
              >
                {/* Module Header */}
                <button
                  disabled={mod.status === "locked"}
                  onClick={() => setOpenModule(isOpen ? null : mod.id)}
                  className="w-full flex items-center justify-between p-4 bg-slate-800/60 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        mod.status === "completed"
                          ? "bg-green-500/20 text-green-400"
                          : mod.status === "in-progress"
                          ? "bg-indigo-500/20 text-indigo-400"
                          : "bg-slate-700 text-slate-500"
                      }`}
                    >
                      {mod.status === "completed" ? "✓" : mod.status === "locked" ? "🔒" : mod.id}
                    </span>
                    <div>
                      <p className="text-white font-semibold text-sm">Module {mod.id} — {mod.title}</p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {modCompleted}/{mod.lessons.length} lessons complete
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        mod.status === "completed"
                          ? "bg-green-500/20 text-green-400"
                          : mod.status === "in-progress"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-slate-700 text-slate-500"
                      }`}
                    >
                      {mod.status === "completed" ? "✔ Done" : mod.status === "in-progress" ? "In Progress" : "Locked"}
                    </span>
                    {mod.status !== "locked" && (
                      <span className="text-slate-400 text-xs">{isOpen ? "▲" : "▼"}</span>
                    )}
                  </div>
                </button>

                {/* Progress bar */}
                <div className="h-1 bg-slate-700">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${(modCompleted / mod.lessons.length) * 100}%` }}
                  />
                </div>

                {/* Lessons */}
                {isOpen && (
                  <div className="divide-y divide-slate-700/50">
                    {mod.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between px-6 py-3 hover:bg-slate-700/30 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-base ${typeColor[lesson.type]}`}>
                            {typeIcon[lesson.type]}
                          </span>
                          <div>
                            <p className={`text-sm ${lesson.completed ? "text-slate-300" : "text-slate-400"}`}>
                              {lesson.title}
                            </p>
                            {lesson.duration && (
                              <p className="text-slate-500 text-xs">{lesson.duration}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded capitalize ${
                              typeColor[lesson.type]
                            } bg-slate-700/50`}
                          >
                            {lesson.type}
                          </span>
                          {lesson.completed ? (
                            <span className="text-green-400 text-sm">✓</span>
                          ) : (
                            <span className="w-4 h-4 rounded-full border border-slate-600 inline-block" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "downloads" && (
        <div className="grid gap-3">
          {modules
            .flatMap((m) => m.lessons.filter((l) => l.type === "pdf"))
            .map((pdf) => (
              <div
                key={pdf.id}
                className="flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-xl px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📄</span>
                  <p className="text-slate-200 text-sm">{pdf.title}</p>
                </div>
                <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors">
                  Download
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}