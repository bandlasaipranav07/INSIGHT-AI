import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, Loader2, AlertCircle, BarChart3, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { AnalyticsEngine } from "@/lib/analyticsEngine";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AIExplanationCard } from "@/components/analytics/AIExplanationCard";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  AreaChart,
  Area
} from "recharts";

export function BusinessQuestionInput() {
  const { data, schema } = useData();
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [explanation, setExplanation] = useState<any>(null);

  const getSuggestions = () => {
    if (schema.length < 2) return [];
    
    const numericCols = schema.filter(s => s.type === "numeric");
    const categoryCols = schema.filter(s => s.type === "category" || s.type === "string");
    const dateCols = schema.filter(s => s.type === "date");

    const suggestions = [];
    
    if (numericCols.length > 0 && categoryCols.length > 0) {
      suggestions.push(`Compare ${numericCols[0].name} by ${categoryCols[0].name}`);
      if (categoryCols.length > 1) {
        suggestions.push(`Top ${categoryCols[1].name} by ${numericCols[0].name}`);
      }
    }
    
    if (numericCols.length > 0 && dateCols.length > 0) {
      suggestions.push(`Trend of ${numericCols[0].name} over time`);
    } else if (numericCols.length > 0) {
      suggestions.push(`Overall summary of ${numericCols[0].name}`);
    }

    return suggestions.slice(0, 3);
  };

  const handleAsk = async (e?: React.FormEvent, customQuestion?: string) => {
    if (e) e.preventDefault();
    const q = customQuestion || question;
    if (!q.trim() || data.length === 0) return;

    setQuestion(q);
    setIsAnalyzing(true);
    setResult(null);
    setExplanation(null);

    try {
      // 1. Analyze and Process Data
      const response = await fetch("/api/analytics/analyze-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, schema }),
      });

      const analysis = await response.json();
      
      if (analysis.intent && analysis.subjectColumn && analysis.metricColumn) {
        const processedData = AnalyticsEngine.queryAnalysis(
          data, 
          analysis.intent, 
          analysis.subjectColumn, 
          analysis.metricColumn
        );
        
        const finalResult = {
          ...analysis,
          data: processedData,
        };
        setResult(finalResult);
        setIsAnalyzing(false);

        // 2. Generate AI Explanation
        setIsExplaining(true);
        const explainResponse = await fetch("/api/analytics/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            analysisResult: finalResult,
            question: q // use the actual asked question
          }),
        });
        
        const explanationData = await explainResponse.json();
        setExplanation(explanationData);

        // 3. Increment usage limit and dispatch event
        try {
          const usageRes = await fetch("/api/user/usage/increment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user?.uid || 'anonymous' }),
          });
          if (usageRes.ok) {
            const newUsage = await usageRes.json();
            window.dispatchEvent(new CustomEvent('usage-updated', { detail: newUsage }));
          }
        } catch (e) {
          console.error("Failed to increment usage:", e);
        }
      }
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
      setIsExplaining(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-4xl mx-auto">
      <form onSubmit={(e) => handleAsk(e)} className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
        </div>
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a business question..."
          className="h-16 pl-12 pr-32 bg-white border-border rounded-xl text-lg focus-visible:ring-primary/50 shadow-xl transition-all"
        />
        <div className="absolute inset-y-2 right-2 flex items-center">
          <Button 
            disabled={isAnalyzing || isExplaining || !question.trim()}
            type="submit" 
            className="h-12 px-6 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-lg shadow-primary/20"
          >
            {(isAnalyzing || isExplaining) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {(isAnalyzing || isExplaining) ? "Analyzing..." : "Ask AI"}
          </Button>
        </div>
      </form>

      {!result && !isAnalyzing && (
        <div className="flex flex-wrap gap-2 justify-center">
          {getSuggestions().map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(undefined, suggestion)}
              className="px-4 py-2 rounded-full border border-border bg-white text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary transition-all duration-200"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => { setResult(null); setExplanation(null); setQuestion(""); }}
                className="text-xs text-muted-foreground hover:text-red-500"
              >
                <X className="w-3 h-3 mr-1" /> Clear Result
              </Button>
            </div>
            <Card className="bg-white border-border shadow-xl overflow-hidden relative group">
              <div className="absolute -bottom-10 -right-10 opacity-[0.03] pointer-events-none transition-transform group-hover:scale-110 duration-500">
                <BarChart3 className="w-64 h-64" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> {result.intent.replace('_', ' ')}
                  </div>
                  <h4 className="font-black text-2xl text-right max-w-[60%] leading-tight text-primary">
                    {result.subjectColumn || result.metricColumn || "Data Overview"}
                  </h4>
                </div>
                
                <h3 className="text-2xl font-bold text-[#6366f1] mb-3">{question}</h3>
                <p className="text-muted-foreground text-base mb-8 leading-relaxed">{result.explanation}</p>

                <div className="border-t border-zinc-100 pt-6">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-6 hover:text-primary transition-colors cursor-default">
                    <span>+</span> DATA VISUALIZATION
                  </div>
                  <div className="h-[350px] w-full bg-transparent">
                    <AnalysisChart result={result} key={result?.intent} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {(isExplaining || explanation) && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 ml-1">
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-sm uppercase tracking-widest text-purple-400">AI Copilot Interpretation</h4>
                </div>
                <AIExplanationCard explanation={explanation} isLoading={isExplaining} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalysisChart({ result }: { result: any }) {
  const { intent, data } = result;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 backdrop-blur-md border border-border p-3 rounded-xl shadow-2xl">
          <p className="text-xs text-muted-foreground font-bold mb-1 uppercase tracking-widest">{payload[0].payload.name}</p>
          <p className="text-lg font-bold text-foreground">
            {typeof payload[0].value === 'number' ? payload[0].value.toLocaleString() : payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  if (intent === "anomaly") {
    return (
      <div className="space-y-4">
        {data.map((anomaly: any, i: number) => (
          <div key={i} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-400">{anomaly.title}</p>
              <p className="text-sm text-muted-foreground">{anomaly.content}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (intent === "summary" && data.length === 1) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-6xl font-black text-blue-500 mb-2">{typeof data[0].value === 'number' ? data[0].value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : data[0].value}</p>
        <p className="text-muted-foreground uppercase font-bold tracking-widest">{data[0].name}</p>
      </div>
    );
  }

  if (intent === "trend") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }} key={intent}>
          <defs>
            <linearGradient id="queryGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="name" 
            fontSize={10} 
            stroke="#94a3b0" 
            axisLine={false} 
            tickLine={false}
            minTickGap={30}
            tickFormatter={(val) => val.length > 8 ? `${val.substring(0, 6)}...` : val}
          />
          <YAxis 
            dataKey="value" 
            fontSize={10} 
            stroke="#94a3b0" 
            axisLine={false} 
            tickLine={false}
            tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fill="url(#queryGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
        <XAxis 
          dataKey="name" 
          fontSize={10} 
          stroke="#94a3b8" 
          axisLine={false} 
          tickLine={false}
          minTickGap={20}
          tickFormatter={(val) => val.length > 8 ? `${val.substring(0, 6)}...` : val}
        />
        <YAxis 
          dataKey="value" 
          fontSize={10} 
          stroke="#94a3b8" 
          axisLine={false} 
          tickLine={false}
          tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
        />
        <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} content={<CustomTooltip />} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
          {data.map((_: any, index: number) => (
            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#3b82f6" : "#6366f1"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
