import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../supabase";
import { useAuth } from "../contexts/AuthContext";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Chrome,
  Loader2,
} from "lucide-react";

/* ─── Left panel bullet points ────────────────────────────────────────────── */
const PERKS = [
  "Discover and register for campus events in seconds",
  "QR code check-in — no paperwork, no queues",
  "Live event discussions and photo galleries",
  "Role-based access for students, organizers & admins",
];

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRegistered = searchParams.get("registered") === "true";

  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && user) navigate("/");
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/` },
      });
      if (error) throw error;
    } catch (err) {
      setError(err.message);
      setGoogleLoading(false);
    }
  };

  /* ── Auth loading ─────────────────────────────────────────────────────── */
  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 bg-violet-700 rounded-xl flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <span className="text-sm font-semibold text-stone-900">Festee</span>
          <Loader2 className="h-5 w-5 text-violet-700 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex">

      {/* ── Left panel (brand + perks) — hidden on mobile ─────────────────── */}
      <div className="hidden lg:flex lg:w-[44%] bg-violet-700 flex-col justify-between p-12 xl:p-16 flex-shrink-0">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">Festee</span>
        </Link>

        {/* Hero text */}
        <div>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-[1.1] tracking-tight">
            Your campus,<br />always in motion.
          </h1>
          <p className="mt-4 text-violet-200 text-base leading-relaxed max-w-sm">
            Everything you need to discover, register, and experience the best events on campus.
          </p>

          {/* Perks list */}
          <ul className="mt-10 space-y-3.5">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-violet-300 flex-shrink-0 mt-0.5" />
                <span className="text-violet-100 text-sm leading-relaxed">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom footer */}
        <p className="text-violet-300 text-xs">
          © {new Date().getFullYear()} Festee · Campus Event Platform
        </p>
      </div>

      {/* ── Right panel (form) ───────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-violet-700 rounded-lg flex items-center justify-center">
              <Calendar className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-stone-900 text-base">Festee</span>
          </Link>
          <Link to="/" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors">
            ← Home
          </Link>
        </div>

        {/* Centered form */}
        <div className="flex-1 flex items-center justify-center px-6 py-10 lg:px-16">
          <div className="w-full max-w-md">

            {/* Header */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-stone-500">
                Sign in to your Festee account
              </p>
            </div>

            {/* Success banner from registration */}
            {isRegistered && (
              <div className="mb-6 flex items-start gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-green-700">
                  Account created! You can now sign in.
                </span>
              </div>
            )}

            {/* Error banner */}
            {error && (
              <div className="mb-6 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}

            {/* Google sign-in */}
            <button
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-stone-300 hover:border-stone-400 hover:bg-stone-50 text-stone-700 font-medium text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-stone-500" />
              ) : (
                <Chrome className="h-4 w-4 text-stone-500" />
              )}
              {googleLoading ? "Connecting…" : "Continue with Google"}
            </button>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-stone-200" />
              <span className="text-xs text-stone-400 font-medium">or sign in with email</span>
              <div className="flex-1 h-px bg-stone-200" />
            </div>

            {/* Email/password form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-stone-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={loading || googleLoading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="pl-10 pr-4 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-stone-700">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    disabled={loading || googleLoading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
                ) : (
                  <>Sign In <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </form>

            {/* Footer link */}
            <p className="mt-6 text-center text-sm text-stone-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-violet-700 hover:text-violet-700 transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;







