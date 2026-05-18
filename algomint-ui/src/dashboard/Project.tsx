import { useState } from "react";

type TaskCol = "todo" | "inprogress" | "done";

interface ProjectTask {
  id: number;
  title: string;
  assignee: string;
  col: TaskCol;
}

const milestones = [
  { label: "Requirements & Planning", date: "June 30", done: true },
  { label: "UI/UX Design", date: "July 7", done: true },
  { label: "Backend API Development", date: "July 18", done: false },
  { label: "Frontend Integration", date: "July 25", done: false },
  { label: "Testing & QA", date: "Aug 1", done: false },
  { label: "Final Delivery", date: "Aug 10", done: false },
];

const initTasks: ProjectTask[] = [
  { id: 1, title: "Set up Spring Boot project", assignee: "You", col: "done" },
  { id: 2, title: "Design ER diagram", assignee: "Team", col: "done" },
  { id: 3, title: "Build User auth API", assignee: "You", col: "inprogress" },
  { id: 4, title: "Dashboard UI components", assignee: "Team", col: "inprogress" },
  { id: 5, title: "Write unit tests", assignee: "You", col: "todo" },
  { id: 6, title: "Integrate payment gateway", assignee: "Team", col: "todo" },
  { id: 7, title: "Deployment & CI/CD", assignee: "Guide", col: "todo" },
];

const cols: { key: TaskCol; label: string; color: string }[] = [
  { key: "todo", label: "To Do", color: "text-slate-400" },
  { key: "inprogress", label: "In Progress", color: "text-yellow-400" },
  { key: "done", label: "Done", color: "text-green-400" },
];

export default function Project() {
  const [tasks, setTasks] = useState<ProjectTask[]>(initTasks);
  const [dragging, setDragging] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "tasks" | "docs">("overview");

  const completedMilestones = milestones.filter((m) => m.done).length;
  const progress = Math.round((completedMilestones / milestones.length) * 100);

  const daysLeft = 27;

  const moveTask = (id: number, col: TaskCol) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, col } : t)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Internship Project</h1>
        <p className="text-slate-400 mt-1 text-sm">AlgoMint Learning Management System</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700">
        {(["overview", "tasks", "docs"] as const).map((tab) => (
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

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {/* Project card */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {[
                { label: "Project Title", value: "AlgoMint LMS" },
                { label: "Project Guide", value: "Mr. Rajesh Sharma" },
                { label: "Team Members", value: "4 members" },
                { label: "Deadline", value: "August 10, 2025" },
                { label: "Days Left", value: `${daysLeft} days` },
                {
                  label: "GitHub",
                  value: (
                    <a
                      href="#"
                      className="text-indigo-400 hover:underline"
                    >
                      github.com/algomint/lms
                    </a>
                  ),
                },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">{item.label}</p>
                  <p className="text-slate-200 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Overall progress */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Overall Progress</span>
                <span className="text-indigo-400 font-medium">{progress}%</span>
              </div>
              <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Milestones */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="text-white font-semibold text-sm">
                Milestones — {completedMilestones}/{milestones.length} complete
              </h2>
            </div>
            <div className="p-5 space-y-3">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      m.done ? "bg-green-500/20 text-green-400" : "bg-slate-700 text-slate-500"
                    }`}
                  >
                    {m.done ? "✓" : i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <p className={`text-sm ${m.done ? "text-slate-400 line-through" : "text-slate-200"}`}>
                        {m.label}
                      </p>
                      <p className="text-slate-500 text-xs">{m.date}</p>
                    </div>
                    {!m.done && i > 0 && !milestones[i - 1].done === false && (
                      <div className="mt-1 h-1 bg-slate-700 rounded-full">
                        <div className="h-full bg-yellow-500 rounded-full w-[40%]" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TASK BOARD */}
      {activeTab === "tasks" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cols.map((col) => (
            <div
              key={col.key}
              className="bg-slate-800/40 border border-slate-700 rounded-xl overflow-hidden"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragging !== null) moveTask(dragging, col.key);
                setDragging(null);
              }}
            >
              {/* Column header */}
              <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
                <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
                  {tasks.filter((t) => t.col === col.key).length}
                </span>
              </div>

              {/* Tasks */}
              <div className="p-3 space-y-2 min-h-[200px]">
                {tasks
                  .filter((t) => t.col === col.key)
                  .map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDragging(task.id)}
                      className="bg-slate-800 border border-slate-600 rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-indigo-500/50 transition-colors"
                    >
                      <p className="text-slate-200 text-sm">{task.title}</p>
                      <p className="text-slate-500 text-xs mt-1">👤 {task.assignee}</p>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DOCS */}
      {activeTab === "docs" && (
        <div className="grid gap-3">
          {[
            { icon: "📋", title: "Project Requirements Document", type: "PDF", size: "245 KB" },
            { icon: "🎨", title: "UI/UX Wireframes", type: "Figma", size: "—" },
            { icon: "🗄️", title: "Database Schema", type: "PDF", size: "112 KB" },
            { icon: "🔌", title: "API Documentation", type: "Swagger", size: "—" },
          ].map((doc) => (
            <div
              key={doc.title}
              className="flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-xl px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{doc.icon}</span>
                <div>
                  <p className="text-slate-200 text-sm">{doc.title}</p>
                  <p className="text-slate-500 text-xs">{doc.type} · {doc.size}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors">
                  View
                </button>
                <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors">
                  Download
                </button>
              </div>
            </div>
          ))}

          {/* Upload deliverable */}
          <div className="bg-slate-800/60 border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-xl p-6 text-center transition-colors cursor-pointer">
            <p className="text-3xl mb-2">📁</p>
            <p className="text-slate-300 text-sm font-medium">Upload Deliverable</p>
            <p className="text-slate-500 text-xs mt-1">PDF, ZIP, or any document</p>
          </div>
        </div>
      )}
    </div>
  );
}