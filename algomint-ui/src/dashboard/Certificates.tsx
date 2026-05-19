import { useState, useEffect } from "react";

interface Certificate {
  id: number;
  title: string;
  issuer: string;
  date: string | null;
  status: "earned" | "in-progress" | "locked";
  progress?: number;
  icon: string;
}

const achievements = [
  { icon: "🔥", title: "12-Day Streak", desc: "Logged in 12 consecutive days", earned: true },
  { icon: "⚡", title: "Fast Learner", desc: "Completed Module 1 in record time", earned: true },
  { icon: "💯", title: "Perfect Score", desc: "Scored 100% on Java Quiz", earned: true },
  { icon: "🤝", title: "Team Player", desc: "Contributed to 5 project milestones", earned: false },
  { icon: "🧠", title: "Quiz Master", desc: "Passed 10 assessments", earned: false },
  { icon: "📚", title: "Bookworm", desc: "Downloaded all study materials", earned: false },
];

export default function Certificates({ activeCourse }: { activeCourse: string }) {
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !activeCourse) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`http://localhost:5000/dashboard/training?course=${activeCourse}`, {
      headers: { Authorization: token },
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setModules(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading certificates:", err);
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

  const getModuleStatus = (id: number): "earned" | "in-progress" | "locked" => {
    const mod = modules.find((m) => m.id === id);
    if (!mod) return "locked";
    if (mod.status === "completed") return "earned";
    if (mod.status === "in-progress") return "in-progress";
    return "locked";
  };

  const getModuleProgress = (id: number): number => {
    const mod = modules.find((m) => m.id === id);
    if (!mod) return 0;
    const completed = mod.lessons.filter((l: any) => l.completed).length;
    return mod.lessons.length > 0 ? Math.round((completed / mod.lessons.length) * 100) : 0;
  };

  const certificates: Certificate[] = [
    {
      id: 1,
      title: "Java Fundamentals",
      issuer: "AlgoMint",
      date: getModuleStatus(1) === "earned" ? "July 8, 2025" : null,
      status: getModuleStatus(1),
      progress: getModuleProgress(1),
      icon: "☕",
    },
    {
      id: 2,
      title: "REST API Development",
      issuer: "AlgoMint",
      date: getModuleStatus(2) === "earned" ? "July 12, 2025" : null,
      status: getModuleStatus(2),
      progress: getModuleProgress(2),
      icon: "🔌",
    },
    {
      id: 3,
      title: "Spring Boot Developer",
      issuer: "AlgoMint",
      date: getModuleStatus(3) === "earned" ? "July 18, 2025" : null,
      status: getModuleStatus(3),
      progress: getModuleProgress(3),
      icon: "🌱",
    },
    {
      id: 4,
      title: "Full Stack Java Developer",
      issuer: "AlgoMint",
      date: getModuleStatus(4) === "earned" ? "July 24, 2025" : null,
      status: getModuleStatus(4),
      progress: getModuleProgress(4),
      icon: "🏆",
    },
    {
      id: 5,
      title: "Internship Completion",
      issuer: "AlgoMint Technologies",
      date: modules.length > 0 && modules.every((m) => m.status === "completed") ? "July 31, 2025" : null,
      status: modules.length > 0 && modules.every((m) => m.status === "completed") ? "earned" : "locked",
      icon: "🎓",
    },
  ];

  const earned = certificates.filter((c) => c.status === "earned").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Certificates & Achievements</h1>
        <p className="text-slate-400 mt-1 text-sm">Track your earned credentials</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: "Certificates Earned", value: earned, color: "text-indigo-400" },
          { label: "In Progress", value: certificates.filter((c) => c.status === "in-progress").length, color: "text-yellow-400" },
          { label: "Achievements", value: achievements.filter((a) => a.earned).length, color: "text-green-400" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Certificates */}
      <div>
        <h2 className="text-white font-semibold text-sm mb-3">Certificates</h2>
        <div className="space-y-3">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className={`border rounded-xl overflow-hidden transition-all ${
                cert.status === "locked"
                  ? "border-slate-700/50 opacity-50"
                  : "border-slate-700"
              }`}
            >
              <div className="bg-slate-800/60 p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                      cert.status === "earned"
                        ? "bg-indigo-500/20"
                        : cert.status === "in-progress"
                        ? "bg-yellow-500/20"
                        : "bg-slate-700"
                    }`}
                  >
                    {cert.icon}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{cert.title}</p>
                    <p className="text-slate-500 text-xs mt-0.5">Issued by {cert.issuer}</p>
                    {cert.date && (
                      <p className="text-slate-400 text-xs mt-0.5">Earned: {cert.date}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {cert.status === "earned" && (
                    <>
                      <span className="text-xs bg-green-500/20 text-green-400 px-2.5 py-1 rounded-full font-medium">
                        ✓ Earned
                      </span>
                      <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors">
                        Download
                      </button>
                    </>
                  )}
                  {cert.status === "in-progress" && (
                    <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2.5 py-1 rounded-full">
                      In Progress
                    </span>
                  )}
                  {cert.status === "locked" && (
                    <span className="text-slate-500 text-lg">🔒</span>
                  )}
                </div>
              </div>

              {cert.status === "in-progress" && cert.progress !== undefined && (
                <div className="px-4 pb-4 pt-0 bg-slate-800/40">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-indigo-400">{cert.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${cert.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h2 className="text-white font-semibold text-sm mb-3">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.title}
              className={`flex items-center gap-4 bg-slate-800/60 border rounded-xl p-4 transition-all ${
                ach.earned ? "border-slate-700" : "border-slate-700/50 opacity-50"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                  ach.earned ? "bg-yellow-500/20" : "bg-slate-700"
                }`}
              >
                {ach.earned ? ach.icon : "🔒"}
              </div>
              <div>
                <p className={`font-medium text-sm ${ach.earned ? "text-white" : "text-slate-400"}`}>
                  {ach.title}
                </p>
                <p className="text-slate-500 text-xs mt-0.5">{ach.desc}</p>
              </div>
              {ach.earned && (
                <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full shrink-0">
                  Earned
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}