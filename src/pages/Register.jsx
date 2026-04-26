import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Building2,
  Calendar,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Chrome,
  Shield,
  GraduationCap,
  Settings,
  Loader2,
} from "lucide-react";

const departments = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business Administration",
  "Arts & Literature",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
];

const ROLE_OPTS = [
  { value: "student",   label: "Student",           Icon: GraduationCap },
  { value: "organizer", label: "Organizer / Faculty", Icon: Settings      },
];

/* ── Left panel bullet points ────────────────────────────────────────────── */
const PERKS = [
  "Discover events by department, category, or date",
  "Instant QR code on every registration",
  "Engage with live event discussions",
  "Manage events and check-ins as an organizer",
];

function Register() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    role: "student",
    department: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleGoogleSignUp = async () => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!formData.email || !formData.password || !formData.full_name) {
      setError("Please fill in all required fields.");
      setLoading(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });
      if (signUpError) throw signUpError;

      await new Promise((r) => setTimeout(r, 1000));

      const { error: insertError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        email: formData.email,
        full_name: formData.full_name,
        role: formData.role,
        department: formData.department || null,
        phone: formData.phone || null,
      });
      if (insertError) throw insertError;

      await supabase.auth.signOut();
      window.location.href = "/login?registered=true";
    } catch (err) {
      setError(`Registration failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ───────────────────────────────────────────────────── */
  if (success) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <div className="bg-white border border-stone-200 rounded-xl shadow-sm p-8 max-w-sm w-full text-center">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="h-7 w-7 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-2">Account created!</h2>
          <p className="text-sm text-stone-500 leading-relaxed mb-6">
            Welcome to Festee. You can now sign in to start exploring campus events.
          </p>
          <div className="space-y-3">
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm rounded-lg transition-colors"
            >
              Sign In Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-stone-300 hover:bg-stone-50 text-stone-700 font-medium text-sm rounded-lg transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex">

      {/* ── Left panel (brand + perks) — hidden on mobile ─────────────────── */}
      <div className="hidden lg:flex lg:w-[44%] bg-violet-700 flex-col justify-between p-12 xl:p-16 flex-shrink-0">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">Festee</span>
        </Link>

        <div>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-[1.1] tracking-tight">
            Join your<br />campus community.
          </h1>
          <p className="mt-4 text-violet-200 text-base leading-relaxed max-w-sm">
            Create your account to start discovering and managing the events that shape campus life.
          </p>
          <ul className="mt-10 space-y-3.5">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-violet-300 flex-shrink-0 mt-0.5" />
                <span className="text-violet-100 text-sm leading-relaxed">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-violet-300 text-xs">
          © {new Date().getFullYear()} Festee · Campus Event Platform
        </p>
      </div>

      {/* ── Right panel (form) ───────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">

        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white flex-shrink-0">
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

        <div className="flex-1 flex items-start justify-center px-6 py-10 lg:px-16">
          <div className="w-full max-w-md">

            {/* Header */}
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                Create your account
              </h2>
              <p className="mt-1.5 text-sm text-stone-500">
                Takes less than a minute. Free forever.
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div className="mb-5 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}

            {/* Google */}
            <button
              onClick={handleGoogleSignUp}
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
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-stone-200" />
              <span className="text-xs text-stone-400 font-medium">or register with email</span>
              <div className="flex-1 h-px bg-stone-200" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full name */}
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-stone-700 mb-1.5">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    name="full_name"
                    required
                    autoComplete="name"
                    disabled={loading || googleLoading}
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="pl-10 pr-4 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-stone-700 mb-1.5">
                  Email address <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="reg-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    disabled={loading || googleLoading}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@university.edu"
                    className="pl-10 pr-4 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="reg-role" className="block text-sm font-medium text-stone-700 mb-1.5">
                  I am a… <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTS.map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, role: value }))}
                      disabled={loading || googleLoading}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                        formData.role === value
                          ? "border-violet-600 bg-violet-50 text-violet-700"
                          : "border-stone-300 bg-white text-stone-600 hover:border-stone-400 hover:bg-stone-50"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Department */}
              <div>
                <label htmlFor="reg-dept" className="block text-sm font-medium text-stone-700 mb-1.5">
                  Department
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none z-10" />
                  <select
                    id="reg-dept"
                    name="department"
                    disabled={loading || googleLoading}
                    value={formData.department}
                    onChange={handleChange}
                    className="pl-10 pr-4 py-2.5 appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-stone-700 mb-1.5">
                  Phone number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="reg-phone"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    disabled={loading || googleLoading}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="pl-10 pr-4 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Passwords — side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-pw" className="block text-sm font-medium text-stone-700 mb-1.5">
                    Password <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                    <input
                      id="reg-pw"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      required
                      autoComplete="new-password"
                      disabled={loading || googleLoading}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min. 6 characters"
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

                <div>
                  <label htmlFor="reg-confirm-pw" className="block text-sm font-medium text-stone-700 mb-1.5">
                    Confirm <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                    <input
                      id="reg-confirm-pw"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      required
                      autoComplete="new-password"
                      disabled={loading || googleLoading}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat password"
                      className="pl-10 pr-10 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                      aria-label={showConfirmPassword ? "Hide" : "Show"}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</>
                ) : (
                  <>Create Account <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-stone-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-700 hover:text-violet-700 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;







