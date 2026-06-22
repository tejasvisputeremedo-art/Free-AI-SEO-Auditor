export interface Finding {
  label: string;
  detail: string;
  isOk: boolean;
}

export interface Issue {
  problem: string;
  impact: string;
  fix: string;
  severity: "warning" | "critical";
}

export interface CategoryAnalysis {
  categoryName: string;
  score: number;
  status: "good" | "warning" | "critical";
  findings: Finding[];
  issues: Issue[];
}

export interface SEOReport {
  url: string;
  auditTime: string;
  overallScore: number;
  overallGrade: string;
  overallSummary: string;
  categories: {
    titleTag: CategoryAnalysis;
    metaDescription: CategoryAnalysis;
    headings: CategoryAnalysis;
    imageAltText: CategoryAnalysis;
    pageSpeed: CategoryAnalysis;
    mobileFriendliness: CategoryAnalysis;
    links: CategoryAnalysis;
    keywordUsage: CategoryAnalysis;
  };
}

export interface AuditRequest {
  url: string;
}

export interface AuditResponse {
  success: boolean;
  error?: string;
  report?: SEOReport;
}
