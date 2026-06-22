import { useState, useEffect } from "react";
import {
  Search,
  Sparkles,
  Globe,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Download,
  ExternalLink,
  Printer,
  ChevronRight,
  Info,
  ShieldCheck,
  Flame,
  Wrench,
  BookOpen,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SEOReport, CategoryAnalysis, Finding, Issue } from "./types";
import { sampleSEOReport } from "./sampleData";

export default function App() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStage, setLoadingStage] = useState("Preparing server connection...");
  const [report, setReport] = useState<SEOReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [auditHistory, setAuditHistory] = useState<string[]>([]);
  
  // Track open state for individual category collapsible cards
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    titleTag: true,
    metaDescription: true,
    headings: true,
    imageAltText: true,
    pageSpeed: false,
    mobileFriendliness: false,
    links: false,
    keywordUsage: false,
  });

  // Cycle loader stages dynamically
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      const stages = [
        { progress: 10, text: "Crawling website HTML document..." },
        { progress: 25, text: "Extracting title, descriptions & canonical meta tags..." },
        { progress: 45, text: "Compiling H1, H2, H3 header layouts and nesting rules..." },
        { progress: 65, text: "Detecting visual elements and missing image alt tags..." },
        { progress: 80, text: "Analyzing page assets, links distribution and keyword density..." },
        { progress: 95, text: "Running expert Gemini SEO Auditor engine models..." },
      ];

      let currentStageIdx = 0;
      interval = setInterval(() => {
        if (currentStageIdx < stages.length) {
          const stage = stages[currentStageIdx];
          setLoadingProgress(stage.progress);
          setLoadingStage(stage.text);
          currentStageIdx++;
        } else {
          setLoadingProgress((prev) => Math.min(prev + 0.5, 99));
        }
      }, 1500);
    } else {
      setLoadingProgress(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleAudit = async (urlInput: string) => {
    if (!urlInput.trim()) {
      setError("Please insert a valid website URL address first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to run website SEO audit.");
      }

      setReport(data.report);
      setUrl(data.report.url); // Use sanitized URL returned from server
      
      const finalReport = data.report as SEOReport;
      const categoriesState: Record<string, boolean> = {};
      Object.entries(finalReport.categories).forEach(([key, value]) => {
        categoriesState[key] = value.status !== "good";
      });
      setOpenCategories(categoriesState);

      if (!auditHistory.includes(data.report.url)) {
        setAuditHistory((prev) => [data.report.url, ...prev].slice(0, 5));
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Could not complete SEO analysis. Please check your network and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewAudit = () => {
    setReport(null);
    setUrl("");
    setError(null);
  };

  const triggerSampleAudit = () => {
    setIsLoading(true);
    setError(null);
    setReport(null);
    
    setTimeout(() => {
      setReport(sampleSEOReport);
      setUrl(sampleSEOReport.url);
      setIsLoading(false);
      
      const categoriesState: Record<string, boolean> = {};
      Object.entries(sampleSEOReport.categories).forEach(([key, value]) => {
        categoriesState[key] = value.status !== "good";
      });
      setOpenCategories(categoriesState);
    }, 1200);
  };

  const toggleCategory = (key: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleAllCategories = (open: boolean) => {
    if (!report) return;
    const nextState: Record<string, boolean> = {};
    Object.keys(report.categories).forEach((key) => {
      nextState[key] = open;
    });
    setOpenCategories(nextState);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportMarkdown = () => {
    if (!report) return;

    let md = `# SEO Audit Report for ${report.url}\n`;
    md += `**Audit Time:** ${report.auditTime}\n`;
    md += `**Overall SEO Score:** ${report.overallScore}/100\n`;
    md += `**Search Grade:** ${report.overallGrade}\n\n`;
    md += `## Executive Summary\n${report.overallSummary}\n\n`;
    md += `---\n\n`;

    Object.entries(report.categories).forEach(([key, analysis]) => {
      const cat = analysis as CategoryAnalysis;
      md += `## ${cat.categoryName} (Score: ${cat.score}/100 - Status: ${cat.status.toUpperCase()})\n\n`;
      
      md += `### Findings:\n`;
      cat.findings.forEach((finding) => {
        const sign = finding.isOk ? "✓" : "✗";
        md += `- [${sign}] **${finding.label}**: ${finding.detail}\n`;
      });
      md += `\n`;

      if (cat.issues.length > 0) {
        md += `### Identified Issues & Fixes:\n`;
        cat.issues.forEach((issue) => {
          md += `#### 🛑 ${issue.problem} (${issue.severity.toUpperCase()})\n`;
          md += `- **SEO Impact:** ${issue.impact}\n`;
          md += `- **Actionable Fix:** ${issue.fix}\n\n`;
        });
      } else {
        md += `*No vital issues found for this category.*\n\n`;
      }
      md += `---\n\n`;
    });

    md += `*Report generated via AI SEO Auditor with Gemini API.*`;

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const urlBlob = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = urlBlob;
    link.setAttribute("download", `SEO_Audit_Report_${report.url.replace(/https?:\/\//i, "").replace(/[^a-zA-Z0-9]/g, "_")}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper values for overall score ring coloring
  const getScoreColorClass = (score: number) => {
    if (score >= 80) return "text-emerald-500 border-emerald-500 stroke-emerald-500";
    if (score >= 50) return "text-amber-500 border-amber-500 stroke-amber-500";
    return "text-rose-500 border-rose-500 stroke-rose-500";
  };
  
  const getScoreBgClass = (score: number) => {
    if (score >= 80) return "bg-emerald-50 text-emerald-700";
    if (score >= 50) return "bg-amber-50 text-amber-650";
    return "bg-rose-50 text-rose-600";
  };

  const getStatusBadgeStyles = (status: "good" | "warning" | "critical") => {
    switch (status) {
      case "good":
        return {
          bg: "bg-emerald-50 border-emerald-100 text-emerald-800",
          itemBg: "border border-slate-200 bg-white hover:bg-slate-50 shadow-xs",
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
          label: "Good SEO health",
        };
      case "warning":
        return {
          bg: "bg-amber-50 border-amber-100 text-amber-800",
          itemBg: "border border-amber-200 bg-amber-50/5 hover:bg-amber-50/10 shadow-xs",
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          label: "Improvement needed",
        };
      case "critical":
        return {
          bg: "bg-rose-50 border-rose-100 text-rose-800",
          itemBg: "border border-rose-200 bg-rose-50/5 hover:bg-rose-50/10 shadow-xs",
          icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
          label: "Critical issue",
        };
    }
  };

  // Return custom category indicators, icon labels and subtitles
  const getCategoryIconDetails = (key: string, status: "good" | "warning" | "critical") => {
    let baseBg = "bg-slate-100 text-slate-700";
    if (status === "good") baseBg = "bg-emerald-50 text-emerald-600";
    if (status === "warning") baseBg = "bg-amber-50 text-amber-600";
    if (status === "critical") baseBg = "bg-rose-150 text-rose-600 bg-rose-100/60";

    switch(key) {
      case "titleTag":
        return {
          icon: <Search className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Title Tags",
          sub: "SEO Keywords optimization"
        };
      case "metaDescription":
        return {
          icon: <Globe className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Meta Description",
          sub: "SERP snippet parameters"
        };
      case "headings":
        return {
          icon: <ChevronRight className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Heading Structure",
          sub: "H1–H3 semantic layout hierarchy"
        };
      case "imageAltText":
        return {
          icon: <Globe className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Image Alt Text",
          sub: "Accessibility & image indexing"
        };
      case "pageSpeed":
        return {
          icon: <Flame className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Page Speed",
          sub: "Core performance indices"
        };
      case "mobileFriendliness":
        return {
          icon: <Info className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Mobile Signals",
          sub: "Responsiveness & touch targets"
        };
      case "links":
        return {
          icon: <ExternalLink className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Internal & External Links",
          sub: "Site routing structure"
        };
      case "keywordUsage":
        return {
          icon: <Sparkles className="w-5 h-5" />,
          bgClass: baseBg,
          label: "Keyword Usage",
          sub: "Context semantic synergy analysis"
        };
      default:
        return {
          icon: <Info className="w-5 h-5" />,
          bgClass: baseBg,
          label: key,
          sub: "Technical metrics"
        };
    }
  };

  const countIssues = () => {
    if (!report) return { critical: 0, warning: 0, total: 0 };
    let critical = 0;
    let warning = 0;
    Object.values(report.categories).forEach((cat: any) => {
      cat.issues.forEach((issue: any) => {
        if (issue.severity === "critical") critical++;
        if (issue.severity === "warning") warning++;
      });
    });
    return { critical, warning, total: critical + warning };
  };

  const issueStats = countIssues();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      
      {/* HIGH-DENSITY TOP NAVIGATION HEADER */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-xs shrink-0 sticky top-0 z-40 no-print">
        <div className="flex items-center gap-3 cursor-pointer" onClick={handleNewAudit}>
          <div className="w-10 h-10 bg-[#4F46E5] rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 font-display">
            AI SEO <span className="text-[#4F46E5]">Auditor</span>
          </span>
        </div>

        {/* Dynamic header nested Search input when report is loaded */}
        {report && (
          <div className="flex-1 max-w-2xl px-8 hidden md:block no-print">
            <div className="relative flex items-center">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAudit(url);
                  }
                }}
                placeholder="Audit website page address..."
                className="w-full bg-slate-100 border-none rounded-full py-2.5 pl-5 pr-32 text-sm focus:ring-2 focus:ring-indigo-500 font-medium"
              />
              <button
                onClick={() => handleAudit(url)}
                className="absolute right-1.5 bg-[#4F46E5] text-white px-5 py-1.5 rounded-full text-sm font-semibold hover:bg-indigo-750 transition-colors"
                id="btn-header-audit"
              >
                Audit Site
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          {report && (
            <>
              <button
                onClick={handlePrint}
                className="no-print flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer text-slate-700"
                id="header-btn-print"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </button>
              
              <button
                onClick={handleNewAudit}
                className="no-print hidden sm:flex items-center gap-1.5 bg-[#4F46E5] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-750 transition-colors cursor-pointer"
                id="header-btn-reset"
              >
                <RefreshCw className="w-4 h-4" />
                <span>New Audit</span>
              </button>
            </>
          )}

          {!report && (
            <a
              href="https://ai.studio/build"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1"
            >
              <span>Powered by Gemini 3.5</span>
            </a>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER STREAM */}
      <div className="flex-1 overflow-auto">
        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            
            {/* LANDING PAGE - FULL HERO ROW (IF NO REPORT LOADED) */}
            {!report && !isLoading && (
              <motion.div
                key="landing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="max-w-2xl mx-auto space-y-8 sm:space-y-12 py-10"
              >
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center space-x-2 bg-indigo-50 text-indigo-800 border border-indigo-100 px-3.5 py-1 rounded-full text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Real-time crawls powered by Gemini AI</span>
                  </div>
                  <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-slate-900 leading-tight">
                    Analyze and Optimize Your <br />
                    <span className="text-[#4F46E5] relative">
                      Website's SEO Health
                    </span>
                  </h1>
                  <p className="text-base sm:text-lg text-slate-500 font-normal max-w-xl mx-auto leading-relaxed">
                    Evaluate page structures, heading hierarchy, image metadata, page speeds, and keyword synergy to unlock search visibility.
                  </p>
                </div>

                {/* AUDIT FORM */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAudit(url);
                    }}
                    className="space-y-4"
                  >
                    <label htmlFor="url-input" className="block text-sm font-semibold text-slate-700">
                      Enter any public URL to initiate a full SEO health audit
                    </label>
                    <div className="relative rounded-xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Globe className="w-5 h-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="url"
                        id="url-input"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="e.g. acme-creative.design or www.mybusiness.com"
                        className="block w-full rounded-xl border border-slate-250 py-3.5 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-base"
                      />
                    </div>

                    {error && (
                      <div className="flex items-start space-x-2 text-rose-600 text-sm bg-rose-50 p-3 rounded-lg border border-rose-100">
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#4F46E5] hover:bg-indigo-700 text-white font-semibold rounded-xl px-5 py-3.5 flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
                        id="btn-audit-site"
                      >
                        <span>Audit Site Now</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      
                      <button
                        type="button"
                        onClick={triggerSampleAudit}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium rounded-xl px-5 py-3.5 flex items-center justify-center space-x-2 transition-colors cursor-pointer"
                        id="btn-try-sample"
                      >
                        <span>Explore Sandbox Example</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* FEATURES BENCHMARK GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <div className="flex items-start space-x-3 p-5 bg-white rounded-xl border border-slate-200">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100 shadow-2xs shrink-0">
                      <Gauge className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Full Metadata Evaluation</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">Identifies missing title tags, short meta descriptions, and non-optimized keywords on any landing page.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-5 bg-white rounded-xl border border-slate-200">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100 shadow-2xs shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Actionable plain-English fixes</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">Translates dry technical HTML failures into obvious, impact-driven instructions even non-coders can execute.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* LOADING ELEMENT WORKFLOW STATE */}
            {isLoading && (
              <motion.div
                key="loader"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.2 }}
                className="max-w-md mx-auto py-20 text-center space-y-8"
              >
                <div className="relative inline-flex items-center justify-center">
                  <span className="absolute inline-flex h-20 w-20 rounded-full bg-indigo-100 opacity-75 pulse-ring-indigo"></span>
                  <div className="relative w-20 h-20 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
                    <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display font-semibold text-2xl text-slate-800">
                    SEO Audit in Progress
                  </h2>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto animate-pulse">
                    {loadingStage}
                  </p>
                </div>

                <div className="space-y-1.5 max-w-sm mx-auto">
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${loadingProgress}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>Auditing elements</span>
                    <span>{Math.round(loadingProgress)}%</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* HIGH-DENSITY REPORT DASHBOARD GRID SCREEN (IF REPORT IS VALID) */}
            {report && !isLoading && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                
                {/* SUB HEADER INFO RAIL FOR MOBILE / NON-DESKTOP SEARCH */}
                <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                  <div className="space-y-1">
                    <button
                      onClick={handleNewAudit}
                      className="text-xs font-semibold text-slate-500 hover:text-indigo-600 flex items-center space-x-1"
                      id="btn-back-home"
                    >
                      <span>← Run another SEO website audit</span>
                    </button>
                    <div className="flex items-center space-x-2 mt-1">
                      <Globe className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span className="font-display font-semibold text-slate-800 select-all break-all text-base">
                        {report.url}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 no-print">
                    <button
                      onClick={handleExportMarkdown}
                      className="bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                      id="btn-download-md"
                    >
                      <Download className="w-4 h-4 text-slate-500" />
                      <span>Export Report</span>
                    </button>

                    <button
                      onClick={handlePrint}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                      id="btn-print-action"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print PDF Report</span>
                    </button>
                  </div>
                </div>

                {/* PRINT ONLY HEADER */}
                <div className="hidden print-only py-4 border-b border-slate-200 space-y-2 mb-6">
                  <h1 className="text-3xl font-bold font-display text-slate-900">AI SEO Website Audit Health Report</h1>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>URL Audited: <strong>{report.url}</strong></span>
                    <span>Date of Inspection: {report.auditTime}</span>
                  </div>
                </div>

                {/* DUAL COLUMN HIGH-DENSITY GRID SECTION */}
                <div className="flex flex-col lg:flex-row gap-6 items-start">
                  
                  {/* LEFT COLUMN: GAUGE CARD & CORE STATISTICS SIDEBAR */}
                  <aside className="w-full lg:w-80 flex flex-col gap-6 shrink-0 no-print">
                    
                    {/* OVERALL HEALTH CARD */}
                    <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-250 flex flex-col items-center text-center">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Overall Health Score</h3>
                      
                      <div className="relative w-48 h-48 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                          <circle cx="96" cy="96" r="88" stroke="#E2E8F0" strokeWidth="12" fill="transparent" />
                          <motion.circle
                            cx="96"
                            cy="96"
                            r="88"
                            stroke={report.overallScore >= 80 ? "#10B981" : report.overallScore >= 50 ? "#F59E0B" : "#EF4444"}
                            strokeWidth="12"
                            strokeDasharray="553"
                            initial={{ strokeDashoffset: 553 }}
                            animate={{ strokeDashoffset: 553 - (report.overallScore / 100) * 553 }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            fill="transparent"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="text-5xl font-extrabold text-slate-900 font-display">
                            {report.overallScore}
                          </span>
                          <span className="text-[11px] font-bold text-indigo-600 mt-1 uppercase">
                            GRADE: {report.overallGrade}
                          </span>
                        </div>
                      </div>

                      <p className="mt-6 text-sm text-slate-500 leading-relaxed">
                        Your site health is <span className={`font-semibold ${report.overallScore >= 80 ? "text-emerald-600" : report.overallScore >= 50 ? "text-amber-500" : "text-rose-500"}`}>
                          {report.overallScore >= 80 ? "Above Average" : report.overallScore >= 50 ? "Average" : "Below Average"}
                        </span> with several critical improvements recommended.
                      </p>
                    </div>

                    {/* DENSE DARK SUMMARY BOARD */}
                    <div className="bg-slate-900 rounded-2xl p-6 shadow-sm text-white">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Audit Summary</h4>
                      
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 transition-all">
                          <span className="text-sm text-slate-300">Critical Issues</span>
                          <span className="text-rose-400 font-extrabold text-base">{issueStats.critical}</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 transition-all">
                          <span className="text-sm text-slate-300">Warnings</span>
                          <span className="text-amber-400 font-extrabold text-base">{issueStats.warning}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 transition-all">
                          <span className="text-sm text-slate-300">Passed Checks</span>
                          <span className="text-emerald-400 font-extrabold text-base">
                            {8 - (issueStats.critical + (issueStats.warning > 0 ? 1 : 0)) > 8 
                              ? 8 
                              : Math.max(0, 8 - (report.overallScore < 50 ? 5 : report.overallScore < 80 ? 3 : 1))}
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 transition-all">
                          <span className="text-sm text-slate-300">Auditees Scanned</span>
                          <span className="text-teal-400 font-extrabold text-base">8 Focuses</span>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                          Powered by Gemini AI
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
                          Deep semantic crawler analysis complete. Structured diagnostics compiled.
                        </p>
                      </div>
                    </div>

                    {/* RECENT INSPECTION TIMELINE */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Audit Timestamp</h4>
                      <div className="text-xs text-slate-600 font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        {report.auditTime}
                      </div>
                    </div>

                  </aside>

                  {/* RIGHT COLUMN: EXECUTIVE SUMMARY & CATEGORY TILES GRID */}
                  <div className="flex-1 space-y-6 w-full">
                    
                    {/* EXECUTIVE SUMMARY BLOCK */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs relative overflow-hidden">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 text-indigo-600">
                          <Sparkles className="w-5 h-5 fill-indigo-100" />
                          <span className="text-xs uppercase tracking-widest font-extrabold">Gemini Artificial Intelligence Assessment</span>
                        </div>
                        <h2 className="text-2xl font-bold font-display tracking-tight text-slate-900">
                          Primary Executive Audit Review
                        </h2>
                        <p className="text-slate-600 text-sm leading-relaxed antialiased">
                          {report.overallSummary}
                        </p>
                      </div>
                    </div>

                    {/* CATEGORY LIST CONTROLLER BUTTON PANEL */}
                    <div className="flex items-center justify-between no-print border-b border-slate-200 pb-3 mt-4">
                      <h3 className="font-display font-semibold text-lg text-slate-800">
                        SEO Category Auditing Breakdown
                      </h3>
                      <div className="flex items-center space-x-2 text-xs font-bold">
                        <button
                          onClick={() => toggleAllCategories(true)}
                          className="text-slate-500 hover:text-indigo-600 py-1 px-2 rounded hover:bg-slate-100 transition-colors"
                        >
                          Expand All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          onClick={() => toggleAllCategories(false)}
                          className="text-slate-500 hover:text-indigo-600 py-1 px-2 rounded hover:bg-slate-100 transition-colors"
                        >
                          Collapse All
                        </button>
                      </div>
                    </div>

                    {/* MAIN EXPANDABLE CATEGORIES GROUP */}
                    <div className="grid grid-cols-1 gap-4">
                      {Object.entries(report.categories).map(([key, value]) => {
                        const cat = value as CategoryAnalysis;
                        const styles = getStatusBadgeStyles(cat.status);
                        const iconsDetails = getCategoryIconDetails(key, cat.status);
                        const isCollapsed = !openCategories[key];

                        return (
                          <div
                            key={key}
                            className={`rounded-xl border overflow-hidden transition-all duration-200 bg-white print-page-break ${
                              isCollapsed ? "border-slate-200 shadow-sm" : "border-slate-300 shadow-sm shadow-indigo-50/50"
                            }`}
                          >
                            {/* COLLAPSIBLE EVENT BUTTON */}
                            <button
                              onClick={() => toggleCategory(key)}
                              className="w-full flex items-center justify-between p-5 text-left select-none focus:outline-none hover:bg-slate-50/60 no-print transition-colors"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className={`p-2.5 rounded-lg shrink-0 ${iconsDetails.bgClass}`}>
                                  {iconsDetails.icon}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight font-display">
                                    {iconsDetails.label}
                                  </h4>
                                  <p className="text-xs text-slate-500 leading-tight">
                                    {iconsDetails.sub}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center space-x-4 shrink-0">
                                {/* Inner score visual badge */}
                                <div className="text-right">
                                  <span className="text-slate-400 text-xs font-semibold mr-1">Score:</span>
                                  <span className={`text-sm sm:text-base font-extrabold font-display ${getScoreColorClass(cat.score)}`}>
                                    {cat.score}
                                  </span>
                                  <span className="text-slate-400 text-xs font-normal">/100</span>
                                </div>

                                <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight ${
                                  cat.status === "good" ? "bg-emerald-100 text-emerald-700" :
                                  cat.status === "warning" ? "bg-amber-100 text-amber-700" :
                                  "bg-rose-600 text-white"
                                }`}>
                                  {cat.status}
                                </div>

                                <div className="text-slate-300 hidden sm:block">
                                  {!isCollapsed ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                                </div>
                              </div>
                            </button>

                            {/* PRINT STATE PLAIN HEADER */}
                            <div className="hidden print-only p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 font-display">
                              <span className="font-bold text-base">{iconsDetails.label}</span>
                              <span className={`font-bold text-sm ${getScoreColorClass(cat.score)}`}>
                                Score: {cat.score}/100 - {cat.status.toUpperCase()}
                              </span>
                            </div>

                            {/* COLLAPSIBLE DETAILS CONTAINER */}
                            <AnimatePresence initial={false}>
                              {(!isCollapsed || window.matchMedia("print").matches) && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2, ease: "easeInOut" }}
                                  className="border-t border-slate-100"
                                >
                                  <div className="p-5 sm:p-6 space-y-6 bg-[#FCFDFD]">
                                    
                                    {/* Overall Gauge level row indicator */}
                                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-center justify-between gap-4">
                                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest shrink-0">
                                        Evaluation Rating
                                      </span>
                                      <div className="flex-1 flex items-center gap-3">
                                        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                          <div
                                            className={`h-1.5 rounded-full ${getScoreColorClass(cat.score)}`}
                                            style={{ width: `${cat.score}%` }}
                                          ></div>
                                        </div>
                                        <span className="text-xs font-extrabold font-mono text-slate-700 w-8 text-right">
                                          {cat.score}%
                                        </span>
                                      </div>
                                    </div>

                                    {/* Findings lists */}
                                    <div className="space-y-3">
                                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        <Info className="w-4 h-4 text-slate-300" />
                                        <span>Crawl Findings & properties discovered</span>
                                      </h5>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {cat.findings.map((finding, idx) => (
                                          <div
                                            key={idx}
                                            className="flex items-start gap-2.5 bg-white p-3 rounded-lg border border-slate-200 shadow-3xs"
                                          >
                                            {finding.isOk ? (
                                              <div className="text-emerald-500 shrink-0 mt-0.5">
                                                <ShieldCheck className="w-4.5 h-4.5" />
                                              </div>
                                            ) : (
                                              <div className="text-rose-400 shrink-0 mt-0.5">
                                                <AlertTriangle className="w-4.5 h-4.5" />
                                              </div>
                                            )}
                                            <div className="min-w-0">
                                              <span className="text-xs font-bold text-slate-600 block leading-tight">
                                                {finding.label}
                                              </span>
                                              <span className="text-xs text-slate-500 mt-1 block break-words">
                                                {finding.detail}
                                              </span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Issues & Actions panel */}
                                    <div className="space-y-4">
                                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        <Wrench className="w-4 h-4 text-slate-300" />
                                        <span>Actionable fixes parsed by Gemini AI ({cat.issues.length})</span>
                                      </h5>
                                      
                                      {cat.issues.length > 0 ? (
                                        <div className="grid grid-cols-1 gap-3">
                                          {cat.issues.map((issue, idx) => (
                                            <div
                                              key={idx}
                                              className={`rounded-xl border p-4 sm:p-5 flex flex-col md:flex-row items-stretch gap-4 bg-white border-slate-200 shadow-3xs`}
                                            >
                                              
                                              {/* Severity left badge */}
                                              <div className="md:w-36 shrink-0 flex md:flex-col items-start gap-2 md:border-r border-slate-100 pr-2">
                                                <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full ${
                                                  issue.severity === "critical" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                                                }`}>
                                                  {issue.severity === "critical" ? (
                                                    <>
                                                      <Flame className="w-3 h-3 text-rose-500" />
                                                      <span>Critical</span>
                                                    </>
                                                  ) : (
                                                    <>
                                                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                                                      <span>Warning</span>
                                                    </>
                                                  )}
                                                </span>
                                              </div>

                                              {/* Details */}
                                              <div className="space-y-3 flex-1 min-w-0">
                                                <div>
                                                  <h6 className="font-bold text-slate-900 text-sm">
                                                    {issue.problem}
                                                  </h6>
                                                </div>
                                                
                                                <div className="grid grid-cols-1 gap-2 bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                                                  <div>
                                                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                                      SEO Impact & reasoning
                                                    </span>
                                                    <p className="text-slate-600 text-xs mt-0.5 leading-relaxed font-normal">
                                                      {issue.impact}
                                                    </p>
                                                  </div>
                                                  <div className="pt-2 border-t border-slate-200/60">
                                                    <span className="block text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest">
                                                      Step-By-Step Solution Fix
                                                    </span>
                                                    <p className="text-slate-800 text-xs mt-0.5 leading-relaxed font-semibold">
                                                      {issue.fix}
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>

                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs p-4 rounded-xl flex items-center space-x-2.5 shadow-3xs">
                                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                          <span className="font-semibold">
                                            Excellent! No crucial optimization actions or errors diagnosed for this SEO category.
                                          </span>
                                        </div>
                                      )}
                                    </div>

                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                </div>

                {/* RELOAD BAR COORDINATES */}
                <div className="bg-white border border-slate-250 rounded-2xl p-6 text-center space-y-3 no-print">
                  <span className="text-slate-500 text-xs font-semibold block uppercase tracking-wider">
                    Ready to audit another website or restart?
                  </span>
                  <button
                    onClick={handleNewAudit}
                    className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg px-5 py-3 transition-all shadow-sm cursor-pointer"
                    id="btn-footer-restart"
                  >
                    <span>Start New Website SEO Audit</span>
                  </button>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>

      {/* FOOTER SYSTEM COPYRIGHT RAIL */}
      <footer className="border-t border-slate-200 bg-white no-print py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 h-full flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>AI SEO Auditor — High Density Analysis Suite</span>
          </div>
          <div>
            <span>© 2026 AI Studio Build. Licensed under Apache 2.0.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
