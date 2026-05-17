import React from "react";
import { motion } from "motion/react";
import { LogIn, Sparkles, ShieldCheck, ArrowRight, UserCircle } from "lucide-react";
import { signInWithGoogle } from "@/lib/firebase";
import { Button, buttonVariants } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { user, loginAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      const from = (location.state as any)?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    }
  }, [user, navigate, location]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleGuestLogin = async () => {
    try {
      loginAsGuest();
    } catch (error) {
      console.error("Guest login failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white mb-6 shadow-xl shadow-primary/20">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">InsightEngine</h1>
          <p className="text-muted-foreground font-medium">Log in to access your business intelligence dashboard.</p>
        </div>

        <div className="bg-white border border-border rounded-[32px] p-8 shadow-2xl space-y-6">
          <div className="space-y-4">
            <Button 
              onClick={handleLogin}
              size="lg" 
              className="w-full h-14 rounded-full text-lg font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/10"
            >
              <LogIn className="w-5 h-5" />
              Sign in with Google
            </Button>
            
            <Button 
              onClick={handleGuestLogin}
              variant="outline"
              size="lg" 
              className="w-full h-14 rounded-full text-lg font-bold flex items-center justify-center gap-3"
            >
              <UserCircle className="w-5 h-5" />
              Continue as Guest
            </Button>

            <p className="text-center text-xs text-muted-foreground px-8 font-medium leading-relaxed">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>

          <div className="pt-6 border-t border-border mt-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">Secure Access</p>
                  <p className="text-xs text-muted-foreground">Your data is encrypted and stored securely on Google Cloud.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <a 
            href="/" 
            className={cn(
              buttonVariants({ variant: "ghost" }), 
              "text-muted-foreground hover:text-primary gap-2"
            )}
          >
            Back to Home <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </div>
  );
}
