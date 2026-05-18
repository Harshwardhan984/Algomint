import { useState } from "react";

type TaskStatus = "pending" | "submitted" | "reviewed" | "rejected";

interface Task {
  id: number;
  title: string;
  module: string;
  due: string;
  status: TaskStatus;
  description: string;
}

const allTasks: Task[] = [
  {
    id: 1,
    title: "Build a REST API with Spring Boot",
    module: "Spring Boot",
    due: "2025-07-20",
    status: "pending",
    description: "Create a full CRUD REST API with proper error handling and Swagger documentation.",
  },
  {
    id: 2,
    title: "Java OOP Mini-Project",
    module: "Java Basics",
    due: "2025-07-10",
    status: "reviewed",
    description: "Demonstrate inheritance, polymorphism, and encapsulation through a library management system.",
  },
  {
    id: 3,
    title: "REST Client using HttpClient",
    module: "APIs & REST",
    due: "2025-07-15",
    status: "submitted",
    description: "Consume a public API and display formatted JSON results in the console.",
  },
  {
    id: 4,
    title: "Spring Security Implementation",
    module: "Spring Boot",
    due: "2025-07-25",
    status: "rejected",
    description: "Add JWT-based authentication to your existing Spring Boot project.",
  },
  {
    id: 5,
    title: "Database Schema Design",
    module: "Databases & JPA",
    due: "2025-07-30",
    status: "pending",
    description: "Design normalized schema for an e-commerce platform with ER diagram.",
  },
];

const statusConfig: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  pending: { label: "Pending", color: "text-yellow-400", bg: "bg-yellow-400/10" },
  submitted: { label: "Submitted", color: "text-blue-400", bg: "bg-blue-400/10" },
  reviewed: { label: "Reviewed", color: "text-green-400", bg: "bg-green-400/10" },
  rejected: { label: "Rejected", color: "text-red-400", bg: "bg-red-400/10" },
};

export default function Assignments() {
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [selected, setSelected] = useState<Task | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const filtered = filter === "all" ? allTasks : allTasks.filter((t) => t.status === filter);

  const counts = {
    all: allTasks.length,
    pending: allTasks.filter((t) => t.status === "pending").length,
    submitted: allTasks.filter((t) => t.status === "submitted").length,
    reviewed: allTasks.filter((t) => t.status === "reviewed").length,
    rejected: allTasks.filter((t) => t.status === "rejected").length,
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Assignments</h1>
        <p className="text-slate-400 mt-1 text-sm">Track and submit your daily tasks</p>
      </div>

      {/* Today's task highlight */}
      {allTasks.filter((t) => t.due === today).length > 0 && (
        <div className="bg-indigo-600/20 border border-indigo-500/40 rounded-xl p-4 flex items-start gap-3">
          <span className="text-2xl">📌</span>
          <div>
            <p className="text-indigo-300 font-semibold text-sm">Due Today</p>
            {allTasks
              .filter((t) => t.due === today)
              .map((t) => (
                <p key={t.id} className="text-white text-sm mt-1">{t.title}</p>
              ))}
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "pending", "submitted", "reviewed", "rejected"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
              filter === f
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-slate-300 border border-slate-700"
            }`}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {filtered.map((task) => {
          const cfg = statusConfig[task.status];
          const isOverdue = task.due < today && task.status === "pending";

          return (
            <div
              key={task.id}
              onClick={() => setSelected(task)}
              className="bg-slate-800/60 border border-slate-700 hover:border-slate-600 rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-800/80"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-medium text-sm">{task.title}</p>
                    {isOverdue && (
                      <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
                        Overdue
                      </span>
                    )}
                  </div>
                  <p className="text-slate-500 text-xs mt-1">
                    {task.module} · Due {task.due}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => { setSelected(null); setFile(null); }}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-white font-bold text-lg">{selected.title}</h2>
                <p className="text-slate-400 text-sm mt-1">{selected.module} · Due {selected.due}</p>
              </div>
              <button
                onClick={() => { setSelected(null); setFile(null); }}
                className="text-slate-400 hover:text-white text-xl leading-none"
              >
                ×
              </button>
            </div>

            <p className="text-slate-300 text-sm leading-relaxed">{selected.description}</p>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-xs">Status:</span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[selected.status].bg} ${statusConfig[selected.status].color}`}>
                {statusConfig[selected.status].label}
              </span>
            </div>

            {selected.status === "pending" || selected.status === "rejected" ? (
              <div className="space-y-3">
                <p className="text-slate-300 text-sm font-medium">Submit your work</p>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-600 rounded-xl p-6 cursor-pointer hover:border-indigo-500 transition-colors">
                  <span className="text-3xl mb-2">📁</span>
                  <span className="text-slate-400 text-sm">
                    {file ? file.name : "Click to upload file"}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
                <button
                  disabled={!file}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors"
                >
                  Submit Assignment
                </button>
              </div>
            ) : null}

            {selected.status === "rejected" && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-400 text-xs font-medium">Rejection Note</p>
                <p className="text-slate-300 text-sm mt-1">
                  Please revisit the requirements and resubmit with improvements.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}