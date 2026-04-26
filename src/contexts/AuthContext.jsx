import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../supabase";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      if (initialized) {
        console.log("🔄 AuthContext: Already initialized, skipping...");
        return;
      }

      try {
        console.log("🔄 AuthContext: Starting initialization...");

        const timeout = setTimeout(() => {
          if (mounted && !initialized) {
            console.log("⚠️ AuthContext: Timeout - showing logged out");
            setLoading(false);
            setInitialized(true);
          }
        }, 2000);

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        clearTimeout(timeout);

        if (!mounted) return;

        if (error) {
          console.error("❌ AuthContext: Session error:", error);
          setLoading(false);
          setInitialized(true);
          return;
        }

        if (session?.user) {
          console.log("✅ AuthContext: Session found for:", session.user.email);
          setUser(session.user);

          fetchProfile(session.user.id).catch((err) => {
            console.warn("⚠️ AuthContext: Profile fetch failed:", err);
          });
        } else {
          console.log("ℹ️ AuthContext: No session found");
        }

        setLoading(false);
        setInitialized(true);
        console.log("✅ AuthContext: Initialization complete");
      } catch (error) {
        console.error("❌ AuthContext: Initialization error:", error);
        if (mounted) {
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log(
        "🔄 AuthContext: Auth event:",
        event,
        session?.user?.email || "no user"
      );

      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id).catch(console.warn);

        if (loading) {
          setLoading(false);
        }
      } else if (event === "SIGNED_OUT") {
        console.log("✅ AuthContext: User signed out successfully");
        setUser(null);
        setProfile(null);

        if (loading) {
          setLoading(false);
        }
      }
    });

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;

      console.log(" AuthContext: Profile loaded for:", data.full_name);
      setProfile(data);
    } catch (error) {
      console.warn(" AuthContext: Profile fetch error:", error);
    }
  };

  const signOut = async () => {
    try {
      console.log("🔄 AuthContext: Starting logout...");

      setUser(null);
      setProfile(null);

      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("❌ AuthContext: Logout API error:", error);
      }

      try {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith("sb-")) {
            localStorage.removeItem(key);
          }
        });

        Object.keys(sessionStorage).forEach((key) => {
          if (key.startsWith("sb-")) {
            sessionStorage.removeItem(key);
          }
        });
      } catch (storageError) {
        console.warn("⚠️ AuthContext: Storage clear error:", storageError);
      }
    } catch (error) {
      console.error("❌ AuthContext: Logout failed:", error);

      setUser(null);
      setProfile(null);

      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {
        console.warn("Storage clear failed:", e);
      }

      console.log("🔄 AuthContext: Force logout completed");
    }
  };

  const value = {
    user,
    profile,
    loading,
    signOut,
    isAuthenticated: !!user,
    isStudent: profile?.role === "student",
    isOrganizer: profile?.role === "organizer",
    isAdmin: profile?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};







