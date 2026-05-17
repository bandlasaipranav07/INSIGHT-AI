import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  AlertCircle,
  ArrowRight,
  Plus
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { AutoInsight } from "@/types";
import { RootCauseModal } from "./RootCauseModal";

const categoryConfigs = {
  growth: {
    icon: TrendingUp,
    color: "text-green-500",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    label: "Growth"
  },
  risk: {
    icon: AlertTriangle,
    color: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    label: "Risk"
  },
  opportunity: {
    icon: Target,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    label: "Opportunity"
  },
  warning: {
    icon: AlertCircle,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
    label: "Warning"
  }
};

export const InsightCard: React.FC<{ insight: AutoInsight, index: number }> = ({ insight, index }) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const config = categoryConfigs[insight.category];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card 
          className={cn(
            "group relative bg-white border-border hover:border-primary/50 hover:shadow-xl transition-all duration-500 cursor-pointer overflow-hidden",
            config.border
          )}
          onClick={() => setIsModalOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between p-6 pb-2">
            <div className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm", config.bg, config.color)}>
              <config.icon className="w-3 h-3" />
              {config.label}
            </div>
            <p className={cn("text-2xl font-black tracking-tight", config.color)}>{insight.metric}</p>
          </CardHeader>
          
          <CardContent className="p-6">
            <h4 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{insight.title}</h4>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6 line-clamp-2 font-medium">
              {insight.explanation}
            </p>
            
            <div className="pt-6 border-t border-border flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <Plus className="w-3 h-3" /> Root Cause Analysis
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
            </div>
          </CardContent>

          {/* Decorative Background Icon */}
          <config.icon className="absolute -bottom-4 -right-4 w-32 h-32 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none" />
        </Card>
      </motion.div>

      <RootCauseModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        insight={insight} 
      />
    </>
  );
}
