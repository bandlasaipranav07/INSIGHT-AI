import React, { useRef } from "react";
import { useData } from "@/context/DataContext";
import { 
  FileText, 
  Download, 
  Printer, 
  Copy, 
  ChevronLeft,
  Calendar,
  User,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from "recharts";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ReportPage() {
  const { data, analytics, fileInfo } = useData();
  const reportRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = `Business Decision Report - ${fileInfo?.name || "Dataset"}\nTotal Revenue: $${analytics.kpis.totalRevenue.toLocaleString()}\nTotal Orders: ${analytics.kpis.totalOrders}\nTop Product: ${analytics.kpis.bestProduct}`;
    navigator.clipboard.writeText(text);
    toast.success("Summary copied", {
      description: "Report snapshot has been saved to your clipboard.",
    });
  };

  if (data.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center opacity-60">
        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8">
          <FileText className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold mb-3">No Data Connected</h2>
        <p className="text-muted-foreground max-w-sm">Upload a dataset to generate a professional board-ready report.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-20 bg-black/80 backdrop-blur-md py-4 border-b border-white/5 print:hidden">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Decision Report</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest font-bold">Executive Intelligence Layer</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleCopy} className="rounded-full bg-white/5 border-white/10 gap-2">
            <Copy className="w-4 h-4" /> Copy Summary
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="rounded-full bg-white/5 border-white/10 gap-2">
            <Printer className="w-4 h-4" /> Print
          </Button>
          <Button size="sm" onClick={handlePrint} className="rounded-full bg-blue-600 hover:bg-blue-500 gap-2 shadow-lg shadow-blue-600/20">
            <Download className="w-4 h-4" /> Export PDF
          </Button>
        </div>
      </div>

      <div className="flex justify-center pb-20 print:p-0">
        <div 
          ref={reportRef}
          className="w-full max-w-[850px] bg-white text-zinc-950 shadow-2xl rounded-sm overflow-hidden print:shadow-none print:rounded-none"
        >
          {/* Header */}
          <div className="p-12 border-b-8 border-blue-600 space-y-8">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <div className="w-12 h-12 bg-zinc-900 rounded-lg flex items-center justify-center text-white mb-4">
                  <FileText className="w-6 h-6" />
                </div>
                <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">Decision Report</h2>
                <p className="text-zinc-500 font-medium tracking-[0.2em] uppercase text-xs">Automated Strategic Intelligence</p>
              </div>
              <div className="text-right space-y-2">
                <div className="flex items-center justify-end gap-2 text-zinc-400 font-bold text-[10px] uppercase tracking-widest">
                  <Calendar className="w-3 h-3" /> {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
                </div>
                <div className="flex items-center justify-end gap-2 text-zinc-400 font-bold text-[10px] uppercase tracking-widest">
                  <User className="w-3 h-3" /> Internal Executive View
                </div>
                <div className="flex items-center justify-end gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-widest">
                  <ShieldCheck className="w-3 h-3" /> System Verified
                </div>
              </div>
            </div>

            <div className="pt-8 grid grid-cols-2 gap-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Executive Summary</h4>
                <p className="text-sm leading-relaxed text-zinc-700">
                  This report provides a comprehensive analysis of business performance based on <strong>{fileInfo?.name}</strong>. 
                  Our engine has identified <strong>{analytics.autoInsights.length} critical insights</strong> categorized by growth, risk, and opportunity. 
                  Revenue metrics indicate a <strong>{analytics.autoInsights.find(i => i.category === 'growth') ? 'positive' : 'stable'}</strong> performance trajectory.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Gross Revenue", value: `$${analytics.kpis.totalRevenue.toLocaleString()}` },
                  { label: "Total Volume", value: analytics.kpis.totalOrders.toLocaleString() },
                  { label: "Top Product", value: analytics.kpis.bestProduct },
                  { label: "Best Region", value: analytics.kpis.bestRegion },
                ].map((kpi, i) => (
                  <div key={i} className="p-4 bg-zinc-50 border border-zinc-100 rounded-lg">
                    <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">{kpi.label}</p>
                    <p className="text-xl font-black tracking-tight truncate">{kpi.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-12 space-y-12">
            {/* Visuals Section */}
            <section className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 border-b border-zinc-100 pb-2 flex justify-between items-center">
                Performance Visualizations <span>Real-time Snapshot</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 min-h-[300px]">
                <div className="space-y-4 h-[250px] md:h-full">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Revenue Trend</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.trends} margin={{ left: -20, right: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        fontSize={10} 
                        stroke="#94a3b8" 
                        axisLine={false} 
                        tickLine={false} 
                        minTickGap={20}
                      />
                      <YAxis 
                        fontSize={10} 
                        stroke="#94a3b8" 
                        axisLine={false} 
                        tickLine={false}
                        tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                        labelFormatter={(label) => `Date: ${label}`}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px', padding: '8px 12px' }}
                      />
                      <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={3} dot={false} activeDot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4 h-[250px] md:h-full">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Top Performers</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.topPerformers.slice(0, 5)} margin={{ left: -20, right: 10 }}>
                      <XAxis 
                        dataKey="name" 
                        fontSize={10} 
                        stroke="#94a3b8" 
                        axisLine={false} 
                        tickLine={false}
                        tickFormatter={(val) => val.length > 8 ? `${val.substring(0, 6)}...` : val}
                      />
                      <YAxis 
                        fontSize={10} 
                        stroke="#94a3b8" 
                        axisLine={false} 
                        tickLine={false}
                        tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px', padding: '8px 12px' }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={24}>
                        {analytics.topPerformers.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#2563EB" : "#4F46E5"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Strategic Insights Section */}
            <div className="grid grid-cols-2 gap-12">
               {/* Risks */}
               <section className="space-y-4">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                   <AlertTriangle className="w-3 h-3" /> Critical Risks
                 </h4>
                 <div className="space-y-3">
                   {analytics.autoInsights.filter(i => i.category === 'risk' || i.category === 'warning').map((insight, i) => (
                     <div key={i} className="p-4 bg-red-50 border border-red-100 rounded-lg space-y-1">
                       <p className="font-bold text-sm text-red-700">{insight.title}</p>
                       <p className="text-xs text-red-600/80 leading-relaxed">{insight.explanation}</p>
                     </div>
                   ))}
                   {analytics.autoInsights.filter(i => i.category === 'risk' || i.category === 'warning').length === 0 && (
                     <p className="text-sm text-zinc-400 italic">No significant risks detected.</p>
                   )}
                 </div>
               </section>

               {/* Opportunities */}
               <section className="space-y-4">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
                   <TrendingUp className="w-3 h-3" /> Opportunities Found
                 </h4>
                 <div className="space-y-3">
                   {analytics.autoInsights.filter(i => i.category === 'growth' || i.category === 'opportunity').map((insight, i) => (
                     <div key={i} className="p-4 bg-blue-50 border border-blue-100 rounded-lg space-y-1">
                       <p className="font-bold text-sm text-blue-700">{insight.title}</p>
                       <p className="text-xs text-blue-600/80 leading-relaxed">{insight.explanation}</p>
                     </div>
                   ))}
                 </div>
               </section>
            </div>

            {/* Final Recommendations */}
            <section className="p-8 bg-zinc-900 text-white rounded-xl space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-bold tracking-tight">Strategic Recommendations</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {analytics.autoInsights.map((insight, i) => (
                   <div key={i} className="flex gap-4">
                     <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                     <p className="text-sm text-zinc-300 leading-relaxed">
                       <span className="font-bold text-white block mb-0.5">{insight.title}</span>
                       {insight.recommendation}
                     </p>
                   </div>
                 ))}
                 {analytics.autoInsights.length === 0 && (
                   <p className="text-zinc-500 italic">System is still processing recommendations based on wider context.</p>
                 )}
              </div>
            </section>

            {/* Footer */}
            <div className="pt-12 border-t border-zinc-100 flex justify-between items-center opacity-30">
               <p className="text-[8px] uppercase font-black tracking-[0.25em]">InsightAI Proprietary Intelligence</p>
               <p className="text-[8px] uppercase font-black tracking-[0.25em]">Report ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-section, #print-section * {
            visibility: visible;
          }
          #print-section {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
