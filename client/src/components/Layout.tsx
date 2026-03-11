import { useState, useEffect } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import QuickSetupScreen from "./QuickSetupScreen";
import WelcomeScreen from "./WelcomeScreen";
import ConnectScreen from "./ConnectScreen";
import BusinessTypeSelector from "./BusinessTypeSelector";
import AudienceTab from "./tabs/AudienceTab";
import ContentTab from "./tabs/ContentTab";
import ScheduleTab from "./tabs/ScheduleTab";
import LeadsTab from "./tabs/LeadsTab";
import InsightsTab from "./tabs/InsightsTab";
import CreatorConsoleTab from "./tabs/CreatorConsoleTab";
import InfluenceIndexTab from "./tabs/InfluenceIndexTab";
import FanlinkerTab from "./tabs/FanlinkerTab";
import PulseSyncTab from "./tabs/PulseSyncTab";
import { AppScreen, TabName } from "@/types";
import { cn } from "@/lib/utils";
import { getUserContext, type BusinessType } from "@/lib/userContext";

export default function Layout() {
  const [currentScreen, setCurrentScreen] = useLocalStorage<AppScreen>("creativeamp-screen", "quicksetup");
  const [activeTab, setActiveTab] = useLocalStorage<TabName>("creativeamp-tab", "audience");
  const [showBusinessSelector, setShowBusinessSelector] = useState(false);
  const [userContext, setUserContext] = useState<any>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Load user context on mount
  useEffect(() => {
    const savedContext = localStorage.getItem("creativeamp-user-context");
    if (savedContext) {
      setUserContext(JSON.parse(savedContext));
    }
  }, []);

  const showConnectScreen = () => {
    // Show business selector first if no context exists
    const savedContext = localStorage.getItem("creativeamp-user-context");
    if (!savedContext) {
      setShowBusinessSelector(true);
    } else {
      setCurrentScreen("connect");
    }
  };

  const showMainApp = () => {
    setCurrentScreen("main");
  };

  const handleBusinessTypeSelected = (businessType: BusinessType) => {
    const context = getUserContext(businessType);
    setUserContext(context);
    localStorage.setItem("creativeamp-user-context", JSON.stringify(context));
  };

  const showTab = (tabName: TabName) => {
    setActiveTab(tabName);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "audience":
        return <AudienceTab />;
      case "content":
        return <ContentTab />;
      case "schedule":
        return <ScheduleTab />;
      case "leads":
        return <LeadsTab />;
      case "insights":
        return <InsightsTab />;
      case "creator":
        return <CreatorConsoleTab />;
      case "influence":
        return <InfluenceIndexTab />;
      case "fanlinker":
        return <FanlinkerTab />;
      case "pulsesync":
        return <PulseSyncTab />;
      case "more":
        return renderMoreMenu();
      default:
        return <AudienceTab />;
    }
  };

  const renderMoreMenu = () => {
    return (
      <div className="p-6 max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
            More Features
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-base">
            Advanced tools for creators and influencers
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setActiveTab("creator")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-video text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Creator Console</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage video content across platforms</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setActiveTab("influence")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-chart-line text-green-600 dark:text-green-400 text-xl"></i>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Influence Index</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Real-time performance analytics</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setActiveTab("fanlinker")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-link text-purple-600 dark:text-purple-400 text-xl"></i>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Fanlinker</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Smart link-in-bio builder</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setActiveTab("pulsesync")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-comments text-orange-600 dark:text-orange-400 text-xl"></i>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">PulseSync</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Social CRM for fan communication</p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">Coming Soon</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <i className="fas fa-calendar text-gray-400 text-sm"></i>
              <span className="text-sm text-gray-600 dark:text-gray-400">Schedule Manager</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="fas fa-robot text-gray-400 text-sm"></i>
              <span className="text-sm text-gray-600 dark:text-gray-400">AI Assistant</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="fas fa-handshake text-gray-400 text-sm"></i>
              <span className="text-sm text-gray-600 dark:text-gray-400">Collaboration Hub</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Full-screen QuickSetup
  if (currentScreen === "quicksetup") {
    return (
      <div className="mobile-viewport bg-white shadow-xl">
        <QuickSetupScreen onComplete={showMainApp} />
      </div>
    );
  }

  return (
    <div className="mobile-viewport bg-white shadow-xl">
      <div className="relative h-screen flex flex-col">
        {/* Status Bar */}
        <div className="bg-white px-4 py-2 flex justify-between items-center text-sm font-medium text-gray-800">
          <div className="flex items-center space-x-1">
            <i className="fas fa-signal text-gray-600"></i>
            <span>{new Date().toLocaleTimeString("en-US", { 
              hour: "numeric", 
              minute: "2-digit", 
              hour12: true 
            })}</span>
          </div>
          <div className="flex items-center space-x-1">
            <i className="fas fa-battery-three-quarters text-gray-600"></i>
            <span>87%</span>
          </div>
        </div>

        {/* Header - Clean Apple Style */}
        <header className="bg-white px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">CreativeAMP</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {userContext?.businessType === "music" ? "Music Growth Platform" :
                 userContext?.businessType === "ecommerce" ? "E-commerce Growth Platform" :
                 userContext?.businessType === "saas" ? "SaaS Growth Platform" :
                 userContext?.businessType === "creator" ? "Creator Growth Platform" :
                 userContext?.businessType === "marketing" ? "Marketing Growth Platform" : "Creative Growth Platform"}
              </p>
            </div>
            <button 
              onClick={() => setShowBusinessSelector(true)}
              className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <i className="fas fa-cog text-gray-600 dark:text-gray-300 text-sm"></i>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto pb-20">
          {currentScreen === "welcome" && <WelcomeScreen onGetStarted={showConnectScreen} />}
          {currentScreen === "connect" && <ConnectScreen onContinue={showMainApp} />}
          {currentScreen === "main" && renderTabContent()}
        </main>

        {/* Business Type Selector Modal */}
        {showBusinessSelector && (
          <BusinessTypeSelector
            onComplete={(businessType) => {
              handleBusinessTypeSelected(businessType);
              setShowBusinessSelector(false);
            }}
            onClose={() => {
              setShowBusinessSelector(false);
            }}
          />
        )}

        {/* Bottom Navigation - Apple Style */}
        {currentScreen === "main" && (
          <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 max-w-sm mx-auto">
            <div className="flex items-center justify-around">
              {[
                { 
                  id: "audience", 
                  icon: "fas fa-users", 
                  label: userContext?.customization?.terminology?.audience || "Audience"
                },
                { 
                  id: "content", 
                  icon: userContext?.businessType === "music" ? "fas fa-music" : "fas fa-edit", 
                  label: userContext?.customization?.terminology?.content || "Content"
                },
                { 
                  id: "leads", 
                  icon: userContext?.businessType === "music" ? "fas fa-heart" : "fas fa-user-plus", 
                  label: userContext?.customization?.terminology?.leads || "Leads"
                },
                { 
                  id: "insights", 
                  icon: "fas fa-chart-bar", 
                  label: userContext?.customization?.terminology?.insights || "Insights"
                },
                { 
                  id: "more", 
                  icon: "fas fa-ellipsis-h", 
                  label: "More"
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => showTab(tab.id as TabName)}
                  className={cn(
                    "flex flex-col items-center space-y-1 py-2 px-3 rounded-lg transition-all duration-200",
                    activeTab === tab.id || 
                    (tab.id === "more" && ["creator", "influence", "fanlinker", "pulsesync"].includes(activeTab))
                      ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20" 
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <i className={`${tab.icon} text-base`}></i>
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
