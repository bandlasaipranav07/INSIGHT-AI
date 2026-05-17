
export interface ColumnSchema {
  name: string;
  type: "numeric" | "date" | "category" | "string";
}

export interface FileInfo {
  name: string;
  size: number;
}

export interface Insight {
  id: number;
  title: string;
  content: string;
  type: "positive" | "warning" | "negative";
}

export interface AnalyticsSummary {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    bestProduct: string;
    bestRegion: string;
  };
  trends: { name: string; value: number }[];
  comparisons: { name: string; value: number }[];
  topPerformers: { name: string; value: number }[];
  anomalies: Insight[];
  autoInsights: AutoInsight[];
}

export interface AutoInsight {
  id: string;
  category: "growth" | "risk" | "opportunity" | "warning";
  title: string;
  metric: string;
  explanation: string;
  recommendation: string;
  details: {
    factors: string[];
    breakdown: { name: string; value: number }[];
    possibleCauses: string[];
  };
}
