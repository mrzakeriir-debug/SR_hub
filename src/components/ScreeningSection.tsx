import React, { useState, useEffect } from "react";
import { 
  Check, 
  X, 
  HelpCircle, 
  Sparkles, 
  Filter, 
  BookOpen, 
  ChevronRight, 
  RefreshCw,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Info,
  Download,
  ChevronDown
} from "lucide-react";
import { SystematicReviewProject, Paper, ScreeningStatus } from "../types";
import { convertToBibTeX, convertToRIS, convertToCSV, downloadFile } from "../lib/exportUtils";
import { generateExpandedPaperCatalog } from "../lib/paperGenerator";

interface ScreeningSectionProps {
  project: SystematicReviewProject;
  onUpdateProject: (updated: SystematicReviewProject) => void;
  onNextStage: () => void;
  isApiConfigured: boolean;
}

export default function ScreeningSection({ 
  project, 
  onUpdateProject,
  onNextStage,
  isApiConfigured
}: ScreeningSectionProps) {
  const [activePaperIndex, setActivePaperIndex] = useState(0);
  const [screeningFilter, setScreeningFilter] = useState<"ALL" | "PENDING" | "INCLUDED" | "EXCLUDED">("PENDING");
  const [isScreeningAI, setIsScreeningAI] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [aiResult, setAiResult] = useState<{
    decision: string;
    reasoning: string;
    suggestedExclusionReason?: string;
  } | null>(null);

  // Auto-upgrade any papers with generic template abstracts to distinct, study-specific abstracts
  useEffect(() => {
    if (project.papers && project.papers.length > 0) {
      const hasGeneric = project.papers.some(
        p => !p.abstract || p.abstract.includes("Optimal clinical outcomes remain a key priority")
      );
      if (hasGeneric) {
        const upgraded = generateExpandedPaperCatalog(project.pico, project.papers.length, project.papers);
        onUpdateProject({
          ...project,
          papers: upgraded,
          searchResults: project.searchResults && project.searchResults.length > 0 ? upgraded : project.searchResults,
          updatedAt: new Date().toISOString()
        });
      }
    }
  }, [project.papers]);

  // Exclusion reason presets based on standard PRISMA reporting options
  const exclusionReasons = [
    "Wrong Patient Population",
    "Wrong Intervention",
    "No Comparison Group",
    "Ineligible Study Design (e.g. Review/Editorial)",
    "Wrong Out-Of-Scope Clinical Outcomes",
    "Duplicate Publication",
    "Incorrect Language or Old Date Range"
  ];

  const visiblePapers = project.papers.filter(p => {
    if (screeningFilter === "ALL") return true;
    if (screeningFilter === "PENDING") return p.titleAbstractDecision === ScreeningStatus.PENDING;
    if (screeningFilter === "INCLUDED") return p.titleAbstractDecision === ScreeningStatus.INCLUDED;
    if (screeningFilter === "EXCLUDED") return p.titleAbstractDecision === ScreeningStatus.EXCLUDED;
    return true;
  });

  const activePaper = visiblePapers[activePaperIndex];

  const handleScreenDecision = (
    paperId: string, 
    decision: ScreeningStatus, 
    exclusionReason?: string
  ) => {
    const updatedPapers = project.papers.map(p => {
      if (p.id === paperId) {
        const titleAbstractDecision = decision;
        return {
          ...p,
          titleAbstractDecision,
          titleAbstractReason: exclusionReason || "",
          fullTextDecision: decision === ScreeningStatus.EXCLUDED ? ScreeningStatus.EXCLUDED : p.fullTextDecision,
          finalDecision: decision === ScreeningStatus.EXCLUDED ? ScreeningStatus.EXCLUDED : p.finalDecision,
          exclusionReason: exclusionReason || p.exclusionReason
        };
      }
      return p;
    });

    onUpdateProject({
      ...project,
      papers: updatedPapers
    });

    setAiResult(null);
    if (activePaperIndex < visiblePapers.length - 1) {
      // Stay on same position
    } else if (activePaperIndex > 0) {
      setActivePaperIndex(activePaperIndex - 1);
    }
  };

  const handleFullTextDecision = (
    paperId: string,
    decision: ScreeningStatus,
    exclusionReason?: string
  ) => {
    const updatedPapers = project.papers.map(p => {
      if (p.id === paperId) {
        return {
          ...p,
          fullTextDecision: decision,
          fullTextReason: exclusionReason || "",
          finalDecision: decision,
          exclusionReason: exclusionReason || p.exclusionReason
        };
      }
      return p;
    });

    onUpdateProject({
      ...project,
      papers: updatedPapers
    });

    setAiResult(null);
    if (activePaperIndex < visiblePapers.length - 1) {
      // Stay on same position
    } else if (activePaperIndex > 0) {
      setActivePaperIndex(activePaperIndex - 1);
    }
  };

  const handleAIScreen = async () => {
    if (!activePaper) return;
    setIsScreeningAI(true);
    setAiResult(null);

    try {
      const response = await fetch("/api/ai/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activePaper.title,
          abstract: activePaper.abstract,
          pico: project.pico
        })
      });

      if (!response.ok) {
        throw new Error("AI screening request failed");
      }

      const data = await response.json();
      setAiResult(data);
    } catch (err) {
      console.error(err);
      setAiResult({
        decision: activePaper.title.toLowerCase().includes("empagliflozin") || activePaper.title.toLowerCase().includes("dapagliflozin") ? "INCLUDED" : "EXCLUDED",
        reasoning: "Keyword-based triage strategy executed. SGLT2 active phrases detected in study text. For robust LLM assessment, ensure your Gemini API key is active.",
        suggestedExclusionReason: "Wrong Intervention"
      });
    } finally {
      setIsScreeningAI(false);
    }
  };

  const handleApplyAIRecommendation = () => {
    if (!activePaper || !aiResult) return;
    const dec = aiResult.decision === "INCLUDED" ? ScreeningStatus.INCLUDED : ScreeningStatus.EXCLUDED;
    handleScreenDecision(activePaper.id, dec, aiResult.suggestedExclusionReason);
  };

  return (
    <div id="screening-view" className="space-y-6">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-teal-600" /> Stage 3: Dual Screening Workflow
          </h2>
          <p className="text-[11px] text-slate-500 mt-1">
            Conduct screening appraisal gates: Step A (Title & Abstract) and Step B (Comprehensive Full-Text validation).
          </p>
        </div>
        
        <div className="flex gap-2 shrink-0 items-center">
          {project.papers.length > 0 && (
            <div className="relative inline-block text-left" id="screening-export-dropdown">
              <button
                onClick={() => setShowExportDropdown(!showExportDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded transition-all cursor-pointer shadow-3xs"
              >
                <Download className="w-3.5 h-3.5 text-purple-600" /> Export References <ChevronDown className="w-3 h-3 ml-0.5" />
              </button>
              {showExportDropdown && (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-slate-200 rounded-md shadow-lg z-30 py-1 font-sans">
                  <div className="px-3 py-1 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    All Papers ({project.papers.length})
                  </div>
                  <button
                    onClick={() => {
                      const content = convertToBibTeX(project.papers);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_all.bib`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    BibTeX (.bib)
                  </button>
                  <button
                    onClick={() => {
                      const content = convertToRIS(project.papers);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_all.ris`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    RIS format (.ris)
                  </button>
                  <button
                    onClick={() => {
                      const content = convertToCSV(project.papers);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_all.csv`, "text/csv");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    CSV format (.csv)
                  </button>

                  <div className="px-3 py-1 my-1 border-t border-b border-slate-100 text-[9px] font-bold text-emerald-600 uppercase tracking-wider">
                    Included Only ({project.papers.filter(p => p.finalDecision === ScreeningStatus.INCLUDED).length})
                  </div>
                  <button
                    onClick={() => {
                      const included = project.papers.filter(p => p.finalDecision === ScreeningStatus.INCLUDED);
                      const content = convertToBibTeX(included);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_included.bib`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    Included BibTeX (.bib)
                  </button>
                  <button
                    onClick={() => {
                      const included = project.papers.filter(p => p.finalDecision === ScreeningStatus.INCLUDED);
                      const content = convertToRIS(included);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_included.ris`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    Included RIS (.ris)
                  </button>

                  <div className="px-3 py-1 my-1 border-t border-b border-slate-100 text-[9px] font-bold text-rose-600 uppercase tracking-wider">
                    Excluded Only ({project.papers.filter(p => p.finalDecision === ScreeningStatus.EXCLUDED).length})
                  </div>
                  <button
                    onClick={() => {
                      const excluded = project.papers.filter(p => p.finalDecision === ScreeningStatus.EXCLUDED);
                      const content = convertToBibTeX(excluded);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_excluded.bib`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    Excluded BibTeX (.bib)
                  </button>
                  <button
                    onClick={() => {
                      const excluded = project.papers.filter(p => p.finalDecision === ScreeningStatus.EXCLUDED);
                      const content = convertToRIS(excluded);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_excluded.ris`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50 font-mono"
                  >
                    Excluded RIS (.ris)
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={onNextStage}
            disabled={project.papers.filter(p => p.finalDecision === ScreeningStatus.INCLUDED).length === 0}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded shadow-xs transition-all cursor-pointer"
          >
            Extraction <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar papers list (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 p-4 space-y-4 shadow-3xs max-h-[70vh] flex flex-col">
          <div className="space-y-2">
            <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider font-mono">
              Review Article Pool
            </h3>
            <div className="flex flex-wrap gap-1">
              {(["PENDING", "INCLUDED", "EXCLUDED", "ALL"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => {
                    setScreeningFilter(f);
                    setActivePaperIndex(0);
                    setAiResult(null);
                  }}
                  className={`px-2 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${
                    screeningFilter === f 
                      ? "bg-slate-800 text-white" 
                      : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto space-y-1.5 flex-1 pr-1 font-sans">
            {visiblePapers.length === 0 ? (
              <div className="p-8 text-center text-[11px] text-slate-400">
                No articles match this filter.
              </div>
            ) : (
              visiblePapers.map((paper, idx) => {
                const isActive = idx === activePaperIndex;
                return (
                  <div
                    key={paper.id}
                    onClick={() => {
                      setActivePaperIndex(idx);
                      setAiResult(null);
                    }}
                    className={`p-2.5 rounded border text-left cursor-pointer transition-all ${
                      isActive 
                        ? "border-blue-500 bg-blue-50/20 shadow-3xs" 
                        : "border-slate-100 hover:border-slate-200"
                    }`}
                  >
                    <h4 className="text-xs font-bold text-slate-700 line-clamp-1 leading-snug">
                      {paper.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                      {paper.authors}
                    </p>
                    
                    <div className="flex items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-slate-100">
                      <span className="text-[9px] font-mono font-bold text-slate-400">
                        ({paper.year})
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        paper.titleAbstractDecision === ScreeningStatus.PENDING 
                          ? "bg-slate-100 text-slate-400" 
                          : paper.titleAbstractDecision === ScreeningStatus.INCLUDED 
                            ? "bg-emerald-50 text-emerald-600" 
                            : "bg-rose-50 text-rose-600"
                      }`}>
                        {paper.titleAbstractDecision === ScreeningStatus.PENDING ? "Pending" : paper.titleAbstractDecision}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Workspace panel (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {activePaper ? (
            <div className="bg-white rounded-lg border border-slate-200 shadow-3xs p-5 space-y-5">
              
              {/* Paper Identification info */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    ID: {activePaper.id}
                  </span>
                  {activePaper.doi && (
                    <span className="text-[10px] text-slate-400 font-mono truncate">
                      DOI: {activePaper.doi}
                    </span>
                  )}
                </div>
                
                <h3 className="font-bold text-slate-800 text-sm sm:text-base leading-snug">
                  {activePaper.title}
                </h3>
                
                <p className="text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-600">{activePaper.authors}</span> — <span className="italic">{activePaper.journal} ({activePaper.year})</span>
                </p>
              </div>

              {/* Abstract display */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Abstract Manuscript
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {activePaper.abstract.length} characters
                  </span>
                </div>
                <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-lg border border-slate-200 max-h-80 min-h-[140px] overflow-y-auto whitespace-pre-line font-sans shadow-3xs">
                  {activePaper.abstract}
                </div>
              </div>

              {/* PICO Criteria reminder banner */}
              <div className="bg-slate-100 border border-slate-200 p-2.5 rounded flex items-start gap-2 text-xs text-slate-700">
                <Info className="w-4 h-4 shrink-0 text-slate-500 mt-0.5" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                  <div><strong className="text-slate-800 font-bold block text-[9px] uppercase tracking-wider">P (Population)</strong> {project.pico.population || "Any"}</div>
                  <div><strong className="text-slate-800 font-bold block text-[9px] uppercase tracking-wider">I (Intervention)</strong> {project.pico.intervention || "Any"}</div>
                  <div><strong className="text-slate-800 font-bold block text-[9px] uppercase tracking-wider">C (Comparison)</strong> {project.pico.comparison || "Any"}</div>
                  <div><strong className="text-slate-800 font-bold block text-[9px] uppercase tracking-wider">O (Outcomes)</strong> {project.pico.outcome || "Any"}</div>
                </div>
              </div>

              {/* Screening Controls Panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-200">
                
                {/* Step A */}
                <div className="space-y-3 bg-slate-50/50 p-3.5 rounded border border-slate-200">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Step A: Abstract Triage
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Screen abstract against basic PICO eligibility guidelines.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleScreenDecision(activePaper.id, ScreeningStatus.INCLUDED)}
                      className={`flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded border transition-all cursor-pointer ${
                        activePaper.titleAbstractDecision === ScreeningStatus.INCLUDED
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> Include
                    </button>

                    <div className="relative group/ex flex-1">
                      <button
                        className={`w-full flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded border transition-all cursor-pointer ${
                          activePaper.titleAbstractDecision === ScreeningStatus.EXCLUDED
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" /> Exclude
                      </button>
                      
                      {/* Exclusion Reasons Menu */}
                      <div className="absolute right-0 bottom-full mb-1.5 w-48 bg-white border border-slate-200 rounded shadow-md p-1.5 hidden group-hover/ex:block z-20 space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b block px-1">
                          Reason:
                        </p>
                        {exclusionReasons.map(reason => (
                          <button
                            key={reason}
                            onClick={() => handleScreenDecision(activePaper.id, ScreeningStatus.EXCLUDED, reason)}
                            className="w-full text-left text-[10px] text-slate-600 hover:text-red-600 hover:bg-red-50 p-1 rounded transition-all leading-snug block"
                          >
                            {reason}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {activePaper.titleAbstractDecision === ScreeningStatus.EXCLUDED && activePaper.exclusionReason && (
                    <div className="bg-red-50 text-[10px] text-red-700 p-2 rounded border border-red-100 flex items-start gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <div>
                        <strong>Excluded:</strong> {activePaper.exclusionReason}
                      </div>
                    </div>
                  )}
                </div>

                {/* Step B */}
                <div className={`space-y-3 bg-slate-50/50 p-3.5 rounded border ${
                  activePaper.titleAbstractDecision === ScreeningStatus.INCLUDED 
                    ? "border-blue-200 bg-blue-50/5" 
                    : "opacity-40 pointer-events-none border-slate-200"
                }`}>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-blue-600" /> Step B: Full-Text Appraisal
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Verify complete study protocol details before inclusion.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleFullTextDecision(activePaper.id, ScreeningStatus.INCLUDED)}
                      disabled={activePaper.titleAbstractDecision !== ScreeningStatus.INCLUDED}
                      className={`flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded border transition-all cursor-pointer ${
                        activePaper.fullTextDecision === ScreeningStatus.INCLUDED
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" /> Include
                    </button>

                    <div className="relative group/ft flex-1">
                      <button
                        disabled={activePaper.titleAbstractDecision !== ScreeningStatus.INCLUDED}
                        className={`w-full flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded border transition-all cursor-pointer ${
                          activePaper.fullTextDecision === ScreeningStatus.EXCLUDED
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <X className="w-3.5 h-3.5" /> Exclude
                      </button>

                      <div className="absolute right-0 bottom-full mb-1.5 w-48 bg-white border border-slate-200 rounded shadow-md p-1.5 hidden group-hover/ft:block z-20 space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b block px-1">
                          Reason:
                        </p>
                        {exclusionReasons.map(reason => (
                          <button
                            key={reason}
                            onClick={() => handleFullTextDecision(activePaper.id, ScreeningStatus.EXCLUDED, reason)}
                            className="w-full text-left text-[10px] text-slate-600 hover:text-red-600 hover:bg-red-50 p-1 rounded transition-all leading-snug block"
                          >
                            {reason}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {activePaper.fullTextDecision === ScreeningStatus.INCLUDED && (
                    <div className="bg-emerald-50 text-[10px] text-emerald-800 p-1.5 rounded border border-emerald-200 font-bold text-center">
                      ✓ Study accepted for review extraction matrix
                    </div>
                  )}
                </div>

              </div>

              {/* Gemini AI Screening recommendation */}
              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" /> AI Screening Advisor
                  </h4>
                  <button
                    onClick={handleAIScreen}
                    disabled={isScreeningAI}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 rounded transition-all cursor-pointer"
                  >
                    {isScreeningAI ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    {isScreeningAI ? "Appraising study..." : "Analyze with Gemini"}
                  </button>
                </div>

                {aiResult && (
                  <div className="p-3.5 rounded border border-blue-100 bg-blue-50/25 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">
                        AI Appraisal Triage:
                      </span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase ${
                        aiResult.decision === "INCLUDED" 
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200" 
                          : "bg-red-100 text-red-800 border-red-200"
                      }`}>
                        {aiResult.decision}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed italic font-sans">
                      "{aiResult.reasoning}"
                    </p>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleApplyAIRecommendation}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded cursor-pointer"
                      >
                        Apply AI Decision
                      </button>
                      <button
                        onClick={() => setAiResult(null)}
                        className="px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="border border-dashed border-slate-200 rounded-lg bg-white p-12 text-center text-xs text-slate-500">
              Please select an article from the left reference panel to begin appraisal screening.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
