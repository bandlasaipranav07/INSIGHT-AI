import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { AnalyticsEngine } from "@/lib/analyticsEngine";
import { AnalyticsSummary, ColumnSchema } from "@/types";
import { db } from "@/lib/firebase";
import { useAuth } from "./AuthContext";
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp,
  onSnapshot 
} from "firebase/firestore";

interface DataContextType {
  data: any[];
  headers: string[];
  schema: ColumnSchema[];
  fileInfo: { name: string; size: number } | null;
  isLoading: boolean;
  error: string | null;
  insights: any[];
  analytics: AnalyticsSummary;
  uploadData: (file: File) => Promise<void>;
  loadDemoData: () => void;
  resetData: () => void;
}

const initialAnalytics: AnalyticsSummary = {
  kpis: { totalRevenue: 0, totalOrders: 0, bestProduct: "N/A", bestRegion: "N/A" },
  trends: [],
  comparisons: [],
  topPerformers: [],
  anomalies: [],
  autoInsights: []
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [schema, setSchema] = useState<ColumnSchema[]>([]);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(initialAnalytics);

  // Sync with Firestore for the current user
  useEffect(() => {
    if (!user) {
      resetData();
      return;
    }

    const datasetsRef = collection(db, "users", user.uid, "datasets");
    const q = query(datasetsRef, orderBy("createdAt", "desc"), limit(1));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const latestDoc = snapshot.docs[0].data();
        setData(latestDoc.data || []);
        setHeaders(latestDoc.headers || []);
        setSchema(latestDoc.schema || []);
        setFileInfo({ name: latestDoc.name, size: latestDoc.size });
      }
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (data.length > 0 && schema.length > 0) {
      const result = AnalyticsEngine.process(data, schema);
      setAnalytics(result);
      
      const newInsights = [
        {
          id: 1,
          title: "Performance Summary",
          content: `Across ${data.length} records, the top performer is ${result.kpis.bestProduct} from ${result.kpis.bestRegion}.`,
          type: "positive"
        },
        ...result.anomalies.map((a, i) => ({
          ...a,
          id: i + 2
        }))
      ];
      setInsights(newInsights);
    } else {
      setAnalytics(initialAnalytics);
      setInsights([]);
    }
  }, [data, schema]);

  const saveToFirestore = async (name: string, size: number, headers: string[], schema: ColumnSchema[], rawData: any[]) => {
    if (!user) return;

    try {
      const datasetId = "current"; // Always overwrite the 'current' dataset for simplicity
      const datasetRef = doc(db, "users", user.uid, "datasets", datasetId);
      
      await setDoc(datasetRef, {
        userId: user.uid,
        name,
        size,
        headers,
        schema,
        data: rawData.slice(0, 5000), // Limit storage for performance
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.error("Firestore Save Error:", err);
    }
  };

  const detectColumnType = (values: any[]): "numeric" | "date" | "category" | "string" => {
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== "");
    if (nonNullValues.length === 0) return "string";

    // Check for Date objects (from Excel)
    if (nonNullValues.some(v => v instanceof Date)) return "date";

    const isNumeric = nonNullValues.every(v => typeof v === "number" || (!isNaN(Number(v)) && String(v).trim() !== ""));
    if (isNumeric) return "numeric";

    const isDate = nonNullValues.every(v => !isNaN(Date.parse(String(v))));
    if (isDate) return "date";

    const uniqueCount = new Set(nonNullValues).size;
    if (uniqueCount < nonNullValues.length * 0.2) return "category";

    return "string";
  };

  const uploadData = async (file: File) => {
    const isCSV = file.name.endsWith(".csv");
    const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");

    if (!isCSV && !isExcel) {
      setError("Please upload a valid CSV or Excel file.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileInfo({ name: file.name, size: file.size });

    if (isExcel) {
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (jsonData.length === 0) {
            setError("The uploaded Excel file appears to be empty.");
            setIsLoading(false);
            return;
          }

          const rawHeaders = jsonData[0] as string[];
          const rows = jsonData.slice(1) as any[][];
          
          const parsedData = rows.map(row => {
            const obj: any = {};
            rawHeaders.forEach((header, index) => {
              if (header) {
                obj[header] = row[index] !== undefined ? row[index] : null;
              }
            });
            return obj;
          }).filter(row => Object.values(row).some(val => val !== null && val !== undefined && val !== ""));

          processData(parsedData);
        };
        reader.onerror = () => {
          setError("Error reading the Excel file.");
          setIsLoading(false);
        };
        reader.readAsArrayBuffer(file);
      } catch (err) {
        console.error("Excel Error:", err);
        setError("Failed to parse Excel file.");
        setIsLoading(false);
      }
      return;
    }

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: 'greedy',
      worker: true,
      encoding: "UTF-8",
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          const criticalErrors = results.errors.filter(e => e.code !== 'UndetectableDelimiter');
          if (criticalErrors.length > 0 && results.data.length === 0) {
            console.error("CSV Parsing Errors:", criticalErrors);
            setError(`Failed to parse CSV: ${criticalErrors[0].message}`);
            setIsLoading(false);
            return;
          }
        }

        const parsedData = results.data.filter((row: any) => 
          row && Object.values(row).some(val => val !== null && val !== undefined && val !== "")
        );

        if (parsedData.length === 0) {
          setError("The uploaded CSV file appears to be empty or invalid.");
          setIsLoading(false);
          return;
        }

        processData(parsedData);
      },
      error: (err) => {
        console.error("Error parsing CSV:", err);
        setError(`Error reading file: ${err.message || "Unknown error"}`);
        setIsLoading(false);
      }
    });
  };

  const processData = (parsedData: any[]) => {
    setData(parsedData);
    
    const keys = Object.keys(parsedData[0]);
    setHeaders(keys);
    
    const sampleSize = Math.min(parsedData.length, 1000);
    const sampleData = parsedData.slice(0, sampleSize);
    
    const detectedSchema: ColumnSchema[] = keys.map(key => ({
      name: key,
      type: detectColumnType(sampleData.map(row => row[key]))
    }));
    setSchema(detectedSchema);
    setIsLoading(false);

    // Save to Firestore
    if (fileInfo) {
      saveToFirestore(fileInfo.name, fileInfo.size, keys, detectedSchema, parsedData);
    }
  };

  const loadDemoData = () => {
    const demo = [
      { Date: "2024-01-01", Revenue: 4000, Category: "Electronics", Units: 24 },
      { Date: "2024-01-02", Revenue: 3000, Category: "Clothing", Units: 13 },
      { Date: "2024-01-03", Revenue: 2000, Category: "Electronics", Units: 98 },
      { Date: "2024-01-04", Revenue: 2780, Category: "Home", Units: 39 },
      { Date: "2024-01-05", Revenue: 1890, Category: "Clothing", Units: 48 },
      { Date: "2024-01-06", Revenue: 2390, Category: "Home", Units: 38 },
    ];
    
    const demoHeaders = Object.keys(demo[0]);
    const demoSchema: ColumnSchema[] = [
      { name: "Date", type: "date" },
      { name: "Revenue", type: "numeric" },
      { name: "Category", type: "category" },
      { name: "Units", type: "numeric" },
    ];

    setData(demo);
    setHeaders(demoHeaders);
    setSchema(demoSchema);
    setFileInfo({ name: "demo_dataset.csv", size: 1024 });

    saveToFirestore("demo_dataset.csv", 1024, demoHeaders, demoSchema, demo);
  };

  const resetData = () => {
    setData([]);
    setHeaders([]);
    setSchema([]);
    setFileInfo(null);
    setInsights([]);
    setError(null);
    setAnalytics(initialAnalytics);
  };

  return (
    <DataContext.Provider value={{ data, headers, schema, fileInfo, isLoading, error, insights, analytics, uploadData, loadDemoData, resetData }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
