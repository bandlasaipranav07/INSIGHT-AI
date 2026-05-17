
import React from "react";
import { useData } from "@/context/DataContext";
import { Lightbulb, Sparkles } from "lucide-react";
import { InsightCard } from "@/components/analytics/InsightCard";
import { AutoInsight } from "@/types";

export default function InsightsPage() {
  const { analytics, data } = useData();
  const autoInsights = (analytics.autoInsights || []) as AutoInsight[];

  if (data.length === 0) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Lightbulb className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground italic font-medium">Insights will appear once you upload a dataset.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">Auto Insights</h1>
          <p className="text-muted-foreground max-w-xl font-medium">
            Our detection engine has scanned your dataset for performance trends, risks, and new growth opportunities.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
          <Sparkles className="w-3 h-3" /> System Calibrated
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
        {autoInsights.map((insight, index) => (
          <InsightCard key={insight.id} insight={insight} index={index} />
        ))}
        
        {autoInsights.length === 0 && (
          <div className="col-span-full p-20 rounded-3xl border border-dashed border-border flex flex-col items-center justify-center text-center opacity-60 bg-white">
             <Lightbulb className="w-12 h-12 mb-4 text-muted-foreground" />
             <p className="text-xl font-bold italic">No significant insights detected in this dataset yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
