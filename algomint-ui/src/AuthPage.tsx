/**
 * AuthPage.tsx — Sign In / Create Account modal overlay.
 *
 * Renders as a fixed backdrop over the current page (not a separate route).
 * Clicking the backdrop or the ✕ button calls onClose to dismiss.
 * On successful login the token is stored in localStorage and setIsLoggedIn(true)
 * is called, which closes the modal via the handleLogin callback in App.tsx.
 */

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import logoImage from "../logo.png";

interface AuthPageProps {
  setIsLoggedIn: (value: boolean) => void;
  onClose: () => void;
}

interface InputFieldProps {
  id: string;
  name: string;
  type: string;
  placeholder: string;
  icon: React.ReactNode;
  required?: boolean;
}

// ─── InputField ───────────────────────────────────────────────────────────────
// Controlled input with a left-side icon that changes colour on focus.
const InputField = ({ id, name, type, placeholder, icon, required }: InputFieldProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative">
      <div
        className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
          focused ? "text-accent" : "text-gray-500"
        }`}
      >
        {icon}
      </div>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`w-full rounded-lg border bg-gray-900 py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition-colors duration-150 ${
          focused ? "border-accent" : "border-gray-700 hover:border-gray-600"
        }`}
      />
    </div>
  );
};

// ─── AuthPage ─────────────────────────────────────────────────────────────────
// Modal with a tab switcher between Sign In and Create Account.
// After login: token is saved to localStorage, then setIsLoggedIn(true) is
// called (which closes the modal via the App-level handleLogin callback).
// After signup: switches to the Sign In tab so the user can log in immediately.
const AuthPage = ({ setIsLoggedIn, onClose }: AuthPageProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: { currentTarget: HTMLFormElement; preventDefault(): void }) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form.entries());

    const url = isLogin ? "http://localhost:5000/login" : "http://localhost:5000/signup";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (isLogin && result.token) {
        localStorage.setItem("token", result.token);
        setSuccess("Welcome back! Redirecting…");
        setTimeout(() => setIsLoggedIn(true), 800);
      } else if (!isLogin && res.ok) {
        setSuccess("Account created. Please log in.");
        setTimeout(() => {
          setIsLogin(true);
          setSuccess(null);
          formRef.current?.reset();
        }, 1200);
      } else {
        setError(result.message || result.error || "Something went wrong.");
      }
    } catch {
      setError("Could not connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const EmailIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );

  const LockIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );

  const UserIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 1 0-16 0" />
    </svg>
  );

  const switchMode = () => { setIsLogin(!isLogin); setError(null); setSuccess(null); };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-12"
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-xl border border-gray-700 bg-gray-800 p-8 md:p-10">
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-700 hover:text-white"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Logo */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <img
              src={logoImage}
              alt="Algomint Technologies"
              className="h-12 w-12 rounded-xl border border-gray-700 object-cover"
            />
            <div className="text-center">
              <p className="text-sm font-semibold text-white">Algomint Technologies</p>
              <p className="mt-0.5 text-xs text-gray-400">Coding & Internship Guidance</p>
            </div>
          </div>

          {/* Tab switcher */}
          <div className="relative mb-6 flex rounded-lg border border-gray-700 bg-gray-900 p-1">
            <motion.div
              className="absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-md bg-gray-700"
              animate={{ x: isLogin ? 4 : "calc(100% + 4px)" }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
            />
            <button
              type="button"
              id="tab-login"
              onClick={() => { setIsLogin(true); setError(null); setSuccess(null); }}
              className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${
                isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-signup"
              onClick={() => { setIsLogin(false); setError(null); setSuccess(null); }}
              className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${
                !isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: "hidden" }}
                >
                  <InputField id="name" name="name" type="text" placeholder="Full Name" icon={UserIcon} required />
                </motion.div>
              )}
            </AnimatePresence>

            <InputField id="email" name="email" type="email" placeholder="Email address" icon={EmailIcon} required />
            <InputField id="password" name="password" type="password" placeholder="Password" icon={LockIcon} required />

            <AnimatePresence mode="wait">
              {(error || success) && (
                <motion.div
                  key={error ? "error" : "success"}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className={`rounded-lg border px-4 py-3 text-xs font-medium ${
                    error
                      ? "border-red-800 bg-red-950 text-red-400"
                      : "border-green-800 bg-green-950 text-green-400"
                  }`}
                >
                  {error || success}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              id="auth-submit-btn"
              disabled={loading}
              className="w-full rounded-lg bg-accent py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  {isLogin ? "Signing in…" : "Creating account…"}
                </span>
              ) : (
                isLogin ? "Sign In" : "Create Account"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="font-semibold text-accent underline underline-offset-2 transition-colors hover:text-amber-400"
            >
              {isLogin ? "Create one" : "Sign in"}
            </button>
          </p>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-700" />
            <p className="text-xs text-gray-500">or</p>
            <div className="h-px flex-1 bg-gray-700" />
          </div>

          <a
            href="https://forms.cloud.microsoft/r/qTrwWKqwde?origin=lprLink"
            target="_blank"
            rel="noreferrer"
            id="book-demo-btn"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 py-2.5 text-xs font-semibold text-gray-300 transition-colors hover:border-gray-600 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            </svg>
            Book a Free Demo Class
          </a>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
