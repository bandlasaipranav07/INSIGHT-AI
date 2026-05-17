
import { Link } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { DashboardMockup } from "@/components/charts/DashboardMockup";
import { BusinessQuestionInput } from "@/components/analytics/BusinessQuestionInput";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { AlertCircle, FileText, Database, Activity, Zap, Sparkles, BarChart3 } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { data, schema, fileInfo, loadDemoData, resetData } = useData();

  if (data.length === 0) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative mb-8"
        >
          <div className="absolute inset-0 bg-primary/10 blur-[60px] rounded-full" />
          <div className="relative w-24 h-24 rounded-[32px] bg-secondary border border-border flex items-center justify-center text-primary shadow-2xl">
            <Database className="w-10 h-10" />
          </div>
        </motion.div>
        
        <div className="max-w-md space-y-4">
          <h2 className="text-4xl font-black tracking-tighter">Ready for Analysis?</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Your workspace is empty. Upload a CSV or Excel file to unlock AI-powered business insights.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-12 w-full max-w-sm">
          <Link 
            to="/upload" 
            className={cn(
              buttonVariants({ size: "lg" }),
              "flex-1 rounded-full h-14 text-lg font-bold shadow-xl shadow-primary/20"
            )}
          >
            Upload Dataset
          </Link>
          <Button onClick={loadDemoData} variant="outline" size="lg" className="flex-1 rounded-full h-14 text-lg font-bold">
            Try Demo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="rounded-full bg-primary/5 text-primary border-primary/20 px-3 py-1 text-[10px] font-bold tracking-widest uppercase">
              Live Intelligence
            </Badge>
          </div>
          <h1 className="text-5xl font-black tracking-tighter mb-2">Business Command Center</h1>
          <p className="text-muted-foreground text-lg font-medium">
            Analyzing <span className="text-foreground">{fileInfo?.name || "current dataset"}</span> with AI Copilot.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={resetData} 
            className="rounded-full border-border text-red-500 hover:text-red-600 hover:bg-red-50 transition-all font-bold"
          >
            Clear Workspace
          </Button>
          <Link 
            to="/upload" 
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-full border-border hover:bg-secondary transition-all"
            )}
          >
            Switch Dataset
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<Activity className="w-5 h-5" />} 
          label="Total Rows" 
          value={data.length.toLocaleString()} 
          detail="Processable records"
        />
        <StatCard 
          icon={<FileText className="w-5 h-5" />} 
          label="Data Signals" 
          value={schema.length} 
          detail="Active columns tracked"
        />
        <StatCard 
          icon={<Zap className="w-5 h-5" />} 
          label="AI Readiness" 
          value="High" 
          detail="Optimized for insights"
          color="text-emerald-500"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-sm uppercase tracking-[0.2em] text-muted-foreground">Ask anything about your data</h3>
        </div>
        <BusinessQuestionInput />
      </div>
      
      <div className="pt-8 border-t border-border">
        <div className="flex items-center gap-2 mb-8">
          <BarChart3 className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-sm uppercase tracking-[0.2em] text-muted-foreground">General Visual Overview</h3>
        </div>
        <DashboardMockup />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, detail, color = "text-primary" }: any) {
  return (
    <div className="group bg-white border border-border rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-10 h-10 rounded-2xl bg-secondary flex items-center justify-center transition-transform duration-500 group-hover:scale-110", color)}>
          {icon}
        </div>
        <div className="h-1 w-8 bg-border rounded-full" />
      </div>
      <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
      <h4 className="text-3xl font-black tracking-tight mb-1">{value}</h4>
      <p className="text-xs text-muted-foreground/60 font-medium">{detail}</p>
    </div>
  );
}
