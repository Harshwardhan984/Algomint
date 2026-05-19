import { useState, useEffect } from "react";

interface AttendanceRecord {
  date: string;
  login: string;
  logout: string;
  hours: string;
  status: "present" | "absent" | "late";
}

const statusStyle: Record<string, { label: string; color: string; bg: string }> = {
  present: { label: "Present", color: "text-green-400", bg: "bg-green-400/10" },
  absent: { label: "Absent", color: "text-red-400", bg: "bg-red-400/10" },
  late: { label: "Late", color: "text-yellow-400", bg: "bg-yellow-400/10" },
};

export default function Attendance({ activeCourse }: { activeCourse: string }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAttendance = (token: string, course: string) => {
    fetch(`http://localhost:5000/dashboard/attendance?course=${course}`, {
      headers: { Authorization: token },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRecords(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading attendance:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !activeCourse) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchAttendance(token, activeCourse);
  }, [activeCourse]);

  const markAttendance = () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://localhost:5000/dashboard/attendance/mark", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ courseSlug: activeCourse }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.record) {
          fetchAttendance(token, activeCourse);
        } else if (data.error) {
          alert(data.error);
        }
      })
      .catch((err) => console.error("Error marking attendance:", err));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const marked = records.some((r) => r.date === todayStr);

  const total = records.length;
  const present = records.filter((r) => r.status === "present").length;
  const late = records.filter((r) => r.status === "late").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Attendance & Activity</h1>
        <p className="text-slate-400 mt-1 text-sm">{today}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Attendance %", value: `${percentage}%`, color: "text-indigo-400" },
          { label: "Present Days", value: present, color: "text-green-400" },
          { label: "Late Days", value: late, color: "text-yellow-400" },
          { label: "Absent Days", value: absent, color: "text-red-400" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Attendance ring */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 flex items-center gap-6">
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e293b" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15.9"
              fill="none"
              stroke="#6366f1"
              strokeWidth="3"
              strokeDasharray={`${percentage} ${100 - percentage}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
            {percentage}%
          </span>
        </div>
        <div>
          <p className="text-white font-semibold">Overall Attendance</p>
          <p className="text-slate-400 text-sm mt-1">
            {present + late} of {total || 1} working days attended
          </p>
          <div className="flex gap-4 mt-2">
            <span className="text-xs text-green-400">● Present: {present}</span>
            <span className="text-xs text-yellow-400">● Late: {late}</span>
            <span className="text-xs text-red-400">● Absent: {absent}</span>
          </div>
        </div>
      </div>

      {/* Mark attendance */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-white font-semibold">Mark Today's Attendance</p>
            <p className="text-slate-400 text-sm mt-0.5">Current time: {now}</p>
          </div>
          {marked ? (
            <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/30 px-4 py-2 rounded-xl">
              <span className="text-green-400 text-lg">✓</span>
              <span className="text-green-400 text-sm font-medium">Marked Present</span>
            </div>
          ) : (
            <button
              onClick={markAttendance}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              Mark Present
            </button>
          )}
        </div>
      </div>

      {/* Login history table */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold text-sm">Login History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 font-medium px-5 py-3 text-xs uppercase tracking-wider">Date</th>
                <th className="text-left text-slate-400 font-medium px-5 py-3 text-xs uppercase tracking-wider">Login</th>
                <th className="text-left text-slate-400 font-medium px-5 py-3 text-xs uppercase tracking-wider">Logout</th>
                <th className="text-left text-slate-400 font-medium px-5 py-3 text-xs uppercase tracking-wider">Hours</th>
                <th className="text-left text-slate-400 font-medium px-5 py-3 text-xs uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {records.map((r) => {
                const cfg = statusStyle[r.status] || { label: "Present", color: "text-green-400", bg: "bg-green-400/10" };
                return (
                  <tr key={r.date} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-3 text-slate-300">{r.date}</td>
                    <td className="px-5 py-3 text-slate-300">{r.login}</td>
                    <td className="px-5 py-3 text-slate-300">{r.logout}</td>
                    <td className="px-5 py-3 text-slate-300">{r.hours}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}