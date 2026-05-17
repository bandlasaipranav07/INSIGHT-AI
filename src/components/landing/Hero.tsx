import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { DashboardMockup } from "@/components/charts/DashboardMockup";
import { ArrowRight, PlayCircle, BarChart3 } from "lucide-react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";

export function Hero() {
  const { loadDemoData } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleDemo = () => {
    loadDemoData();
    navigate(user ? "/dashboard" : "/login");
  };

  const uploadPath = user ? "/upload" : "/login";

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] pointer-events-none overflow-hidden text-foreground">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-primary opacity-[0.05] blur-[120px] rounded-full" />
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary opacity-10 blur-[100px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-secondary opacity-30 blur-[100px] rounded-full animate-pulse" />
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-[10px] font-bold text-primary tracking-widest uppercase mb-6">
            Investor-Ready Analytics
          </span>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60 leading-none">
            Your AI Business Analyst <br className="hidden md:block" /> in 60 Seconds
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Upload business data, ask questions, uncover risks, and generate AI-powered decision reports instantly. No data science degree required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link to={uploadPath}>
              <Button size="lg" className="rounded-full px-8 h-14 text-base gap-2 group shadow-xl shadow-primary/20">
                Upload Dataset <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="secondary" 
              type="button"
              className="rounded-full px-8 h-14 text-base gap-2 font-bold border border-primary/10"
              onClick={handleDemo}
            >
              <PlayCircle className="w-4 h-4 text-primary" /> Try Demo Dataset
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative max-w-5xl mx-auto"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-2xl blur opacity-20 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
          <div className="relative glass rounded-2xl overflow-hidden shadow-2xl p-4 md:p-6 border border-primary/10 bg-white/50">
            <DashboardMockup />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
