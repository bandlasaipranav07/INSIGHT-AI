import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BarChart3, User as UserIcon, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md"
    >
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="text-foreground">InsightAI</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link to="/#features" className="hover:text-primary transition-colors">Features</Link>
          <Link to="/#demo" className="hover:text-primary transition-colors">Demo</Link>
          <Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/dashboard">
                <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-primary">
                  <UserIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">{user.displayName || "Dashboard"}</span>
                </Button>
              </Link>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button variant="ghost" className="text-muted-foreground hover:text-primary">Login</Button>
            </Link>
          )}
          <Link to="/upload">
            <Button type="button" className="rounded-full px-6 shadow-lg shadow-primary/20">Upload Data</Button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}
