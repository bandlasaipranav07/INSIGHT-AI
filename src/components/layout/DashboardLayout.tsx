import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Upload, 
  Lightbulb, 
  FilePieChart, 
  Settings, 
  LogOut,
  BarChart3,
  ChevronRight,
  CloudCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { useAuth } from "@/context/AuthContext";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Upload, label: "Upload Data", path: "/upload" },
  { icon: Lightbulb, label: "AI Insights", path: "/insights" },
  { icon: FilePieChart, label: "Reports", path: "/reports" },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const [usage, setUsage] = React.useState({ count: 0, limit: 100 });

  React.useEffect(() => {
    if (user?.uid) {
      const fetchUsage = async () => {
        try {
          const res = await fetch(`/api/user/usage?userId=${user.uid}`);
          if (res.ok) {
            const data = await res.json();
            setUsage(data);
          }
        } catch (err) {
          console.error("Failed to fetch usage:", err);
        }
      };
      fetchUsage();

      const handleUsageUpdate = (e: any) => {
        setUsage(e.detail);
      };
      window.addEventListener('usage-updated', handleUsageUpdate as EventListener);
      return () => window.removeEventListener('usage-updated', handleUsageUpdate as EventListener);
    }
  }, [user]);

  const usagePercent = Math.min(100, Math.round((usage.count / usage.limit) * 100)) || 0;

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error("Error attempting to enable fullscreen:", err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden text-foreground selection:bg-primary/20">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: collapsed ? 80 : 256 }}
        className="border-r border-border flex flex-col hidden md:flex bg-white relative z-20"
      >
        <div className={cn("p-6 flex items-center", collapsed ? "justify-center" : "justify-between")}>
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-foreground whitespace-nowrap">InsightAI</motion.span>}
          </Link>
        </div>

        <ScrollArea className="flex-1 px-4">
          <div className="space-y-1 py-4">
            {sidebarItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full gap-3 h-11 px-4 text-sm font-medium transition-all",
                    collapsed ? "justify-center" : "justify-start",
                    location.pathname === item.path 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap">{item.label}</motion.span>}
                  {!collapsed && location.pathname === item.path && (
                    <motion.div layoutId="active" className="ml-auto">
                      <ChevronRight className="w-3 h-3" />
                    </motion.div>
                  )}
                </Button>
              </Link>
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 mt-auto space-y-2">
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-secondary/50 rounded-xl p-4 mb-4 border border-border">
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2">Usage</p>
              <div className="flex justify-between text-[11px] mb-1">
                <span>AI Queries</span>
                <span>{usagePercent}%</span>
              </div>
              <div className="w-full h-1 bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${usagePercent}%` }} />
              </div>
            </motion.div>
          )}
          
          <Separator className="bg-border mb-4" />
          
          <Button variant="ghost" className={cn("w-full gap-3 h-11 text-muted-foreground hover:text-primary", collapsed ? "justify-center" : "justify-start")}>
            <Settings className="w-4 h-4 shrink-0" /> {!collapsed && <span>Settings</span>}
          </Button>
          <Button 
            onClick={handleLogout}
            variant="ghost" 
            className={cn("w-full gap-3 h-11 text-red-500 hover:text-red-600 hover:bg-red-500/10", collapsed ? "justify-center" : "justify-start")}
          >
            <LogOut className="w-4 h-4 shrink-0" /> {!collapsed && <span>Logout</span>}
          </Button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Header */}
        <header className="h-14 border-b border-border flex items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex text-muted-foreground hover:text-primary"
            >
              {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </Button>
            <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {sidebarItems.find(item => item.path === location.pathname)?.label || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-emerald-500 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10">
              <CloudCheck className="w-3 h-3" />
              Synced
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full h-8 px-3 text-[10px] font-bold uppercase tracking-wider gap-2 border-primary/20 text-primary hover:bg-primary/5"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              {isFullscreen ? "Exit Fullscreen" : "Full Screen"}
            </Button>
            <div className="flex items-center gap-3 ml-2 border-l border-border pl-4">
              <div className="hidden lg:block text-right">
                <p className="text-[11px] font-bold leading-none mb-1">{user?.displayName || "User"}</p>
                <p className="text-[9px] text-muted-foreground leading-none">{user?.email}</p>
              </div>
              <Avatar className="h-8 w-8 border border-border shadow-sm">
                <AvatarImage src={user?.photoURL || "https://github.com/shadcn.png"} />
                <AvatarFallback>{user?.displayName?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <ScrollArea className="h-[calc(100vh-3.5rem)] w-full bg-[#F8FAFC]">
          <div className="p-4 md:p-10 max-w-7xl mx-auto w-full min-h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </ScrollArea>
        <Toaster theme="light" position="top-right" closeButton />
      </main>
    </div>
  );
}
