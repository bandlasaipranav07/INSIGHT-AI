import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell, LabelList } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, DollarSign, Activity } from "lucide-react";
import { useData } from "@/context/DataContext";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

export function DashboardMockup() {
  const { data, analytics } = useData();
  const { kpis, trends, comparisons, topPerformers } = analytics;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: "Total Revenue", value: `$${kpis.totalRevenue.toLocaleString()}`, color: "text-green-500" },
          { icon: Users, label: "Total Orders", value: kpis.totalOrders, color: "text-blue-500" },
          { icon: TrendingUp, label: "Best Product", value: kpis.bestProduct, color: "text-purple-500" },
          { icon: Activity, label: "Best Region", value: kpis.bestRegion, color: "text-orange-500" },
        ].map((item, i) => (
          <Card key={i} className="bg-white border-border shadow-sm hover:shadow-lg hover:border-primary/30 hover:scale-[1.02] transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{item.label}</p>
                <item.icon className={cn("w-4 h-4", item.color)} />
              </div>
              <p className="text-2xl font-black tracking-tighter truncate">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 bg-white border-border shadow-sm">
          <CardHeader className="p-6 pb-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Trend Analysis</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 h-[300px] md:h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ left: -20, right: 10 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  axisLine={false} 
                  tickLine={false} 
                  minTickGap={40}
                  tickFormatter={(val) => val.length > 8 ? `${val.substring(0, 6)}...` : val}
                />
                <YAxis 
                  dataKey="value" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                />
                <Tooltip 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{ backgroundColor: "#fff", border: "1px solid #f1f5f9", borderRadius: "12px", fontSize: "12px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", padding: "8px 12px" }}
                />
                <Area type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="p-6 pb-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Top Performers</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 h-[300px] md:h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPerformers} layout="vertical" margin={{ left: 10, right: 50 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  fontSize={10} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false}
                  width={90}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                  contentStyle={{ backgroundColor: "#fff", border: "1px solid #f1f5f9", borderRadius: "12px", fontSize: "12px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", padding: "8px 12px" }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                  {topPerformers.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "var(--primary)" : "#a78bfa"} />
                  ))}
                  <LabelList 
                    dataKey="value" 
                    position="right" 
                    formatter={(val: number) => `$${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                    style={{ fontSize: '10px', fill: '#64748b', fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-3">
               {topPerformers.slice(0, 2).map((p, i) => (
                 <div key={i} className="space-y-1">
                   <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-muted-foreground truncate max-w-[150px]">{p.name}</span>
                      <span className="text-foreground">{((p.value / kpis.totalRevenue) * 100).toFixed(1)}%</span>
                   </div>
                   <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.value / kpis.totalRevenue) * 100}%` }}
                        className={cn("h-full", i === 0 ? "bg-primary" : "bg-purple-400")} 
                      />
                   </div>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
