import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../contexts/AuthContext'
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn, 
  Sparkles, 
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  UserCheck,
  ArrowLeft,
  Home,
  Chrome,
  Loader2
} from 'lucide-react'

function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isRegistered = searchParams.get('registered') === 'true'
  
  const { user, loading: authLoading } = useAuth()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/')
    }
  }, [user, authLoading, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      })

      if (error) throw error
      
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true)
    setError('')
    
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`
        }
      })

      if (error) throw error
      
    } catch (error) {
      setError(error.message)
      setGoogleLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
            <Calendar className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">FestNest</h2>
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10">
        <Link
          to="/"
          className="group inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 bg-white hover:bg-gray-50 text-gray-700 hover:text-indigo-600 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 text-sm sm:text-base"
        >
          <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2 group-hover:-translate-x-1 transition-transform" />
          <Home className="h-4 w-4 mr-1 sm:mr-2 hidden sm:block" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </Link>
      </div>

      <div className="flex items-center justify-center min-h-screen py-16 px-4 sm:py-12">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 border border-gray-100">
            {isRegistered && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-3 sm:px-4 py-3 rounded-xl sm:rounded-2xl mb-6 flex items-start">
                <CheckCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                <span className="text-sm leading-relaxed">Account created successfully! Please sign in.</span>
              </div>
            )}

            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl sm:rounded-2xl mb-3 sm:mb-4 shadow-lg relative group hover:scale-105 transition-transform duration-300">
                <Calendar className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400 animate-pulse" />
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Welcome to FestNest
              </h2>
              <p className="text-gray-600 text-sm sm:text-base">
                Sign in to manage your campus events
              </p>
            </div>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-3 rounded-xl sm:rounded-2xl mb-6 flex items-start">
                <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                <span className="text-sm leading-relaxed break-words">{error}</span>
              </div>
            )}

            <button
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="group w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl border border-gray-200 hover:border-gray-300 flex items-center justify-center mb-6 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base min-h-[48px] sm:min-h-[56px]"
            >
              <div className="relative flex items-center">
                {googleLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2 sm:mr-3 text-indigo-600" />
                    <span className="hidden sm:inline">Signing in with Google...</span>
                    <span className="sm:hidden">Signing in...</span>
                  </>
                ) : (
                  <>
                    <Chrome className="h-5 w-5 mr-2 sm:mr-3 text-blue-500" />
                    <span className="hidden sm:inline">Continue with Google</span>
                    <span className="sm:hidden">Google Sign In</span>
                    <Sparkles className="h-4 w-4 ml-1 sm:ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500" />
                  </>
                )}
              </div>
            </button>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 sm:px-4 bg-white text-gray-500 font-medium">
                  <span className="hidden sm:inline">Or continue with email</span>
                  <span className="sm:hidden">Or use email</span>
                </span>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    disabled={loading || googleLoading}
                    className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-3.5 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-base"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    disabled={loading || googleLoading}
                    className="w-full pl-10 sm:pl-12 pr-12 py-3.5 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-base"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    disabled={loading || googleLoading}
                    className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors disabled:cursor-not-allowed w-12 justify-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="group w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center relative overflow-hidden text-base min-h-[48px] sm:min-h-[56px]"
              >
                {!loading && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                )}
                
                <div className="relative flex items-center">
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-5 w-5 mr-2 group-hover:translate-x-1 transition-transform" />
                      Sign In
                      <Sparkles className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                  )}
                </div>
              </button>
            </form>

            <div className="mt-5 sm:mt-6 text-center">
              <Link 
                to="/forgot-password" 
                className="text-sm text-indigo-600 hover:text-indigo-500 transition-colors inline-block py-2 px-1"
              >
                Forgot your password?
              </Link>
            </div>

            <div className="mt-5 sm:mt-6 text-center">
              <p className="text-gray-600 mb-2 text-sm sm:text-base">Don't have an account?</p>
              <Link 
                to="/register" 
                className="inline-flex items-center text-indigo-600 font-semibold hover:text-indigo-500 transition-colors group py-2 px-1 text-sm sm:text-base"
              >
                <UserCheck className="h-4 w-4 mr-1 sm:mr-2 group-hover:scale-110 transition-transform" />
                Create Account
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-gray-200">
              <div className="flex items-center justify-center text-gray-500 text-xs sm:text-sm">
                <Sparkles className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="text-center">Secure login powered by Supabase</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login