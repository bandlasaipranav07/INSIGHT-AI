import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { Upload, FileText, X, CheckCircle2, AlertCircle, Table as TableIcon, Layers, BarChart3, Clock } from "lucide-react";
import { useData } from "@/context/DataContext";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function UploadPage() {
  const { uploadData, isLoading, data, headers, schema, fileInfo, error, resetData } = useData();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      uploadData(acceptedFiles[0]);
    }
  }, [uploadData]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[]) => onDrop(acceptedFiles),
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv', '.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/csv': ['.csv'],
      'text/x-csv': ['.csv'],
    },
    multiple: false,
    disabled: isLoading
  } as any);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Data Source</h1>
          <p className="text-muted-foreground text-lg">Upload your business data to generate AI insights.</p>
        </div>
        {data.length > 0 && (
          <Button variant="outline" onClick={resetData} type="button" className="rounded-full border-red-500/20 text-red-500 hover:bg-red-500/10 hover:text-red-600 transition-colors">
            <X className="w-4 h-4 mr-2" /> Discard Dataset
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {data.length === 0 ? (
          <motion.div
            key="upload-zone"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            {...getRootProps()}
            className={cn(
              "relative border-2 border-dashed rounded-[32px] p-20 flex flex-col items-center justify-center text-center transition-all duration-300 overflow-hidden",
              isDragActive ? "border-primary bg-primary/5" : "border-border bg-white/[0.02] hover:bg-white/[0.04] hover:border-border/50",
              error ? "border-red-500/50 bg-red-500/5" : "",
              isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            )}
          >
            <input {...getInputProps()} />
            
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 blur-[100px] pointer-events-none rounded-full" />
            
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 animate-pulse">
                    <Clock className="w-10 h-10 text-primary animate-spin" />
                  </div>
                  <h2 className="text-3xl font-black tracking-tighter mb-4">Processing Data...</h2>
                  <p className="text-muted-foreground max-w-sm mb-4 text-lg leading-relaxed font-medium">
                    Our AI is scanning your dataset and generating insights.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className={cn(
                    "w-24 h-24 rounded-3xl flex items-center justify-center mb-8 shadow-2xl transition-transform duration-500",
                    isDragActive ? "scale-110 bg-primary text-white" : "bg-secondary text-primary"
                  )}>
                    <Upload className="w-10 h-10" />
                  </div>

                  <h2 className="text-3xl font-black tracking-tighter mb-4">
                    {isDragActive ? "Drop your dataset here" : "Drag and drop your dataset"}
                  </h2>
                  <p className="text-muted-foreground max-w-sm mb-10 text-lg leading-relaxed font-medium">
                    CSV and Excel format supported. Maximum file size 50MB.
                  </p>

                  <Button size="lg" className="rounded-full px-12 h-14 text-lg font-bold shadow-xl shadow-primary/20">
                    Browse Files
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="mt-8 flex items-center gap-2 text-red-400 bg-red-400/10 px-4 py-2 rounded-full border border-red-400/20"
              >
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{error}</span>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="data-preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            {/* Ready State Hero */}
            <div className="bg-primary/5 border border-primary/20 rounded-[32px] p-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center mb-6 shadow-2xl shadow-primary/20 animate-in zoom-in-50 duration-500">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-4xl font-black tracking-tighter mb-4">Dataset Ready for Analysis</h2>
              <p className="text-muted-foreground text-lg max-w-md mb-8">
                We've successfully verified {data.length} records. Your AI Copilot is now ready to answer your business questions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <Link 
                  to="/dashboard" 
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "flex-1 rounded-full h-14 text-lg font-bold shadow-xl shadow-primary/20"
                  )}
                >
                  Go to Dashboard
                </Link>
                <Button variant="outline" onClick={resetData} size="lg" className="flex-1 rounded-full h-14 text-lg font-bold text-red-500 hover:text-red-600">
                  Reselect
                </Button>
              </div>
            </div>

            {/* Dataset Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-white border-border shadow-sm overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Filename</span>
                  </div>
                  <p className="text-lg font-bold truncate">{fileInfo?.name}</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Layers className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Dimensions</span>
                  </div>
                  <p className="text-lg font-bold">{data.length} Rows × {headers.length} Cols</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-green-500/10 text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Status</span>
                  </div>
                  <p className="text-lg font-bold">Verified & Parsed</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-orange-500/10 text-orange-600">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Numeric Fields</span>
                  </div>
                  <p className="text-lg font-bold">{schema.filter(s => s.type === 'numeric').length} Columns</p>
                </CardContent>
              </Card>
            </div>

            {/* Schema Detection */}
            <Card className="bg-white border-border shadow-sm">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" /> Detected Schema
                </h3>
                <div className="flex flex-wrap gap-3">
                  {schema.map((col) => (
                    <div key={col.name} className="bg-secondary/50 border border-border px-4 py-3 rounded-2xl flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        col.type === 'numeric' ? "bg-blue-500" : 
                        col.type === 'date' ? "bg-primary" :
                        col.type === 'category' ? "bg-green-500" : "bg-zinc-500"
                      )} />
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{col.name}</span>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter opacity-70">
                          {col.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Preview Table */}
            <Card className="bg-white border-border shadow-sm overflow-hidden">
              <div className="p-8 border-b border-border flex items-center justify-between bg-white">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <TableIcon className="w-5 h-5 text-primary" /> Data Preview
                </h3>
                <Badge variant="secondary" className="bg-secondary">Showing first 10 rows</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-secondary/20">
                      {headers.map(header => (
                        <th key={header} className="p-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground border-b border-border">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.slice(0, 10).map((row, i) => (
                      <tr key={i} className="hover:bg-secondary/10 transition-colors">
                        {headers.map(header => (
                          <td key={header} className="p-4 text-sm font-medium border-b border-border text-foreground/80">
                            {row[header]?.toString() || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="flex justify-center">
              <Link 
                to="/dashboard" 
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-12 h-14 text-lg font-bold shadow-xl shadow-primary/20"
                )}
              >
                Continue to Dashboard
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
