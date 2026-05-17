
import { AnalyticsSummary, AutoInsight } from "@/types";

export class AnalyticsEngine {
  static process(data: any[], schema: any[]): AnalyticsSummary {
    if (!data.length) {
      return {
        kpis: { totalRevenue: 0, totalOrders: 0, bestProduct: "N/A", bestRegion: "N/A" },
        trends: [],
        comparisons: [],
        topPerformers: [],
        anomalies: [],
        autoInsights: []
      };
    }

    const numericCols = schema.filter(s => s.type === 'numeric').map(s => s.name);
    const categoryCols = schema.filter(s => s.type === 'category').map(s => s.name);
    const dateCol = schema.find(s => s.type === 'date')?.name;

    // 1. KPI Calculations
    const revenueCol = numericCols.find(c => c.toLowerCase().includes('rev') || c.toLowerCase().includes('sales') || c.toLowerCase().includes('price')) || numericCols[0];
    const totalRevenue = revenueCol ? data.reduce((sum, row) => sum + (Number(row[revenueCol]) || 0), 0) : 0;
    const totalOrders = data.length;

    const productCol = categoryCols.find(c => c.toLowerCase().includes('prod') || c.toLowerCase().includes('item') || c.toLowerCase().includes('name')) || categoryCols[0];
    const regionCol = categoryCols.find(c => c.toLowerCase().includes('reg') || c.toLowerCase().includes('loc') || c.toLowerCase().includes('city') || c.toLowerCase().includes('country')) || categoryCols[1] || categoryCols[0];

    const getBest = (col: string) => {
      if (!col) return "N/A";
      const counts: Record<string, number> = {};
      data.forEach(row => {
        const val = row[col];
        if (val) counts[val] = (counts[val] || 0) + (revenueCol ? (Number(row[revenueCol]) || 0) : 1);
      });
      return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
    };

    const bestProduct = getBest(productCol);
    const bestRegion = getBest(regionCol);

    // 2. Trend Analysis (Group by Date or Index)
    const trends = dateCol ? this.groupBy(data, dateCol, revenueCol) : data.slice(0, 10).map((row, i) => ({ name: `Pt ${i+1}`, value: row[revenueCol] }));

    // 3. Comparison (Group by Category)
    const comparisons = productCol ? this.groupBy(data, productCol, revenueCol).slice(0, 5) : [];

    // 4. Performer Analysis
    const topPerformers = productCol ? this.groupBy(data, productCol, revenueCol).sort((a, b) => b.value - a.value).slice(0, 5) : [];

    // 5. Anomaly Detection
    const anomalies = revenueCol ? this.detectAnomalies(data, revenueCol) : [];

    // 6. Automated Insights
    const autoInsights = this.generateAutoInsights(data, schema, { revenueCol, productCol, regionCol, trends, topPerformers });

    return {
      kpis: { totalRevenue, totalOrders, bestProduct, bestRegion },
      trends,
      comparisons,
      topPerformers,
      anomalies,
      autoInsights
    };
  }

  private static generateAutoInsights(data: any[], schema: any[], ctx: any): AutoInsight[] {
    const insights: AutoInsight[] = [];
    const { revenueCol, productCol, regionCol, trends, topPerformers } = ctx;

    // Growth Insight
    if (trends.length > 2) {
      const first = trends[0].value;
      const last = trends[trends.length - 1].value;
      const growth = ((last - first) / first) * 100;
      
      if (growth > 5) {
        insights.push({
          id: "growth-01",
          category: "growth",
          title: "Revenue Expansion",
          metric: `+${growth.toFixed(1)}%`,
          explanation: `Steady upward trend detected in primary revenue channel (${revenueCol}).`,
          recommendation: "Capitalize on this momentum by increasing marketing spend in high-growth segments.",
          details: {
            factors: ["Increased customer retention", "Seasonality favorability"],
            breakdown: trends.slice(-3),
            possibleCauses: ["Successful campaign launch", "Market trend alignment"]
          }
        });
      } else if (growth < -5) {
        insights.push({
          id: "drop-01",
          category: "warning",
          title: "Revenue Contraction",
          metric: `${growth.toFixed(1)}%`,
          explanation: `A significant decline in revenue has been detected over the recent period.`,
          recommendation: "Conduct an immediate review of pricing strategies and competitor activities.",
          details: {
            factors: ["Declining transaction volume", "Average order value drop"],
            breakdown: trends.slice(-3),
            possibleCauses: ["Competitor aggressive pricing", "Technical issue in checkout"]
          }
        });
      }
    }

    // Product Insight
    if (topPerformers.length > 0) {
      const top = topPerformers[0];
      insights.push({
        id: "product-01",
        category: "opportunity",
        title: "Star Product Identified",
        metric: top.name,
        explanation: `${top.name} is significantly outperforming other categories, contributing heavily to total volume.`,
        recommendation: "Consider bundling this item with lower-performing products to increase their visibility.",
        details: {
          factors: ["High organic demand", "Positive customer feedback"],
          breakdown: topPerformers,
          possibleCauses: ["Unique value proposition", "Excellent market fit"]
        }
      });
    }

    // Risk Insight
    const lowPerformers = topPerformers.slice().reverse().slice(0, 3);
    if (lowPerformers.length > 0) {
      insights.push({
        id: "risk-01",
        category: "risk",
        title: "Underperforming Segments",
        metric: lowPerformers[0].name,
        explanation: `${lowPerformers[0].name} shows the lowest conversion efficiency in the current dataset.`,
        recommendation: "Evaluate if the cost of maintaining this segment exceeds the generated value.",
        details: {
          factors: ["Low customer interest", "Operational inefficiencies"],
          breakdown: lowPerformers,
          possibleCauses: ["Outdated offerings", "Supply chain constraints"]
        }
      });
    }

    return insights;
  }

  static queryAnalysis(data: any[], intent: string, subjectCol: string, metricCol: string) {
    if (!data.length || !subjectCol || !metricCol) return [];

    switch (intent) {
      case "trend":
        return this.groupBy(data, subjectCol, metricCol);
      case "comparison":
        return this.groupBy(data, subjectCol, metricCol).slice(0, 8);
      case "top_performers":
        return this.groupBy(data, subjectCol, metricCol).sort((a, b) => b.value - a.value).slice(0, 10);
      case "anomaly":
        return this.detectAnomalies(data, metricCol);
      case "summary":
      default:
        return [{ name: "Average", value: data.reduce((s, r) => s + (Number(r[metricCol]) || 0), 0) / data.length }];
    }
  }

  private static groupBy(data: any[], key: string, valueCol?: string) {
    const groups: Record<string, number> = {};
    data.forEach(row => {
      const k = row[key];
      if (k) groups[k] = (groups[k] || 0) + (valueCol ? (Number(row[valueCol]) || 0) : 1);
    });
    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }

  private static detectAnomalies(data: any[], col: string) {
    const values = data.map(r => Number(r[col]) || 0);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(values.map(v => Math.pow(v - mean, 2)).reduce((a, b) => a + b, 0) / values.length);
    
    return data
      .map((row, index) => ({ ...row, index }))
      .filter(row => Math.abs((Number(row[col]) || 0) - mean) > 2 * stdDev)
      .slice(0, 3)
      .map(row => ({
        id: row.index as number,
        title: "Large Deviation",
        content: `Value in row ${row.index + 1} for ${col} is significantly different from average.`,
        type: "warning" as const
      }));
  }
}
