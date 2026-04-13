"use client";

import React, { useEffect, useState } from "react";
import { Lock, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Button from "./ui/Button";

const SESSION_DURATION = 4 * 60 * 60 * 1000; // 1 min for testing
const AUTH_TS_KEY = "cms_auth_ts";

function isSessionValid() {
  try {
    const ts = localStorage.getItem(AUTH_TS_KEY);
    if (!ts) return false;
    return Date.now() - Number(ts) < SESSION_DURATION;
  } catch {
    return false;
  }
}

export default function CmsGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);       // ✅ track hydration
  const [isAllowed, setIsAllowed] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    // ✅ Now we're on the client — check localStorage synchronously
    if (isSessionValid()) {
      setIsAllowed(true);
    } else {
      // Fallback: verify with server
      fetch("/api/auth/verify-token", { method: "POST" })
        .then((res) => {
          if (res.ok) {
            localStorage.setItem(AUTH_TS_KEY, Date.now().toString());
            setIsAllowed(true);
          } else {
            localStorage.removeItem(AUTH_TS_KEY);
          }
        })
        .catch(() => { });
    }
    setMounted(true); // ✅ reveal UI only after check is done
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!password.trim()) { setError("Please enter the password"); return; }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      if (res.ok) {
        localStorage.setItem(AUTH_TS_KEY, Date.now().toString());
        setIsAllowed(true);
        router.refresh();
      } else {
        setError("Incorrect password");
        setPassword("");
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch (err) {
      setError("Something went wrong while verifying. Please retry.");
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleVerify(e);
  };

  // ✅ Render nothing until client has checked localStorage — eliminates flicker
  if (!mounted) return null;

  if (isAllowed) return children;

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-background px-4 overflow-hidden">
      {/* Background decorative gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-main/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-main/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-main to-primary-main/80 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary-main/20">
            <ShieldCheck size={28} className="text-white" />
          </div>
          <h2 className="heading-h3 text-main">CMS Access</h2>
          <p className="caption text-secondary mt-2">
            Enter the secure password to manage content on{" "}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded-r4 text-xs font-mono text-main/80">
              {pathname}
            </code>
          </p>
        </div>

        {/* Login Card */}
        <div
          className={`bg-white rounded-r24 border border-gray-100 shadow-[0_8px_40px_rgba(0,0,0,0.06)] p-6 sm:p-8 transition-transform duration-300 ${shake ? "animate-shake" : ""
            }`}
          role="dialog"
          aria-labelledby="cms-login-heading"
          aria-describedby="cms-login-desc"
        >
          <form onSubmit={handleVerify} className="space-y-6">
            <h3 id="cms-login-heading" className="text-sm font-semibold text-main uppercase tracking-[0.16em] text-center">
              Secure Dashboard Login
            </h3>
            <p id="cms-login-desc" className="sr-only">
              Enter the CMS password to unlock protected content.
            </p>

            {/* Password input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-main flex items-center gap-2">
                <Lock size={14} className="text-secondary" />
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(""); // clear error on typing
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter CMS password"
                  autoFocus
                  autoComplete="current-password"
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? "pw-error" : undefined}
                  className={`w-full px-4 py-3.5 pr-12 rounded-r16 border-2 text-sm transition-all duration-200 outline-none bg-gray-50/50 ${error
                      ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-gray-200 focus:border-primary-main focus:ring-2 focus:ring-primary-main/10"
                    }`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-r8 hover:bg-gray-100 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff size={16} className="text-secondary" />
                  ) : (
                    <Eye size={16} className="text-secondary" />
                  )}
                </button>
              </div>

              {error && (
                <div
                  id="pw-error"
                  role="alert"
                  className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-100 rounded-r8 mt-1.5"
                >
                  <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading}
              aria-live="polite"
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-r16 bg-gradient-to-r from-primary-main to-green-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary-main/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Unlock Dashboard
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </form>
        </div>


      </div>

      {/* Shake animation for failed password */}
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 50%, 90% { transform: translateX(-6px); }
          30%, 70% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}