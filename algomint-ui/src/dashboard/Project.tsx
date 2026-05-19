import { useState, useEffect } from "react";

type TaskCol = "todo" | "inprogress" | "done";

interface ProjectTask {
  taskId: number;
  title: string;
  assignee: string;
  col: TaskCol;
}

interface Milestone {
  milestoneId: number;
  label: string;
  date: string;
  done: boolean;
}

const cols: { key: TaskCol; label: string; color: string }[] = [
  { key: "todo", label: "To Do", color: "text-slate-400" },
  { key: "inprogress", label: "In Progress", color: "text-yellow-400" },
  { key: "done", label: "Done", color: "text-green-400" },
];

export default function Project({ activeCourse }: { activeCourse: string }) {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [courseTitle, setCourseTitle] = useState("");
  const [dragging, setDragging] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "tasks">("overview");
  const [loading, setLoading] = useState(true);

  const fetchProject = (token: string, course: string) => {
    fetch(`http://localhost:5000/dashboard/project?course=${course}`, {
      headers: { Authorization: token },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.tasks) setTasks(data.tasks);
        if (data.milestones) setMilestones(data.milestones);
        if (data.courseTitle) setCourseTitle(data.courseTitle);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading project:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !activeCourse) { setLoading(false); return; }
    setLoading(true);
    fetchProject(token, activeCourse);
  }, [activeCourse]);

  const moveTask = (taskId: number, col: TaskCol) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.taskId === taskId ? { ...t, col } : t)));
    setDragging(null);

    fetch("http://localhost:5000/dashboard/project/task/move", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({ courseSlug: activeCourse, taskId, col }),
    }).catch((err) => console.error("Error moving task:", err));
  };

  const toggleMilestone = (milestoneId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic update
    setMilestones((prev) =>
      prev.map((m) => (m.milestoneId === milestoneId ? { ...m, done: !m.done } : m))
    );

    fetch("http://localhost:5000/dashboard/project/milestone/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({ courseSlug: activeCourse, milestoneId }),
    }).catch((err) => console.error("Error toggling milestone:", err));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completedMilestones = milestones.filter((m) => m.done).length;
  const progress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;
  const daysLeft = Math.max(0, 90 - tasks.filter((t) => t.col === "done").length * 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Internship Project</h1>
        <p className="text-slate-400 mt-1 text-sm">{courseTitle || "Your course project"}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700">
        {(["overview", "tasks"] as const).map((tab) => (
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
          {/* Project summary card */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {[
                { label: "Project Guide", value: "AlgoMint Mentor" },
                { label: "Team Members", value: "Your team" },
                { label: "Deadline", value: "August 10, 2025" },
                { label: "Days Left", value: `${daysLeft} days` },
                { label: "Milestones Done", value: `${completedMilestones}/${milestones.length}` },
                { label: "Tasks Done", value: `${tasks.filter(t => t.col === "done").length}/${tasks.length}` },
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
                <span className="text-slate-400">Milestone Progress</span>
                <span className="text-indigo-400 font-medium">{progress}%</span>
              </div>
              <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Milestones */}
          {milestones.length > 0 && (
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-700">
                <h2 className="text-white font-semibold text-sm">
                  Milestones — {completedMilestones}/{milestones.length} complete
                </h2>
              </div>
              <div className="p-5 space-y-3">
                {milestones.map((m) => (
                  <div
                    key={m.milestoneId}
                    className="flex items-center gap-4 cursor-pointer group"
                    onClick={() => toggleMilestone(m.milestoneId)}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 transition-colors ${
                      m.done
                        ? "bg-green-500/20 text-green-400"
                        : "bg-slate-700 text-slate-500 group-hover:bg-slate-600"
                    }`}>
                      {m.done ? "✓" : m.milestoneId}
                    </span>
                    <div className="flex-1 flex justify-between items-center">
                      <p className={`text-sm transition-colors ${m.done ? "text-slate-400 line-through" : "text-slate-200"}`}>
                        {m.label}
                      </p>
                      <p className="text-slate-500 text-xs">{m.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {milestones.length === 0 && (
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-10 text-center">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-slate-400 text-sm">No project data yet. Complete onboarding to see your project.</p>
            </div>
          )}
        </div>
      )}

      {/* TASK BOARD */}
      {activeTab === "tasks" && (
        <>
          {tasks.length === 0 ? (
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-10 text-center">
              <p className="text-3xl mb-2">📝</p>
              <p className="text-slate-400 text-sm">No tasks yet. Complete onboarding to see your task board.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cols.map((col) => (
                <div
                  key={col.key}
                  className="bg-slate-800/40 border border-slate-700 rounded-xl overflow-hidden"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (dragging !== null) moveTask(dragging, col.key); }}
                >
                  <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
                    <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
                      {tasks.filter((t) => t.col === col.key).length}
                    </span>
                  </div>
                  <div className="p-3 space-y-2 min-h-[200px]">
                    {tasks.filter((t) => t.col === col.key).map((task) => (
                      <div
                        key={task.taskId}
                        draggable
                        onDragStart={() => setDragging(task.taskId)}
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
        </>
      )}
    </div>
  );
}