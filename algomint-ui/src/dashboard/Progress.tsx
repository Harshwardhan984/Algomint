import { useState, useEffect } from "react";

const weeklyHours = [
  { day: "Mon", hours: 8.5 },
  { day: "Tue", hours: 7.0 },
  { day: "Wed", hours: 9.0 },
  { day: "Thu", hours: 6.5 },
  { day: "Fri", hours: 8.0 },
  { day: "Sat", hours: 4.0 },
  { day: "Sun", hours: 0 },
];

const skillRadar = [
  { skill: "Java", level: 75 },
  { skill: "Spring Boot", level: 50 },
  { skill: "REST APIs", level: 80 },
  { skill: "SQL", level: 40 },
  { skill: "Git", level: 85 },
  { skill: "Problem Solving", level: 70 },
];

interface Module {
  id: number;
  title: string;
  status: string;
  lessons: { id: number; completed: boolean }[];
}

interface Stats {
  trainingProgress: number;
  modulesCompleted: number;
  attendanceThisMonth: number;
}

const maxHours = Math.max(...weeklyHours.map((d) => d.hours));

export default function Progress({ activeCourse }: { activeCourse: string }) {
  const [modules, setModules] = useState<Module[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !activeCourse) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      fetch(`http://localhost:5000/dashboard/stats?course=${activeCourse}`, { headers: { Authorization: token } }).then((r) => r.json()),
      fetch(`http://localhost:5000/dashboard/training?course=${activeCourse}`, { headers: { Authorization: token } }).then((r) => r.json()),
    ])
      .then(([statsData, trainingData]) => {
        if (statsData) setStats(statsData);
        if (Array.isArray(trainingData)) setModules(trainingData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading progress analytics:", err);
        setLoading(false);
      });
  }, [activeCourse]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalHours = weeklyHours.reduce((s, d) => s + d.hours, 0);
  const avgHours = (totalHours / weeklyHours.filter((d) => d.hours > 0).length || 1).toFixed(1);

  const overallProgress = stats ? `${stats.trainingProgress}%` : "0%";
  const attendanceCount = stats ? stats.attendanceThisMonth : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Progress & Analytics</h1>
        <p className="text-slate-400 mt-1 text-sm">Your learning journey at a glance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Overall Progress", value: overallProgress, sub: "Dynamic checkmarks", color: "text-indigo-400" },
          { label: "Hours This Week", value: `${totalHours}h`, sub: `Avg ${avgHours}h/day`, color: "text-blue-400" },
          { label: "Attendance Marked", value: `${attendanceCount} days`, sub: "This month", color: "text-yellow-400" },
          { label: "Score Average", value: "84%", sub: "Across all quizzes", color: "text-green-400" },
        ].map((c) => (
          <div key={c.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            <p className="text-slate-500 text-xs mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Weekly hours bar chart */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-5">Weekly Activity (hours)</h2>
        <div className="flex items-end gap-3 h-36">
          {weeklyHours.map((d) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-slate-400 text-xs">{d.hours > 0 ? `${d.hours}h` : ""}</span>
              <div className="w-full relative flex items-end" style={{ height: "100px" }}>
                <div
                  className={`w-full rounded-t-md transition-all ${
                    d.hours > 0 ? "bg-indigo-500/80 hover:bg-indigo-400" : "bg-slate-700"
                  }`}
                  style={{ height: `${(d.hours / maxHours) * 100}%` }}
                />
              </div>
              <span className="text-slate-500 text-xs">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Module progress */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-5">Module Completion</h2>
        <div className="space-y-4">
          {modules.map((m) => {
            const completedCount = m.lessons.filter((l) => l.completed).length;
            const progressPct = m.lessons.length > 0 ? Math.round((completedCount / m.lessons.length) * 100) : 0;
            const barColor = progressPct === 100 ? "bg-green-500" : progressPct > 0 ? "bg-indigo-500" : "bg-slate-600";

            return (
              <div key={m.id}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-300">{m.title}</span>
                  <span className={progressPct === 100 ? "text-green-400" : "text-slate-400"}>
                    {progressPct}%
                  </span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skill levels */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-5">Skills Assessment</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skillRadar.map((s) => (
            <div key={s.skill} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{s.skill}</span>
                <span className="text-slate-400">{s.level}%</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    s.level >= 75
                      ? "bg-green-500"
                      : s.level >= 50
                      ? "bg-indigo-500"
                      : s.level >= 25
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${s.level}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex gap-4 mt-5 flex-wrap">
          {[
            { color: "bg-green-500", label: "Proficient (75%+)" },
            { color: "bg-indigo-500", label: "Intermediate (50–74%)" },
            { color: "bg-yellow-500", label: "Beginner (25–49%)" },
            { color: "bg-red-500", label: "Learning (<25%)" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
              <span className="text-slate-400 text-xs">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity heatmap (simplified) */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-4">Activity Heatmap — July 2025</h2>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 31 }, (_, i) => {
            const intensity = Math.random();
            const bg =
              intensity > 0.75
                ? "bg-indigo-500"
                : intensity > 0.5
                ? "bg-indigo-500/60"
                : intensity > 0.25
                ? "bg-indigo-500/30"
                : "bg-slate-700";
            return (
              <div
                key={i}
                title={`Day ${i + 1}`}
                className={`w-6 h-6 rounded-sm ${bg} cursor-pointer hover:ring-1 hover:ring-indigo-400 transition-all`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-slate-500 text-xs">Less</span>
          {["bg-slate-700", "bg-indigo-500/30", "bg-indigo-500/60", "bg-indigo-500"].map((c) => (
            <span key={c} className={`w-3.5 h-3.5 rounded-sm ${c}`} />
          ))}
          <span className="text-slate-500 text-xs">More</span>
        </div>
      </div>
    </div>
  );
}