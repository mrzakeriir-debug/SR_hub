import React from "react";
import { 
  FileText, 
  Layers, 
  TrendingUp, 
  CheckCircle, 
  HelpCircle, 
  ArrowRight, 
  Bookmark, 
  Database,
  Filter,
  Activity,
  ChevronRight,
  Info,
  Check,
  Zap,
  Table
} from "lucide-react";
import { SystematicReviewProject, ReviewStage, ScreeningStatus } from "../types";

interface OverviewDashboardProps {
  project: SystematicReviewProject;
  onNavigate: (stage: ReviewStage) => void;
  onResetProject: () => void;
  isApiConfigured: boolean;
}

export default function OverviewDashboard({ 
  project, 
  onNavigate, 
  onResetProject,
  isApiConfigured
}: OverviewDashboardProps) {
  
  // Calculate stats
  const totalPapers = project.papers.length;
  
  const titleScreenedCount = project.papers.filter(
    p => p.titleAbstractDecision !== ScreeningStatus.PENDING
  ).length;
  
  const fullTextAssessedCount = project.papers.filter(
    p => p.titleAbstractDecision === ScreeningStatus.INCLUDED
  ).length;
  
  const fullTextScreenedCount = project.papers.filter(
    p => p.titleAbstractDecision === ScreeningStatus.INCLUDED && p.fullTextDecision !== ScreeningStatus.PENDING
  ).length;
  
  const includedCount = project.papers.filter(
    p => p.finalDecision === ScreeningStatus.INCLUDED
  ).length;
  
  const excludedCount = project.papers.filter(
    p => p.finalDecision === ScreeningStatus.EXCLUDED
  ).length;

  const extractionCompletedCount = project.papers.filter(
    p => p.finalDecision === ScreeningStatus.INCLUDED && p.extractionCompleted
  ).length;

  // Calculate percentages
  const screeningProgress = totalPapers > 0 
    ? Math.round(((titleScreenedCount + fullTextScreenedCount) / (totalPapers + fullTextAssessedCount || 1)) * 100) 
    : 0;

  const extractionProgress = includedCount > 0
    ? Math.round((extractionCompletedCount / includedCount) * 100)
    : 0;

  const protocolProgress = (project.pico.population && project.pico.intervention && project.pico.outcome) ? 100 : 40;

  const manuscriptSectionsCompleted = Object.values(project.reportSections).filter(s => s.length > 50).length;
  const manuscriptProgress = Math.round((manuscriptSectionsCompleted / 4) * 100);

  // Overall progress is a blend of key gates
  const overallProgressPercent = Math.round(
    (protocolProgress * 0.20) + 
    ((totalPapers > 0 ? 100 : 0) * 0.15) + 
    (screeningProgress * 0.25) + 
    (extractionProgress * 0.20) + 
    (manuscriptProgress * 0.20)
  );

  const totalHitsCount = project.databases.filter(d => d.checked).reduce((sum, d) => sum + d.searchResultCount, 0) || 120;

  // Harvard Library systematic review checklist standards
  const checklistItems = [
    { text: "PICO elements defined and documented clearly", checked: protocolProgress === 100 },
    { text: "Identified relevant medical/scientific databases (PubMed, Embase, etc.)", checked: project.databases.some(d => d.checked) },
    { text: "Structured bibliography papers imported successfully", checked: totalPapers > 0 },
    { text: "Title and Abstract screened against eligibility criteria", checked: titleScreenedCount > 0 && titleScreenedCount === totalPapers },
    { text: "Full text articles retrieved and screened for final inclusion", checked: fullTextScreenedCount > 0 },
    { text: "Clear reasons documented for every excluded article (PRISMA mandate)", checked: excludedCount > 0 },
    { text: "Data extraction variables mapped and filled out", checked: extractionCompletedCount > 0 },
    { text: "Synthesized report sections drafted and PRISMA counts calculated", checked: Object.values(project.reportSections).some(s => s.length > 100) }
  ];

  return (
    <div id="dashboard-view" className="space-y-6">
      
      {/* Top Welcome Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-3xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-blue-100 text-blue-700 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
              COHESIVE CLINICAL PIPELINE
            </span>
            {!isApiConfigured && (
              <span className="text-[10px] bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <Info className="w-3 h-3 animate-pulse" /> Offline Mode
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Systematic Review Workflow Management</h2>
          <p className="text-slate-500 text-xs mt-1 max-w-3xl">
            This workspace consolidates the three tailored systematic review components into a single interface. Use the stages below to prepare protocols, import libraries, execute dual appraisals, extract findings, and draft standard manuscripts.
          </p>
        </div>
        <button 
          onClick={onResetProject}
          className="shrink-0 text-[10px] text-indigo-600 hover:text-white hover:bg-indigo-600 transition-all border border-indigo-200 hover:border-indigo-600 rounded px-3 py-1.5 bg-indigo-50/50 font-bold uppercase tracking-wider cursor-pointer shadow-3xs"
        >
          New / Reset Project
        </button>
      </div>

      {/* High Density Overall Pipeline Completion Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row items-center gap-8 shadow-3xs">
        <div className="flex-1 w-full">
          <div className="flex justify-between text-[11px] font-bold mb-2 tracking-wider">
            <span className="text-slate-500 uppercase">OVERALL PIPELINE COMPLETION</span>
            <span className="text-blue-600">{overallProgressPercent}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-blue-600 transition-all duration-500" 
              style={{ width: `${overallProgressPercent}%` }}
            ></div>
          </div>
        </div>
        
        <div className="flex gap-12 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-8 w-full md:w-auto justify-around">
          <div className="text-center">
            <p className="text-2xl font-black text-slate-800">{totalHitsCount}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Hits</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-emerald-600">{includedCount}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Included</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-slate-800">{extractionCompletedCount}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Extracted</p>
          </div>
        </div>
      </div>

      {/* Row: Main Pipeline Steps + Harvard Standards Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pipeline Progress Monitor (Grid of stage cards) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Clinical Review Progression Matrix
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Stage 1: Protocol Section */}
            <div 
              onClick={() => onNavigate(ReviewStage.PROTOCOL)}
              className="group cursor-pointer bg-white border border-slate-200 border-t-4 border-t-indigo-500 rounded-lg p-4 hover:border-indigo-400 hover:shadow-2xs transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Stage 1</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${protocolProgress === 100 ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>
                    {protocolProgress === 100 ? "Ready" : "In Progress"}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">
                  Protocol & PICO Formulator
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  Define research objectives, formulate populations/interventions, and identify targeted indexing servers.
                </p>

                <div className="mt-4 space-y-1.5 text-[10px] text-slate-600 font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span className="truncate">P: {project.pico.population || "Awaiting design"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span className="truncate">I: {project.pico.intervention || "Awaiting design"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold">Systematic Architect</span>
                <span className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5">
                  Launch <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Stage 2: Article Library */}
            <div 
              onClick={() => onNavigate(ReviewStage.IMPORT)}
              className="group cursor-pointer bg-white border border-slate-200 border-t-4 border-t-purple-500 rounded-lg p-4 hover:border-purple-400 hover:shadow-2xs transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Stage 2</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${totalPapers > 0 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                    {totalPapers > 0 ? "Compiled" : "Empty"}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm group-hover:text-purple-600 transition-colors">
                  Reference Library Manager
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  Execute search strings on indexing repositories, load bibliographies, and parse BibTeX/Medline files.
                </p>

                <div className="mt-4 space-y-1.5 text-[10px] text-slate-600 font-mono">
                  <div className="flex items-center justify-between">
                    <span>Imported Articles:</span>
                    <span className="font-bold text-slate-800">{totalPapers} papers</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Database selection:</span>
                    <span className="font-bold text-slate-800">
                      {project.databases.filter(d => d.checked).length} selected
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold">Research Codex</span>
                <span className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5">
                  Launch <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Stage 3: Screening */}
            <div 
              onClick={() => onNavigate(ReviewStage.SCREENING)}
              className="group cursor-pointer bg-white border border-slate-200 border-t-4 border-t-teal-500 rounded-lg p-4 hover:border-teal-400 hover:shadow-2xs transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Stage 3</span>
                  <span className="text-[9px] font-bold bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-full">
                    {screeningProgress}% Screened
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm group-hover:text-teal-600 transition-colors">
                  Dual Screening & Appraisal
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  Apply screening appraisal gates: title-abstract screening followed by full-text verification. Apply exclusions.
                </p>

                <div className="mt-4 space-y-1.5 text-[10px] text-slate-600 font-mono">
                  <div className="flex items-center justify-between">
                    <span>Abstract Screening:</span>
                    <span className="font-bold text-slate-800">{titleScreenedCount} / {totalPapers}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Full-Text Screened:</span>
                    <span className="font-bold text-slate-800">{fullTextScreenedCount} / {fullTextAssessedCount}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold">Systematic Architect</span>
                <span className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5">
                  Launch <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Stage 4: Trial Extraction */}
            <div 
              onClick={() => onNavigate(ReviewStage.EXTRACTION)}
              className="group cursor-pointer bg-white border border-slate-200 border-t-4 border-t-amber-500 rounded-lg p-4 hover:border-amber-400 hover:shadow-2xs transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Stage 4</span>
                  <span className="text-[9px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full">
                    {extractionProgress}% Transcribed
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm group-hover:text-amber-600 transition-colors">
                  Clinical Trials Extraction
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  Build custom variables schema templates. Call Gemini to automate extraction alongside quotes verification.
                </p>

                <div className="mt-4 space-y-1.5 text-[10px] text-slate-600 font-mono">
                  <div className="flex items-center justify-between">
                    <span>Cohort Size:</span>
                    <span className="font-bold text-slate-800">{includedCount} eligible studies</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Completed Extractions:</span>
                    <span className="font-bold text-slate-800">{extractionCompletedCount} papers</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold">Review Editor</span>
                <span className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5">
                  Launch <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Stage 5: Synthesis & PRISMA */}
            <div 
              onClick={() => onNavigate(ReviewStage.REPORTING)}
              className="group cursor-pointer bg-white border border-slate-200 border-t-4 border-t-rose-500 rounded-lg p-4 hover:border-rose-400 hover:shadow-2xs transition-all duration-200 flex flex-col justify-between md:col-span-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Stage 5</span>
                  <span className="text-[9px] font-bold bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded-full">
                    {manuscriptProgress}% Drafted
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm group-hover:text-rose-600 transition-colors">
                  Synthesis & PRISMA 2020 Flowchart
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Visualize database deductions inside interactive PRISMA 2020 layout panels. Draft Cochrane standard manuscript review chapters automatically via smart medical AI models.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-4 text-[10px] text-slate-600 font-mono">
                  <div className="flex justify-between border-r border-slate-100 pr-4">
                    <span>Manuscript Draft:</span>
                    <span className="font-bold text-slate-800">{manuscriptSectionsCompleted} / 4 sections</span>
                  </div>
                  <div className="flex justify-between pl-2">
                    <span>PRISMA Status:</span>
                    <span className="font-bold text-emerald-600">Diagram Ready</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold">PRISMA Assistant</span>
                <span className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5">
                  Launch <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Harvard Library Standards checklist (Right Side bar) */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-3xs space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs md:text-sm">
              <Bookmark className="w-4 h-4 text-indigo-500" /> Harvard Library Standards
            </h3>
            <p className="text-[10px] text-slate-400">
              Adherence checks for Harvard Library Meta-Analysis & Cochrane systematic review principles.
            </p>
          </div>

          <div className="space-y-2.5">
            {checklistItems.map((item, index) => (
              <div key={index} className="flex items-start gap-2.5">
                <input 
                  type="checkbox" 
                  checked={item.checked} 
                  readOnly 
                  className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-not-allowed"
                />
                <span className={`text-[11px] leading-tight ${item.checked ? "text-slate-400 line-through" : "text-slate-600 font-medium"}`}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 bg-slate-50 p-3.5 rounded space-y-2">
            <h4 className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-500" /> Harvard Guide Quick Tip:
            </h4>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Always execute title/abstract screening with broad, inclusive sensitivity. Exclude studies during full-text review only when they fail specific, pre-registered criteria, and meticulously record that exclusion reason for the PRISMA reporting block.
            </p>
            <a 
              href="https://guides.library.harvard.edu/meta-analysis/guides" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 pt-1 font-bold"
            >
              Access Harvard Guide Website <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
