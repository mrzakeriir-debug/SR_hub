import React, { useState } from "react";
import { 
  Check, 
  HelpCircle, 
  Sparkles, 
  ChevronRight, 
  RefreshCw,
  FileText,
  Clipboard,
  Save,
  ArrowDown,
  ArrowRight,
  Database,
  Filter,
  Layers,
  Edit2
} from "lucide-react";
import { SystematicReviewProject, Paper, ScreeningStatus } from "../types";

interface ReportingSectionProps {
  project: SystematicReviewProject;
  onUpdateProject: (updated: SystematicReviewProject) => void;
  isApiConfigured: boolean;
}

export default function ReportingSection({ 
  project, 
  onUpdateProject,
  isApiConfigured
}: ReportingSectionProps) {
  const [activeTab, setActiveTab] = useState<"PRISMA" | "MANUSCRIPT">("PRISMA");
  const [activeSection, setActiveSection] = useState<"introduction" | "methods" | "results" | "discussion">("introduction");
  const [manuscriptDrafts, setManuscriptDrafts] = useState({ ...project.reportSections });
  const [isDraftingAI, setIsDraftingAI] = useState(false);
  const [duplicatesCount, setDuplicatesCount] = useState(
    Math.round(project.databases.filter(d => d.checked).reduce((sum, d) => sum + d.searchResultCount, 0) * 0.15) || 12
  );
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Computations for PRISMA flowchart
  const databaseHitsTotal = project.databases.filter(d => d.checked).reduce((sum, d) => sum + d.searchResultCount, 0);
  const identifiedCount = databaseHitsTotal || 120;
  const duplicatesRemoved = duplicatesCount;
  const screenedCount = project.papers.length || (identifiedCount - duplicatesRemoved);
  
  const excludedAtScreenCount = project.papers.filter(
    p => p.titleAbstractDecision === ScreeningStatus.EXCLUDED
  ).length;

  const fullTextAssessedCount = project.papers.filter(
    p => p.titleAbstractDecision === ScreeningStatus.INCLUDED
  ).length;

  const fullTextExcludedCount = project.papers.filter(
    p => p.titleAbstractDecision === ScreeningStatus.INCLUDED && p.fullTextDecision === ScreeningStatus.EXCLUDED
  ).length;

  const includedCount = project.papers.filter(
    p => p.finalDecision === ScreeningStatus.INCLUDED
  ).length;

  // Compile exclusion reasons map
  const screenExclusionReasons: Record<string, number> = {};
  project.papers.filter(p => p.titleAbstractDecision === ScreeningStatus.EXCLUDED).forEach(p => {
    const reason = p.exclusionReason || "Other reasons";
    screenExclusionReasons[reason] = (screenExclusionReasons[reason] || 0) + 1;
  });

  const fullTextExclusionReasons: Record<string, number> = {};
  project.papers.filter(p => p.titleAbstractDecision === ScreeningStatus.INCLUDED && p.fullTextDecision === ScreeningStatus.EXCLUDED).forEach(p => {
    const reason = p.exclusionReason || "Wrong criteria";
    fullTextExclusionReasons[reason] = (fullTextExclusionReasons[reason] || 0) + 1;
  });

  const handleSaveManuscript = () => {
    onUpdateProject({
      ...project,
      reportSections: manuscriptDrafts,
      updatedAt: new Date().toISOString()
    });
    alert("Manuscript drafts saved successfully to workspace JSON.");
  };

  const handleTextChange = (section: keyof typeof manuscriptDrafts, val: string) => {
    setManuscriptDrafts(prev => ({
      ...prev,
      [section]: val
    }));
  };

  const handleCopy = (text: string, secName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(secName);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  // Trigger Gemini AI generation
  const handleGenerateSectionWithAI = async (sec: "introduction" | "methods" | "results" | "discussion") => {
    setIsDraftingAI(true);

    const prismaCounts = {
      identified: identifiedCount,
      duplicatesRemoved: duplicatesRemoved,
      screened: screenedCount,
      excludedAtScreen: excludedAtScreenCount,
      fullTextAssessed: fullTextAssessedCount,
      fullTextExcluded: fullTextExcludedCount,
      included: includedCount
    };

    const extractedDataSummary = project.papers
      .filter(p => p.finalDecision === ScreeningStatus.INCLUDED)
      .map((p, i) => {
        const fields = Object.entries(p.extractedData)
          .map(([k, v]) => `   - ${k}: ${v}`)
          .join("\n");
        return `[Trial #${i+1}] Title: ${p.title}\n - Authors: ${p.authors}\n${fields}`;
      })
      .join("\n\n");

    try {
      const response = await fetch("/api/ai/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: sec,
          pico: project.pico,
          prismaCounts,
          extractedSummary: extractedDataSummary || "No direct study extractions filled out yet."
        })
      });

      if (!response.ok) {
        throw new Error("AI reporting failed");
      }

      const data = await response.json();
      
      setManuscriptDrafts(prev => ({
        ...prev,
        [sec]: data.draft
      }));

    } catch (err) {
      console.error(err);
      const fallbackMarkdown = `## ${sec.toUpperCase()} DRAFT\n\n### Objectives & Framework\nOur review investigated the clinical efficacy of ${project.pico.intervention || "[Intervention]"} in ${project.pico.population || "[Population]"} with standard controls of ${project.pico.comparison || "[Comparison]"} measuring outcomes like ${project.pico.outcome || "[Outcomes]"}.\n\n### Flow Summary\nWe searched electronic databases and identified ${identifiedCount} records. Following title and abstract screen, ${fullTextAssessedCount} papers were evaluated in full, resulting in ${includedCount} clinical trials meeting criteria for data synthesis.`;
      
      setManuscriptDrafts(prev => ({
        ...prev,
        [sec]: fallbackMarkdown
      }));
    } finally {
      setIsDraftingAI(false);
    }
  };

  return (
    <div id="reporting-view" className="space-y-6">
      
      {/* Tab Switcher and Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded max-w-sm shrink-0">
          <button
            onClick={() => setActiveTab("PRISMA")}
            className={`px-3 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
              activeTab === "PRISMA" 
                ? "bg-white text-slate-900 shadow-3xs" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            PRISMA Flowchart
          </button>
          <button
            onClick={() => setActiveTab("MANUSCRIPT")}
            className={`px-3 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
              activeTab === "MANUSCRIPT" 
                ? "bg-white text-slate-900 shadow-3xs" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Manuscript Writer
          </button>
        </div>

        <div className="flex gap-2 shrink-0">
          {activeTab === "MANUSCRIPT" && (
            <button
              onClick={handleSaveManuscript}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-xs transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Manuscript Draft
            </button>
          )}
        </div>
      </div>

      {/* PRISMA Diagram Tab Workspace */}
      {activeTab === "PRISMA" && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-3xs space-y-2">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" /> Interactive PRISMA 2020 Diagram
            </h3>
            <p className="text-[11px] text-slate-400 leading-normal">
              PRISMA (Preferred Reporting Items for Systematic Reviews and Meta-Analyses) mandates logging reference attrition records at each evaluation gate. Live calculations are updated automatically below based on PICO decisions.
            </p>
            
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Manual Duplicates Count:</span>
                <input
                  type="number"
                  value={duplicatesCount}
                  onChange={(e) => setDuplicatesCount(parseInt(e.target.value) || 0)}
                  className="w-16 p-1 border border-slate-200 text-center rounded text-xs focus:outline-hidden font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Flowchart Drawing Canvas area */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col items-center shadow-3xs">
            
            <div className="max-w-2xl w-full space-y-4 relative flex flex-col items-center font-sans">
              
              {/* Row 1: Identification */}
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                
                <div className="prisma-node bg-slate-50 border border-slate-200 rounded p-4 text-center space-y-1 relative shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Identification</div>
                  <h4 className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1">
                    <Database className="w-3.5 h-3.5 text-blue-600" /> Databases Queried
                  </h4>
                  <div className="text-xl font-black text-blue-600 font-mono">{identifiedCount}</div>
                  <div className="text-[10px] text-slate-400 leading-normal">
                    {project.databases.filter(d => d.checked).map(d => `${d.name} (${d.searchResultCount})`).join(", ") || "No databases logged."}
                  </div>
                </div>

                <div className="prisma-node bg-slate-50 border border-slate-200 rounded p-4 text-center space-y-1 relative shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Deduplication</div>
                  <h4 className="text-xs font-bold text-slate-800">Duplicates Filtered</h4>
                  <div className="text-xl font-black text-slate-700 font-mono">{duplicatesRemoved}</div>
                  <div className="text-[10px] text-slate-400">Archived prior to screening step.</div>
                </div>

              </div>

              {/* Connecting line */}
              <div className="flex flex-col items-center py-1">
                <ArrowDown className="w-4 h-4 text-slate-400 animate-pulse" />
              </div>

              {/* Row 2: Abstract Screening */}
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                
                <div className="md:col-span-7 prisma-node bg-slate-50 border border-slate-200 rounded p-4 text-center space-y-1 shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Screening Stage</div>
                  <h4 className="text-xs font-bold text-slate-800">Title & Abstract Screened</h4>
                  <div className="text-xl font-black text-teal-600 font-mono">{screenedCount}</div>
                  <div className="text-[10px] text-slate-400">Total abstracts audited for PICO.</div>
                </div>

                <div className="md:col-span-1 flex items-center justify-center">
                  <ArrowRight className="w-4 h-4 text-slate-400 hidden md:block" />
                  <ArrowDown className="w-4 h-4 text-slate-400 block md:hidden" />
                </div>

                <div className="md:col-span-4 prisma-node bg-red-50/50 border border-red-100 rounded p-4 text-center space-y-1 shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-red-500 tracking-wider font-mono">Abstract Excluded</div>
                  <h4 className="text-xs font-bold text-slate-800">Records Excluded</h4>
                  <div className="text-xl font-black text-red-600 font-mono">{excludedAtScreenCount}</div>
                  
                  {Object.keys(screenExclusionReasons).length > 0 && (
                    <div className="text-[9px] text-red-700 text-left pt-2 border-t border-red-100 space-y-0.5">
                      {Object.entries(screenExclusionReasons).map(([r, c]) => (
                        <div key={r} className="flex justify-between font-bold">
                          <span className="truncate">{r}:</span>
                          <span className="font-bold">{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Connecting line */}
              <div className="flex flex-col items-center py-1">
                <ArrowDown className="w-4 h-4 text-slate-400 animate-pulse" />
              </div>

              {/* Row 3: Full Text Assessment */}
              <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                
                <div className="md:col-span-7 prisma-node bg-slate-50 border border-slate-200 rounded p-4 text-center space-y-1 shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Full-Text Stage</div>
                  <h4 className="text-xs font-bold text-slate-800">Reports Assessed for Eligibility</h4>
                  <div className="text-xl font-black text-teal-600 font-mono">{fullTextAssessedCount}</div>
                  <div className="text-[10px] text-slate-400">Retrieved full-text clinical studies.</div>
                </div>

                <div className="md:col-span-1 flex items-center justify-center">
                  <ArrowRight className="w-4 h-4 text-slate-400 hidden md:block" />
                  <ArrowDown className="w-4 h-4 text-slate-400 block md:hidden" />
                </div>

                <div className="md:col-span-4 prisma-node bg-red-50/50 border border-red-100 rounded p-4 text-center space-y-1 shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-red-500 tracking-wider font-mono">Full-Text Excluded</div>
                  <h4 className="text-xs font-bold text-slate-800">Reports Excluded</h4>
                  <div className="text-xl font-black text-red-600 font-mono">{fullTextExcludedCount}</div>
                  
                  {Object.keys(fullTextExclusionReasons).length > 0 && (
                    <div className="text-[9px] text-red-700 text-left pt-2 border-t border-red-100 space-y-0.5">
                      {Object.entries(fullTextExclusionReasons).map(([r, c]) => (
                        <div key={r} className="flex justify-between font-bold">
                          <span className="truncate">{r}:</span>
                          <span className="font-bold">{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Connecting line */}
              <div className="flex flex-col items-center py-1">
                <ArrowDown className="w-4 h-4 text-slate-400 animate-pulse" />
              </div>

              {/* Row 4: Included Synthesis */}
              <div className="w-full flex justify-center">
                <div className="max-w-md w-full prisma-node bg-emerald-50/20 border border-emerald-500 rounded p-4 text-center space-y-1 shadow-3xs">
                  <div className="text-[9px] uppercase font-bold text-emerald-600 tracking-wider font-mono">Synthesis Pool</div>
                  <h4 className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1">
                    <Check className="w-4 h-4 text-emerald-500" /> Eligible Studies Included
                  </h4>
                  <div className="text-2xl font-black text-emerald-600 font-mono">{includedCount}</div>
                  <p className="text-[10px] text-slate-500">
                    Meticulously extracted records mapped into qualitative summary synthesis.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Manuscript Drafts Tab Workspace */}
      {activeTab === "MANUSCRIPT" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Section Picker Side bar */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-2 shadow-3xs max-h-[50vh]">
            <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2 font-mono">Manuscript Chapters</h3>
            {(["introduction", "methods", "results", "discussion"] as const).map(sec => (
              <button
                key={sec}
                onClick={() => setActiveSection(sec)}
                className={`w-full text-left px-3 py-2 rounded text-xs font-bold capitalize transition-all flex items-center justify-between cursor-pointer ${
                  activeSection === sec
                    ? "bg-slate-800 text-white"
                    : "text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200"
                }`}
              >
                <span>{sec}</span>
                {manuscriptDrafts[sec].length > 50 && (
                  <Check className={`w-3.5 h-3.5 ${activeSection === sec ? "text-white" : "text-emerald-500"}`} />
                )}
              </button>
            ))}
          </div>

          {/* Draft editor Workspace (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-3xs space-y-4">
              
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider capitalize">
                    {activeSection} Section Editor
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Refine study review manuscript. Use clinical medical models to synthesize findings.
                  </p>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleGenerateSectionWithAI(activeSection)}
                    disabled={isDraftingAI}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isDraftingAI ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    {isDraftingAI ? "Synthesizing Draft..." : "Draft with Gemini"}
                  </button>

                  <button
                    onClick={() => handleCopy(manuscriptDrafts[activeSection], activeSection)}
                    className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 cursor-pointer"
                    title="Copy section markdown to clipboard"
                  >
                    {copiedSection === activeSection ? (
                      <span className="text-[10px] font-bold text-emerald-600 px-1 font-mono uppercase">Copied</span>
                    ) : (
                      <Clipboard className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Text Area */}
              <textarea
                value={manuscriptDrafts[activeSection]}
                onChange={(e) => handleTextChange(activeSection, e.target.value)}
                placeholder={`Use the 'Draft with Gemini' button above to generate a high-quality clinical systematic review draft, or start drafting your ${activeSection} here manually...`}
                rows={16}
                className="w-full p-3 font-mono text-xs bg-slate-50 rounded border border-slate-200 focus:outline-hidden"
              />

              <div className="flex items-center justify-between pt-1.5 text-[10px] text-slate-400">
                <span className="font-mono font-bold">
                  Chars: {manuscriptDrafts[activeSection].length} | Words: {manuscriptDrafts[activeSection].split(/\s+/).filter(Boolean).length}
                </span>
                <span>
                  Markdown formatting supported natively
                </span>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
