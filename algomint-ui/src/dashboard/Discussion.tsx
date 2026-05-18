import { useState } from "react";

interface Post {
  id: number;
  author: string;
  avatar: string;
  role: "mentor" | "intern" | "admin";
  time: string;
  content: string;
  replies: number;
  likes: number;
  liked: boolean;
  tag: string;
}

const initialPosts: Post[] = [
  {
    id: 1,
    author: "Mr. Rajesh Sharma",
    avatar: "RS",
    role: "mentor",
    time: "2h ago",
    content:
      "Important: Please push your Spring Boot projects to the shared GitHub repo before Friday. Make sure your README is updated with setup instructions.",
    replies: 3,
    likes: 8,
    liked: false,
    tag: "announcement",
  },
  {
    id: 2,
    author: "Priya Mehta",
    avatar: "PM",
    role: "intern",
    time: "4h ago",
    content:
      "Anyone else getting a 'Bean definition conflict' error when adding Spring Security? I've tried excluding the auto-config but no luck.",
    replies: 2,
    likes: 4,
    liked: false,
    tag: "doubt",
  },
  {
    id: 3,
    author: "Admin",
    avatar: "AD",
    role: "admin",
    time: "1d ago",
    content:
      "Reminder: Tomorrow's session with the tech lead is at 10:30 AM. Attendance is mandatory. Topic: Microservices Architecture.",
    replies: 0,
    likes: 12,
    liked: false,
    tag: "announcement",
  },
  {
    id: 4,
    author: "Arjun Nair",
    avatar: "AN",
    role: "intern",
    time: "1d ago",
    content:
      "How do I handle pagination in Spring Data JPA? Should I use Pageable or write a custom query?",
    replies: 5,
    likes: 6,
    liked: false,
    tag: "doubt",
  },
  {
    id: 5,
    author: "Mr. Rajesh Sharma",
    avatar: "RS",
    role: "mentor",
    time: "2d ago",
    content:
      "Great work on the API assignments everyone! The overall quality was much better this week. Keep it up. Results will be shared by end of day.",
    replies: 7,
    likes: 15,
    liked: false,
    tag: "general",
  },
];

const roleStyle: Record<string, { label: string; color: string; bg: string }> = {
  mentor: { label: "Mentor", color: "text-indigo-300", bg: "bg-indigo-500/20" },
  intern: { label: "Intern", color: "text-slate-400", bg: "bg-slate-700" },
  admin: { label: "Admin", color: "text-orange-300", bg: "bg-orange-500/20" },
};

const tagStyle: Record<string, string> = {
  announcement: "bg-yellow-400/10 text-yellow-400",
  doubt: "bg-blue-400/10 text-blue-400",
  general: "bg-slate-700 text-slate-400",
};

export default function Discussion() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [filter, setFilter] = useState<"all" | "announcement" | "doubt" | "general">("all");
  const [newPost, setNewPost] = useState("");
  const [tag, setTag] = useState<"doubt" | "general">("general");

  const filtered = filter === "all" ? posts : posts.filter((p) => p.tag === filter);

  const toggleLike = (id: number) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
      )
    );
  };

  const submitPost = () => {
    if (!newPost.trim()) return;
    setPosts((prev) => [
      {
        id: Date.now(),
        author: "You",
        avatar: "YO",
        role: "intern",
        time: "just now",
        content: newPost.trim(),
        replies: 0,
        likes: 0,
        liked: false,
        tag,
      },
      ...prev,
    ]);
    setNewPost("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Discussion & Community</h1>
        <p className="text-slate-400 mt-1 text-sm">Ask mentors, share updates, and collaborate</p>
      </div>

      {/* New post */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-3">
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Ask a question, share an update..."
          rows={3}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 text-sm resize-none focus:outline-none focus:border-indigo-500 transition-colors"
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(["general", "doubt"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={`text-xs px-3 py-1 rounded-full capitalize transition-all ${
                  tag === t
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-700 text-slate-400 hover:text-slate-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={submitPost}
            disabled={!newPost.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm px-5 py-2 rounded-xl font-medium transition-colors"
          >
            Post
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "announcement", "doubt", "general"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
              filter === f
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-slate-300 border border-slate-700"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-3">
        {filtered.map((post) => {
          const rs = roleStyle[post.role];
          return (
            <div key={post.id} className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
              {/* Author row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
                    {post.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-white text-sm font-medium">{post.author}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${rs.bg} ${rs.color}`}>
                        {rs.label}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs">{post.time}</p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full capitalize ${tagStyle[post.tag]}`}>
                  {post.tag}
                </span>
              </div>

              {/* Content */}
              <p className="text-slate-300 text-sm leading-relaxed">{post.content}</p>

              {/* Actions */}
              <div className="flex items-center gap-5 mt-4">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-1.5 text-xs transition-colors ${
                    post.liked ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <span>{post.liked ? "♥" : "♡"}</span>
                  <span>{post.likes}</span>
                </button>
                <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                  <span>💬</span>
                  <span>{post.replies} replies</span>
                </button>
                <button className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                  Reply
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* External links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { name: "Join Discord", desc: "Real-time chat with your batch", icon: "🎮", color: "bg-indigo-600 hover:bg-indigo-500" },
          { name: "Join Slack", desc: "Official team workspace", icon: "💼", color: "bg-green-700 hover:bg-green-600" },
        ].map((l) => (
          <div
            key={l.name}
            className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{l.icon}</span>
              <div>
                <p className="text-white text-sm font-medium">{l.name}</p>
                <p className="text-slate-500 text-xs">{l.desc}</p>
              </div>
            </div>
            <button className={`text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${l.color}`}>
              Join
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}