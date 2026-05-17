import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Lightbulb, BarChart3, ArrowRightCircle } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface AIExplanation {
  whatHappened: string;
  whyItMatters: string;
  evidence: string;
  recommendedAction: string;
}

export function AIExplanationCard({ explanation, isLoading }: { explanation: AIExplanation | null, isLoading: boolean }) {
  if (isLoading) {
    return (
      <Card className="bg-white border-border animate-pulse shadow-sm">
        <CardContent className="p-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-4 h-4 rounded-full bg-primary/20" />
            <div className="h-4 w-32 bg-secondary rounded" />
          </div>
          <div className="space-y-4">
            <div className="h-4 w-full bg-secondary rounded" />
            <div className="h-4 w-[90%] bg-secondary rounded" />
            <div className="h-4 w-[80%] bg-secondary rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!explanation) return null;

  const sections = [
    { title: "What Happened", content: explanation.whatHappened, icon: MessageSquare, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Why It Matters", content: explanation.whyItMatters, icon: Lightbulb, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Evidence from Data", content: explanation.evidence, icon: BarChart3, color: "text-green-600", bg: "bg-green-50" },
    { title: "Recommended Action", content: explanation.recommendedAction, icon: ArrowRightCircle, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((section, index) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-white border-border h-full hover:shadow-lg transition-all duration-300 overflow-hidden group">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("p-2 rounded-lg transition-colors font-bold", section.bg, section.color)}>
                    <section.icon className="w-4 h-4" />
                  </div>
                  <h5 className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">{section.title}</h5>
                </div>
                <p className="text-sm leading-relaxed text-zinc-600 font-medium">
                  {section.content}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
