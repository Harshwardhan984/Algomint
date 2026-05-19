import { useState, useEffect } from "react";

interface Notification {
  _id: string;
  type: "assignment" | "assessment" | "announcement" | "certificate" | "attendance" | "message";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const iconMap: Record<string, string> = {
  assignment: "📝",
  assessment: "🧠",
  announcement: "📢",
  certificate: "🏆",
  attendance: "✅",
  message: "💬",
};

const colorMap: Record<string, string> = {
  assignment: "bg-yellow-500/20 border-yellow-500/30",
  assessment: "bg-purple-500/20 border-purple-500/30",
  announcement: "bg-orange-500/20 border-orange-500/30",
  certificate: "bg-indigo-500/20 border-indigo-500/30",
  attendance: "bg-green-500/20 border-green-500/30",
  message: "bg-blue-500/20 border-blue-500/30",
};

export default function Notifications({ activeCourse }: { activeCourse: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);

  const fetchNotifications = (token: string, course: string) => {
    fetch(`http://localhost:5000/dashboard/notifications?course=${course}`, {
      headers: { Authorization: token },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNotifications(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading notifications:", err);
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
    fetchNotifications(token, activeCourse);
  }, [activeCourse]);

  const markAllRead = () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://localhost:5000/dashboard/notifications/read-all", {
      method: "POST",
      headers: { Authorization: token },
    })
      .then(() => fetchNotifications(token, activeCourse))
      .catch((err) => console.error("Error marking all read:", err));
  };

  const markRead = (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`http://localhost:5000/dashboard/notifications/${id}/read`, {
      method: "POST",
      headers: { Authorization: token },
    })
      .then(() => fetchNotifications(token, activeCourse))
      .catch((err) => console.error("Error marking read:", err));
  };

  const remove = (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`http://localhost:5000/dashboard/notifications/${id}`, {
      method: "DELETE",
      headers: { Authorization: token },
    })
      .then(() => fetchNotifications(token, activeCourse))
      .catch((err) => console.error("Error dismissing notification:", err));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = filter === "unread"
    ? notifications.filter((n) => !n.read)
    : notifications;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 text-sm bg-indigo-600 text-white px-2.5 py-0.5 rounded-full align-middle">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Stay updated with your internship activity</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(["all", "unread"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
              filter === f
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-slate-300 border border-slate-700"
            }`}
          >
            {f} {f === "unread" && unreadCount > 0 ? `(${unreadCount})` : ""}
          </button>
        ))}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-12 text-center">
          <p className="text-4xl mb-3">🔔</p>
          <p className="text-slate-300 font-medium">All caught up!</p>
          <p className="text-slate-500 text-sm mt-1">No {filter === "unread" ? "unread " : ""}notifications</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => (
            <div
              key={notif._id}
              className={`flex items-start gap-4 border rounded-xl p-4 transition-all ${
                !notif.read
                  ? "bg-slate-800/80 border-slate-600"
                  : "bg-slate-800/40 border-slate-700/50"
              }`}
            >
              {/* Icon */}
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${colorMap[notif.type] || "bg-indigo-500/20"}`}
              >
                {iconMap[notif.type] || "🔔"}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${notif.read ? "text-slate-300" : "text-white"}`}>
                    {notif.title}
                    {!notif.read && (
                      <span className="ml-2 w-2 h-2 bg-indigo-400 rounded-full inline-block align-middle" />
                    )}
                  </p>
                  <span className="text-slate-500 text-xs shrink-0">{notif.time}</span>
                </div>
                <p className="text-slate-400 text-sm mt-0.5 leading-relaxed">{notif.body}</p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1 shrink-0">
                {!notif.read && (
                  <button
                    onClick={() => markRead(notif._id)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 whitespace-nowrap transition-colors"
                  >
                    Mark read
                  </button>
                )}
                <button
                  onClick={() => remove(notif._id)}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notification preferences */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-4">Notification Preferences</h2>
        <div className="space-y-3">
          {[
            { label: "Assignment reminders", desc: "Get notified before due dates", enabled: true },
            { label: "Assessment available", desc: "When new tests are unlocked", enabled: true },
            { label: "Mentor messages", desc: "Replies and announcements", enabled: true },
            { label: "Attendance reminder", desc: "Daily check-in reminder", enabled: false },
            { label: "Certificate updates", desc: "When you earn a certificate", enabled: true },
          ].map((pref) => (
            <div key={pref.label} className="flex items-center justify-between">
              <div>
                <p className="text-slate-200 text-sm">{pref.label}</p>
                <p className="text-slate-500 text-xs">{pref.desc}</p>
              </div>
              <div
                className={`w-10 h-5.5 rounded-full relative cursor-pointer transition-colors ${
                  pref.enabled ? "bg-indigo-600" : "bg-slate-700"
                }`}
                style={{ height: "22px" }}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                    pref.enabled ? "left-5" : "left-0.5"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}