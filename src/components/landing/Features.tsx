import { motion } from "motion/react";
import { Zap, Shield, Search, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Zap,
    title: "Natural Language Analytics",
    description: "Ask plain English questions like 'Why did sales drop in April?' and get instant visual answers.",
    color: "text-yellow-500"
  },
  {
    icon: Search,
    title: "Auto Insights",
    description: "Our AI automatically scans your data for trends and anomalies you might have missed.",
    color: "text-blue-500"
  },
  {
    icon: Shield,
    title: "Root Cause Analysis",
    description: "Go beyond 'what' happened to find 'why'. Uncover the hidden drivers behind your KPIs.",
    color: "text-green-500"
  },
  {
    icon: FileText,
    title: "Decision Reports",
    description: "Generate boardroom-ready PDF reports summarizing risks and recommended next steps.",
    color: "text-purple-500"
  }
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black mb-4 tracking-tighter">Powerful Features for Smarter Decisions</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto font-medium">
            We've combined advanced data science with intuitive AI to give you an assistant that works harder than your legacy tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full bg-white border-border hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 overflow-hidden group">
                <CardContent className="p-8">
                  <div className={`w-14 h-14 rounded-3xl bg-secondary/80 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/10 transition-all duration-500 ${feature.color}`}>
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed font-medium">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
