import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  LabelList
} from "recharts";
import { Layers, Info, CheckCircle2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AutoInsight } from "@/types";
import { cn } from "@/lib/utils";

export function RootCauseModal({ 
  isOpen, 
  onOpenChange, 
  insight 
}: { 
  isOpen: boolean, 
  onOpenChange: (open: boolean) => void, 
  insight: AutoInsight 
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] bg-white border-border text-foreground p-0 overflow-hidden shadow-2xl flex flex-col">
        <ScrollArea className="max-h-[90vh] w-full">
          <div className="flex flex-col">
            {/* Top Side: Overview & Root Causes */}
            <div className="p-8 space-y-8 bg-secondary/10 border-b border-border">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline" className="rounded-full bg-primary/10 text-primary border-none px-4 py-1 font-bold">
                  {insight.category.toUpperCase()} ANALYSIS
                </Badge>
              </div>
              <DialogTitle className="text-3xl font-black tracking-tighter">{insight.title}</DialogTitle>
              <DialogDescription className="text-muted-foreground text-lg leading-relaxed pt-2 font-medium">
                {insight.explanation}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div className="space-y-4">
                <h5 className="text-[10px] uppercase font-black text-muted-foreground tracking-widest flex items-center gap-2">
                  <Layers className="w-3 h-3" /> Contributing Factors
                </h5>
                <div className="grid grid-cols-1 gap-2">
                  {insight.details.factors.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border shadow-sm">
                      <ChevronRight className="w-4 h-4 text-primary" />
                      <span className="text-sm font-bold text-zinc-700">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="text-[10px] uppercase font-black text-muted-foreground tracking-widest flex items-center gap-2">
                  <Info className="w-3 h-3" /> Possible Causes
                </h5>
                <div className="grid grid-cols-1 gap-2">
                  {insight.details.possibleCauses.map((c, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-sm text-zinc-600 italic font-medium">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>

            {/* Bottom Side: Data Breakdown & Action */}
            <div className="p-8 space-y-8 flex flex-col justify-between bg-white">
            <div className="space-y-6">
              <h5 className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Statistical Breakdown</h5>
              <div className="w-full mt-4 overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar">
                <div style={{ minWidth: insight.details.breakdown.length > 6 ? insight.details.breakdown.length * 80 : '100%', height: '100%' }}>
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={insight.details.breakdown} margin={{ top: 40, right: 60, left: 10, bottom: 100 }}>
                        <XAxis 
                          dataKey="name" 
                          fontSize={11} 
                          stroke="#94a3b8" 
                          axisLine={false} 
                          tickLine={false}
                          angle={0}
                          textAnchor="middle"
                          interval={0}
                        />
                        <YAxis 
                          dataKey="value" 
                          fontSize={10} 
                          stroke="#94a3b8" 
                          axisLine={false} 
                          tickLine={false}
                          tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                        />
                        <Tooltip 
                          cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                          formatter={(value: number) => [value.toLocaleString(), "Value"]}
                          contentStyle={{ backgroundColor: "#fff", border: "1px solid #f1f5f9", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", fontSize: "12px" }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                          {insight.details.breakdown.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "var(--primary)" : "#a78bfa"} />
                          ))}
                          <LabelList 
                            dataKey="value" 
                            position="top" 
                            style={{ fontSize: '10px', fill: '#64748b', fontWeight: 'bold' }} 
                            formatter={(val: number) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val} 
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-1 gap-2 border-t border-zinc-100 pt-6 mt-4">
                     {insight.details.breakdown.map((b, i) => (
                       <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/20 transition-all duration-300 border border-transparent hover:border-border group">
                         <div className="flex items-center gap-3">
                           <div className={cn("w-2 h-2 rounded-full", i % 2 === 0 ? "bg-primary" : "bg-primary/40")} />
                           <span className="text-sm font-bold text-zinc-600 group-hover:text-foreground transition-colors">{b.name}</span>
                         </div>
                         <span className="text-sm font-black text-foreground tabular-nums">{b.value.toLocaleString()}</span>
                       </div>
                     ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                <h4 className="font-bold text-primary">Recommended Action</h4>
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed font-bold">
                {insight.recommendation}
              </p>
            </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
