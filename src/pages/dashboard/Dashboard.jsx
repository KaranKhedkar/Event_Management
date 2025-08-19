import { useState } from "react";
import { Navigate, useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  Calendar, Ticket, Clock, Plus, BarChart2, Check, Users, ArrowLeft,
  ChevronRight, Zap, Menu, X, Sparkles, Trophy, Eye, CheckCircle
} from "lucide-react";

const icons = {
  calendar: Calendar,
  ticket: Ticket,
  clock: Clock,
  plus: Plus,
  chart: BarChart2,
  check: Check,
  users: Users
};

export default function Dashboard() {
  const { loading, isAuthenticated, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate(); 
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) return null;
  if (!isAuthenticated)
    return <Navigate to="/login" state={{ from: location }} replace />;

  const features = getFeatures(profile?.role || "student");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
      
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-xl shadow-lg touch-manipulation"
      >
        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      <div className="flex min-h-screen">
        
        <div className={`${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} 
          fixed lg:relative z-40 w-full max-w-xs lg:max-w-none lg:w-72 h-screen transition-transform duration-300`}>
          
          <div className="h-full bg-white/95 backdrop-blur-xl border-r border-gray-200/50 shadow-xl">
            
            <div className="p-4 lg:p-8 border-b border-gray-200/50">
              <Link to="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 lg:mb-8 touch-manipulation">
                <ArrowLeft className="w-4 h-4 mr-2" />
                <span className="text-sm lg:text-base">Home</span>
              </Link>
              
              <div className="flex items-center space-x-3 lg:space-x-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm lg:text-base">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-lg lg:text-xl font-semibold text-gray-900 truncate">
                    {profile?.full_name || 'User'}
                  </h1>
                  <p className="text-xs lg:text-sm text-gray-500 capitalize">
                    {profile?.role || "Student"}
                  </p>
                </div>
              </div>
            </div>

            <nav className="p-4 lg:p-6 overflow-y-auto">
              <div className="space-y-1 lg:space-y-2">
                {features.map((feature, index) => {
                  const Icon = icons[feature.icon] || Calendar;
                  const isSelected = selectedFeature === index;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => {
                        setSelectedFeature(index);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center p-3 lg:p-3 rounded-xl text-left transition-all touch-manipulation min-h-[48px] ${
                        isSelected
                          ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                          : "text-gray-700 hover:bg-gray-100 active:bg-gray-200"
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                      <span className="font-medium text-sm lg:text-base truncate flex-1">
                        {feature.title}
                      </span>
                      <ChevronRight className={`w-4 h-4 ml-2 flex-shrink-0 transition-transform ${
                        isSelected ? 'rotate-90' : ''
                      }`} />
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>

        {mobileMenuOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black/20 z-30" 
            onClick={() => setMobileMenuOpen(false)} 
          />
        )}

        <div className="flex-1 lg:ml-0 min-w-0">
          <section className="py-8 lg:py-24 bg-gray-50 px-4 lg:px-0">
            <div className="max-w-6xl mx-auto px-0 sm:px-6 lg:px-8">
              <div className="bg-white rounded-2xl lg:rounded-3xl shadow-xl lg:shadow-2xl overflow-hidden">
                <div className="grid lg:grid-cols-2 gap-0">
                  
                  <div className="p-6 sm:p-8 lg:p-16">
                    <div className="flex items-start mb-6">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mr-3 lg:mr-4 flex-shrink-0">
                        {(() => {
                          const Icon = icons[features[selectedFeature]?.icon] || Sparkles;
                          return <Icon className="h-5 w-5 lg:h-6 lg:w-6 text-white" />;
                        })()}
                      </div>
                      <span className="text-indigo-600 font-semibold text-sm lg:text-base">
                        {getStatusText(features[selectedFeature]?.title, profile?.role)}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl lg:text-4xl font-bold text-gray-900 mb-4 lg:mb-6 leading-tight">
                      Ready to enhance your {features[selectedFeature]?.title?.toLowerCase() || "dashboard experience"}?
                    </h2>

                    <p className="text-sm sm:text-base lg:text-lg text-gray-600 mb-6 lg:mb-8 leading-relaxed">
                      Take advantage of all the powerful features available in your {profile?.role} dashboard to maximize your campus event management experience.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 mb-6 lg:mb-8">
                      <button
                        onClick={() => navigate(features[selectedFeature]?.path || '/')}
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-6 lg:px-8 py-3 lg:py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center touch-manipulation min-h-[48px] text-sm lg:text-base"
                      >
                        <Trophy className="mr-2 h-4 w-4 lg:h-5 lg:w-5" />
                        {getActionText(features[selectedFeature]?.title, profile?.role)}
                      </button>
                      <button
                        onClick={() => setSelectedFeature((prev) => (prev + 1) % features.length)}
                        className="border-2 border-gray-200 hover:border-indigo-500 hover:text-indigo-600 active:border-indigo-600 active:text-indigo-700 text-gray-700 px-6 lg:px-8 py-3 lg:py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center touch-manipulation min-h-[48px] text-sm lg:text-base"
                      >
                        <Eye className="mr-2 h-4 w-4 lg:h-5 lg:w-5" />
                        Next Feature
                      </button>
                    </div>

                
                  </div>

                  <div className="bg-gradient-to-br from-indigo-800 via-purple-800 to-indigo-800 p-6 sm:p-8 lg:p-16 text-white">
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4 sm:mb-6 lg:mb-8">What you get:</h3>
                    <div className="space-y-3 sm:space-y-4 lg:space-y-6">
                      {features[selectedFeature]?.benefits?.map((benefit, index) => (
                        <div key={index} className="flex items-start">
                          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-indigo-200 mr-3 sm:mr-4 mt-0.5 sm:mt-1 flex-shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold mb-1 text-sm sm:text-base">
                              {benefit}
                            </div>
                            <div className="text-indigo-100 text-xs sm:text-sm leading-relaxed">
                              {getBenefitDescription(benefit)}
                            </div>
                          </div>
                        </div>
                      )) || []}
                    </div>

                    <div className="mt-6 lg:mt-8 pt-6 lg:pt-8 border-t border-indigo-800">
                      <div className="flex items-center justify-between text-xs lg:text-sm">
                        <span className="text-indigo-200">Feature {selectedFeature + 1} of {features.length}</span>
                        <span className="text-indigo-200 capitalize">{profile?.role} Dashboard</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function getStatusText(title, role) {
  const statusMap = {
    "Pending Approvals": "Administrative",
    "All Events": "Management",
    "User Management": "Administrative",
    "Create Event": "Organizer Tools",
    "My Events": "Event Management",
    "Analytics": "Performance",
    "Browse Events": "Discovery",
    "My Registrations": "Personal",
  };
  
  return statusMap[title] || "Dashboard";
}

function getRoleDescription(role) {
  const roleMap = {
    "admin": "Full system access",
    "organizer": "Event creation & management", 
    "student": "Browse & register for events"
  };
  
  return roleMap[role] || "User access";
}

function getBenefitDescription(benefit) {
  const descriptions = {
    "Quick approval workflow": "Streamlined process for fast decisions",
    "Quality control system": "Maintain high event standards",
    "Organizer feedback tools": "Direct communication with event creators",
    "Bulk approval actions": "Process multiple events efficiently",
    "Event categorization": "Organize events by type and category",
    "Real-time event monitoring": "Live updates and status tracking",
    "Advanced filtering system": "Find events with precision",
    "Performance analytics": "Data-driven insights",
    "Admin control panel": "Complete system oversight",
    "Event status tracking": "Monitor all event stages",
    "Role-based access control": "Secure permission management",
    "User activity monitoring": "Track user engagement",
    "Permission management": "Control user capabilities",
    "Account verification": "Ensure user authenticity",
    "Security oversight": "Maintain platform security"
  };
  
  return descriptions[benefit] || "Enhanced functionality for better experience";
}

function getActionText(title, role) {
  const actionMap = {
    "Pending Approvals": "Review Approvals",
    "All Events": "Manage Events", 
    "User Management": "Manage Users",
    "Create Event": "Create New Event",
    "My Events": "View My Events",
    "Analytics": "View Analytics",
    "Browse Events": "Browse Events",
    "My Registrations": "View Registrations",
    "Event History": "View History"
  };
  
  return actionMap[title] || "Get Started";
}

function getFeatures(role) {
  switch (role) {
    case "admin":
      return [
        {
          title: "Pending Approvals",
          description: "Review and approve new events submitted by organizers. Maintain quality standards and provide feedback to ensure exceptional campus experiences.",
          benefits: ["Quick approval workflow",  "Bulk approval actions", "Event categorization"],
          icon: "check",
          path: "/approvals"
        },
        {
          title: "All events",
          description: "Discover exciting campus events tailored to your interests and schedule preferences with smart recommendations.",
          benefits: ["Smart event discovery", "Advanced filtering", "Interest tracking"],
          icon: "calendar",
          path: "/events"
        },
        {
          title: "User Management",
          description: "Control user access, manage roles, and monitor platform activity across all users with advanced security features.",
          benefits: ["Role-based access control", "Permission management", "Account verification"],
          icon: "users",
          path: "/users"
        }
      ];
    case "organizer":
      return [
        {
          title: "Create Event",
          description: "Design and launch engaging campus events with our comprehensive event creation tools and automated promotion system.",
          benefits: ["Event creator", "Smart scheduling tools", "Template library"],
          icon: "plus",
          path: "/create-event"
        },
        {
          title: "My Events",
          description: "Track and manage all your created events from draft to completion with powerful analytics and attendee management tools.",
          benefits: ["Event performance tracking","Attendee management",  "Communication tools"],
          icon: "calendar",
          path: "/my-events"
        },
        {
          title: "All Events",
          description: "Discover exciting campus events tailored to your interests and schedule preferences with smart recommendations.",
          benefits: ["Smart event discovery", "Advanced filtering", "Interest tracking"],
          icon: "calendar",
          path: "/events"
        }
      ];
    default:
      return [
        {
          title: "All events",
          description: "Discover exciting campus events tailored to your interests and schedule preferences with smart recommendations.",
          benefits: ["Smart event discovery", "Advanced filtering", "Interest tracking"],
          icon: "calendar",
          path: "/events"
        },
        {
          title: "My Registrations",
          description: "Manage your event registrations and stay updated on all your upcoming activities with smart reminders and QR access.",
          benefits: ["Registration tracking", "Calendar integration", "QR code access"],
          icon: "ticket",
          path: "/my-registrations"
        }
      ];
  }
}
