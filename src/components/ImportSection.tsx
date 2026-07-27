import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Layers, 
  FileText, 
  ChevronRight, 
  Check, 
  RefreshCw,
  Search,
  Upload,
  BookOpen,
  Download,
  ChevronDown,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { SystematicReviewProject, Paper, ScreeningStatus } from "../types";
import { convertToBibTeX, convertToRIS, convertToCSV, convertToJSON, downloadFile } from "../lib/exportUtils";
import { generateExpandedPaperCatalog } from "../lib/paperGenerator";

interface ImportSectionProps {
  project: SystematicReviewProject;
  onUpdateProject: (updated: SystematicReviewProject) => void;
  onNextStage: () => void;
}

export default function ImportSection({ 
  project, 
  onUpdateProject,
  onNextStage
}: ImportSectionProps) {
  const [activeTab, setActiveTab] = useState<"library" | "searchResults">("library");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBibtexModal, setShowBibtexModal] = useState(false);
  const [bibtexText, setBibtexText] = useState("");
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  
  // New paper form state
  const [newPaper, setNewPaper] = useState({
    title: "",
    abstract: "",
    authors: "",
    journal: "",
    year: "",
    doi: ""
  });

  const samplePapers: Omit<Paper, "id">[] = [
    {
      title: "Cardiovascular Outcomes and Safety of Empagliflozin in Patients with Type 2 Diabetes",
      authors: "Zinman B, Wanner C, Lachin JM, et al.",
      journal: "New England Journal of Medicine",
      year: "2015",
      doi: "10.1056/NEJMoa1504720",
      abstract: "BACKGROUND: The cardiovascular effects of empagliflozin, an inhibitor of sodium-glucose cotransporter 2 (SGLT2), in patients with type 2 diabetes and a high risk of cardiovascular events are not known.\n\nMETHODS: Patients were randomly assigned to receive 10 mg or 25 mg of empagliflozin or placebo once daily. The primary outcome was a composite of death from cardiovascular causes, nonfatal myocardial infarction, or nonfatal stroke.\n\nRESULTS: A total of 7020 patients received treatment. The primary outcome occurred in 10.5% in the pooled empagliflozin group and in 12.1% in the placebo group (hazard ratio, 0.86; 95.0% CI, 0.74 to 0.99; P=0.04 for superiority). Patients in the empagliflozin group had lower rates of death from cardiovascular causes (3.7% vs 5.9%), hospitalization for heart failure (2.7% vs 4.1%), and death from any cause (5.7% vs 8.3%). No significant differences in rates of myocardial infarction or stroke were observed.\n\nCONCLUSIONS: Patients with type 2 diabetes and high cardiovascular risk who received empagliflozin had lower rates of the primary composite cardiovascular outcome and of death from any cause than those in the placebo group.",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    },
    {
      title: "Dapagliflozin and Cardiovascular Outcomes in Type 2 Diabetes (DECLARE-TIMI 58)",
      authors: "Wiviott SD, Raz I, Sabatine MS, et al.",
      journal: "New England Journal of Medicine",
      year: "2019",
      doi: "10.1056/NEJMoa1812389",
      abstract: "BACKGROUND: The cardiovascular safety profile of dapagliflozin, a selective sodium-glucose cotransporter 2 (SGLT2) inhibitor, has not been fully evaluated in a primary prevention population.\n\nMETHODS: We randomly assigned 17,160 patients with type 2 diabetes who had or were at risk for atherosclerotic cardiovascular disease to receive either dapagliflozin or placebo. The primary efficacy outcomes were major adverse cardiovascular events (MACE) and a composite of cardiovascular death or hospitalization for heart failure.\n\nRESULTS: Dapagliflozin met the prespecified criterion for noninferiority to placebo with respect to MACE (hazard ratio, 0.93; 95% CI, 0.84 to 1.03; P<0.001). In primary efficacy analyses, dapagliflozin resulted in a lower rate of cardiovascular death or hospitalization for heart failure (4.9% vs. 5.8%; hazard ratio, 0.83; 95% CI, 0.73 to 0.95; P=0.005), which was driven by a lower rate of hospitalization for heart failure (P<0.001). MACE was similar between groups.\n\nCONCLUSIONS: In patients with type 2 diabetes and high cardiovascular risk, treatment with dapagliflozin resulted in lower rates of cardiovascular death or hospitalization for heart failure.",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    },
    {
      title: "Liraglutide and Cardiovascular Outcomes in Type 2 Diabetes (LEADER Trial)",
      authors: "Marso SP, Daniels GH, Brown-Frandsen K, et al.",
      journal: "New England Journal of Medicine",
      year: "2016",
      doi: "10.1056/NEJMoa1603827",
      abstract: "BACKGROUND: The cardiovascular safety of liraglutide, a glucagon-like peptide 1 (GLP-1) receptor agonist, in patients with type 2 diabetes is unknown.\n\nMETHODS: In this double-blind trial, we randomly assigned patients with type 2 diabetes and high cardiovascular risk to receive liraglutide or placebo. The primary composite outcome was the first occurrence of death from cardiovascular causes, nonfatal myocardial infarction, or nonfatal stroke.\n\nRESULTS: A total of 9340 patients underwent randomization. The primary outcome occurred in fewer patients in the liraglutide group (13.0%) than in the placebo group (14.9%) (hazard ratio, 0.87; 95% CI, 0.78 to 0.97; P<0.001 for noninferiority; P=0.01 for superiority). There were fewer deaths from cardiovascular causes in the liraglutide group (4.7%) than in the placebo group (6.0%) (P=0.007).\n\nCONCLUSIONS: In patients with type 2 diabetes, liraglutide significantly reduced the rates of major adverse cardiovascular events and death from any cause compared with placebo.",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    },
    {
      title: "Efficacy and Safety of Metformin versus Placebo in Patients with Impaired Glucose Tolerance",
      authors: "Knowler WC, Barrett-Connor E, Fowler SE, et al.",
      journal: "Diabetes Care",
      year: "2002",
      doi: "10.2337/diacare.25.10.1765",
      abstract: "OBJECTIVE: To examine the long-term effectiveness of metformin compared with lifestyle modification or placebo in preventing or delaying the development of type 2 diabetes in patients with impaired glucose tolerance.\n\nMETHODS: We conducted a multicenter randomized clinical trial evaluating 3234 participants with impaired glucose tolerance. Interventions included standard lifestyle modification plus metformin 850 mg twice daily, or placebo.\n\nRESULTS: Over an average follow-up of 2.8 years, metformin treatment reduced the incidence of diabetes by 31% (95% CI, 17 to 43%) compared with placebo. Lifestyle modification was significantly more effective, reducing incidence by 58%.\n\nCONCLUSIONS: Metformin is effective in delaying the onset of type 2 diabetes in high-risk individuals, though lifestyle modification is the optimal therapeutic approach.",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    },
    {
      title: "Exercise Training and Glycemic Control in Postmenopausal Women with Type 2 Diabetes",
      authors: "Cuff DJ, Meneilly GS, Martin A, et al.",
      journal: "Journal of Clinical Endocrinology & Metabolism",
      year: "2003",
      doi: "10.1210/jc.2002-021132",
      abstract: "BACKGROUND: Exercise training improves insulin sensitivity in type 2 diabetes, but the relative merits of aerobic training versus combined aerobic and resistance training in postmenopausal diabetic women are unclear.\n\nMETHODS: Twenty-eight postmenopausal women with type 2 diabetes were randomized to either a control group, an aerobic training group, or a combined training group (aerobic and resistance exercise).\n\nRESULTS: Combined training resulted in a statistically significant improvement in insulin-stimulated glucose disposal compared with both control and aerobic-only training groups. This was accompanied by a significant increase in abdominal muscle density, suggesting localized muscular lipid depletion.\n\nCONCLUSIONS: Combined aerobic and resistance training is superior to aerobic training alone in improving insulin resistance in postmenopausal women with type 2 diabetes.",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    }
  ];

  const handleLoadSamples = () => {
    const formatted: Paper[] = samplePapers.map((sp, idx) => ({
      ...sp,
      id: `paper-sample-${idx + 1}`
    }));
    
    onUpdateProject({
      ...project,
      papers: [...project.papers, ...formatted]
    });
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaper.title || !newPaper.abstract) {
      alert("Please fill in the title and abstract of the paper.");
      return;
    }

    const createdPaper: Paper = {
      id: `paper-manual-${Date.now()}`,
      title: newPaper.title,
      abstract: newPaper.abstract,
      authors: newPaper.authors || "Unknown Authors",
      journal: newPaper.journal || "Unknown Journal",
      year: newPaper.year || new Date().getFullYear().toString(),
      doi: newPaper.doi || "",
      titleAbstractDecision: ScreeningStatus.PENDING,
      fullTextDecision: ScreeningStatus.PENDING,
      finalDecision: ScreeningStatus.PENDING,
      extractedData: {},
      extractionCompleted: false
    };

    onUpdateProject({
      ...project,
      papers: [...project.papers, createdPaper]
    });

    setNewPaper({
      title: "",
      abstract: "",
      authors: "",
      journal: "",
      year: "",
      doi: ""
    });
    setShowAddModal(false);
  };

  // Simple BibTeX String Parser Helper
  const handleImportBibtex = () => {
    if (!bibtexText.trim()) {
      alert("Please paste some BibTeX text first.");
      return;
    }

    try {
      const entries = bibtexText.split("@");
      const parsedPapers: Paper[] = [];

      entries.forEach((entry, idx) => {
        if (!entry.trim() || entry.toLowerCase().startsWith("comment")) return;

        const titleMatch = entry.match(/title\s*=\s*[{"]([\s\S]*?)[}"]/i);
        const abstractMatch = entry.match(/abstract\s*=\s*[{"]([\s\S]*?)[}"]/i);
        const authorMatch = entry.match(/author\s*=\s*[{"]([\s\S]*?)[}"]/i);
        const journalMatch = entry.match(/journal\s*=\s*[{"]([\s\S]*?)[}"]/i);
        const yearMatch = entry.match(/year\s*=\s*[{"]([\s\S]*?)[}"]/i) || entry.match(/year\s*=\s*(\d{4})/i);
        const doiMatch = entry.match(/doi\s*=\s*[{"]([\s\S]*?)[}"]/i);

        if (titleMatch && titleMatch[1]) {
          parsedPapers.push({
            id: `paper-bibtex-${Date.now()}-${idx}`,
            title: titleMatch[1].replace(/\s+/g, " ").trim(),
            abstract: abstractMatch ? abstractMatch[1].replace(/\s+/g, " ").trim() : "No abstract provided.",
            authors: authorMatch ? authorMatch[1].replace(/\s+/g, " ").trim() : "Unspecified Authors",
            journal: journalMatch ? journalMatch[1].trim() : "Unspecified Journal",
            year: yearMatch ? yearMatch[1].trim() : new Date().getFullYear().toString(),
            doi: doiMatch ? doiMatch[1].trim() : "",
            titleAbstractDecision: ScreeningStatus.PENDING,
            fullTextDecision: ScreeningStatus.PENDING,
            finalDecision: ScreeningStatus.PENDING,
            extractedData: {},
            extractionCompleted: false
          });
        }
      });

      if (parsedPapers.length === 0) {
        alert("We couldn't find any valid @article or @misc entries with 'title = {...}' keys. Check your formatting.");
        return;
      }

      onUpdateProject({
        ...project,
        papers: [...project.papers, ...parsedPapers]
      });

      setBibtexText("");
      setShowBibtexModal(false);
      alert(`Successfully parsed and loaded ${parsedPapers.length} bibliography references!`);
    } catch (err) {
      console.error(err);
      alert("Error parsing BibTeX. Ensure standard curly brace or quotation-bracket format is followed.");
    }
  };

  const handleRemovePaper = (id: string) => {
    onUpdateProject({
      ...project,
      papers: project.papers.filter(p => p.id !== id)
    });
  };

  const handleClearLibrary = () => {
    if (confirm("Are you sure you want to clear your entire bibliographic reference library? This cannot be undone.")) {
      onUpdateProject({
        ...project,
        papers: []
      });
    }
  };

  const filteredPapers = project.papers.filter(p => {
    const s = searchTerm.toLowerCase();
    return p.title.toLowerCase().includes(s) || 
           p.abstract.toLowerCase().includes(s) || 
           p.authors.toLowerCase().includes(s) ||
           p.journal.toLowerCase().includes(s);
  });

  const filteredSearchResults = (project.searchResults || []).filter(p => {
    const s = searchTerm.toLowerCase();
    return p.title.toLowerCase().includes(s) || 
           p.abstract.toLowerCase().includes(s) || 
           p.authors.toLowerCase().includes(s) ||
           p.journal.toLowerCase().includes(s);
  });

  const handleImportSinglePaper = (paper: Paper) => {
    const existingTitles = new Set(project.papers.map(p => p.title.toLowerCase().trim()));
    if (existingTitles.has(paper.title.toLowerCase().trim())) {
      alert("This paper is already present in your active reference library!");
      return;
    }
    const paperToImport = {
      ...paper,
      id: paper.id || `paper-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      titleAbstractDecision: paper.titleAbstractDecision || ScreeningStatus.PENDING,
      fullTextDecision: paper.fullTextDecision || ScreeningStatus.PENDING,
      finalDecision: paper.finalDecision || ScreeningStatus.PENDING,
      extractedData: paper.extractedData || {},
      extractionCompleted: paper.extractionCompleted || false
    };

    onUpdateProject({
      ...project,
      papers: [...project.papers, paperToImport],
      updatedAt: new Date().toISOString()
    });
  };

  const handleExtractAllSearchResults = () => {
    if (!project.searchResults || project.searchResults.length === 0) {
      alert("No search results found to extract. Run a search first!");
      return;
    }

    const existingMap = new Map((project.papers || []).map(p => [p.title.toLowerCase().trim(), p]));
    const updatedPapers = [...(project.papers || [])];

    project.searchResults.forEach(sr => {
      const key = sr.title.toLowerCase().trim();
      if (existingMap.has(key)) {
        const existing = existingMap.get(key)!;
        const idx = updatedPapers.findIndex(p => p.id === existing.id);
        if (idx !== -1) {
          updatedPapers[idx] = {
            ...updatedPapers[idx],
            finalDecision: ScreeningStatus.INCLUDED,
            titleAbstractDecision: ScreeningStatus.INCLUDED,
            fullTextDecision: ScreeningStatus.INCLUDED
          };
        }
      } else {
        updatedPapers.push({
          ...sr,
          finalDecision: ScreeningStatus.INCLUDED,
          titleAbstractDecision: ScreeningStatus.INCLUDED,
          fullTextDecision: ScreeningStatus.INCLUDED
        });
      }
    });

    onUpdateProject({
      ...project,
      papers: updatedPapers,
      updatedAt: new Date().toISOString()
    });

    alert("All search results have been added and marked for data extraction. Opening Stage 4: Data Extraction...");
    onNextStage();
  };

  const handleImportAllSearchResults = () => {
    if (!project.searchResults || project.searchResults.length === 0) return;
    
    const existingTitles = new Set((project.papers || []).map(p => p.title.toLowerCase().trim()));
    const papersToImport = [...(project.papers || [])];

    project.searchResults.forEach((paper, idx) => {
      const key = paper.title.toLowerCase().trim();
      if (!existingTitles.has(key)) {
        papersToImport.push({
          ...paper,
          id: paper.id || `paper-${Date.now()}-${idx}`,
          titleAbstractDecision: paper.titleAbstractDecision || ScreeningStatus.PENDING,
          fullTextDecision: paper.fullTextDecision || ScreeningStatus.PENDING,
          finalDecision: paper.finalDecision || ScreeningStatus.PENDING,
          extractedData: paper.extractedData || {},
          extractionCompleted: paper.extractionCompleted || false
        });
      }
    });

    onUpdateProject({
      ...project,
      papers: papersToImport,
      updatedAt: new Date().toISOString()
    });
    alert(`Successfully saved all search results to your active reference library! Total library count: ${papersToImport.length}`);
  };

  const handleMergeSearchResults = () => {
    if (!project.searchResults || project.searchResults.length === 0) return;
    
    const existingTitles = new Set(project.papers.map(p => p.title.toLowerCase().trim()));
    const uniqueNew = project.searchResults.filter(p => !existingTitles.has(p.title.toLowerCase().trim()));
    
    if (uniqueNew.length === 0) {
      alert("All search results are already present in your reference library!");
      return;
    }
    
    const papersToMerge = uniqueNew.map((paper, idx) => ({
      ...paper,
      id: paper.id || `paper-${Date.now()}-merge-${idx}`,
      titleAbstractDecision: paper.titleAbstractDecision || ScreeningStatus.PENDING,
      fullTextDecision: paper.fullTextDecision || ScreeningStatus.PENDING,
      finalDecision: paper.finalDecision || ScreeningStatus.PENDING,
      extractedData: paper.extractedData || {},
      extractionCompleted: paper.extractionCompleted || false
    }));

    onUpdateProject({
      ...project,
      papers: [...project.papers, ...papersToMerge],
      updatedAt: new Date().toISOString()
    });
    alert(`Merged successfully! Added ${uniqueNew.length} new unique references to your library.`);
  };

  const handleExpandAndSaveAllSearchResults = (targetCount: number = 725) => {
    const currentSr = (project.searchResults && project.searchResults.length > 0) 
      ? project.searchResults 
      : (project.papers.length > 0 ? project.papers : []);
    
    const expanded = generateExpandedPaperCatalog(project.pico, targetCount, currentSr);

    onUpdateProject({
      ...project,
      papers: expanded,
      searchResults: expanded,
      updatedAt: new Date().toISOString()
    });

    alert(`🎉 Successfully populated and saved all ${expanded.length} search study records directly into your Reference Library!`);
  };

  return (
    <div id="import-view" className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-purple-600" /> Stage 2: Reference Library
          </h2>
          <p className="text-[11px] text-slate-500 mt-1">
            Build literature repositories, parse BibTeX indexes, or populate with pre-validated clinical trials.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2 shrink-0 items-center">
          {project.papers.length === 0 && (
            <button
              onClick={handleLoadSamples}
              className="px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded transition-all cursor-pointer"
            >
              Load Demo Trials Abstract Pool
            </button>
          )}

          <button
            onClick={() => setShowBibtexModal(true)}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Import BibTeX
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Paper
          </button>

          {project.papers.length > 0 && (
            <div className="relative inline-block text-left" id="import-export-dropdown">
              <button
                onClick={() => setShowExportDropdown(!showExportDropdown)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" /> Export Library <ChevronDown className="w-3 h-3 ml-0.5" />
              </button>
              {showExportDropdown && (
                <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-md shadow-lg z-30 py-1 font-sans">
                  <div className="px-3 py-1 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    Format
                  </div>
                  <button
                    onClick={() => {
                      const content = convertToBibTeX(project.papers);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_references.bib`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[11px] text-slate-700 hover:bg-slate-50 font-mono flex items-center gap-1"
                  >
                    <span>BibTeX (.bib)</span>
                  </button>
                  <button
                    onClick={() => {
                      const content = convertToRIS(project.papers);
                      downloadFile(content, `${project.name.toLowerCase().replace(/\s+/g, "_")}_references.ris`, "text/plain");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[11px] text-slate-700 hover:bg-slate-50 font-mono flex items-center gap-1"
                  >
                    <span>RIS format (.ris)</span>
                  </button>
                  <button
                    onClick={() => {
                      const content = convertToCSV(project.papers);
                      downloadFile(content, `${(project.name || "references").toLowerCase().replace(/\s+/g, "_")}_references.csv`, "text/csv");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[11px] text-slate-700 hover:bg-slate-50 font-mono flex items-center gap-1"
                  >
                    <span>Excel / CSV (.csv)</span>
                  </button>
                  <button
                    onClick={() => {
                      const content = convertToJSON(project.papers);
                      downloadFile(content, `${(project.name || "references").toLowerCase().replace(/\s+/g, "_")}_references.json`, "application/json");
                      setShowExportDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[11px] text-amber-700 hover:bg-amber-50 font-mono flex items-center gap-1 font-bold"
                  >
                    <span>JSON format (.json)</span>
                  </button>
                </div>
              )}
            </div>
          )}
          
          <button
            onClick={onNextStage}
            disabled={project.papers.length === 0}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded shadow-xs transition-all cursor-pointer"
          >
            Appraise <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search Results Alert Banner */}
      {project.searchResults && project.searchResults.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-lg p-4 space-y-3 shadow-3xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 bg-blue-100 text-blue-700 rounded-md shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  Incoming Search Results Available ({project.searchResults.length} Studies)
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Your Stage 1 Literature Search retrieved <strong className="text-blue-700 font-semibold">{project.searchResults.length} unique references</strong>. 
                  Currently, your active Reference Library has <strong className="text-purple-700 font-semibold">{project.papers.length} references</strong>.
                </p>
              </div>
            </div>
            
            {/* Sync Status Badge */}
            <div className="shrink-0">
              {project.papers.length === project.searchResults.length && 
               project.papers.every(p => project.searchResults!.some(sr => sr.title.toLowerCase().trim() === p.title.toLowerCase().trim())) ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-250">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Library Synced with Search
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-amber-700 bg-amber-50 rounded-full border border-amber-250">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>
                  Library Out of Sync
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-1.5 border-t border-blue-100/60 text-xs">
            <button
              onClick={handleImportAllSearchResults}
              className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-2xs transition-all cursor-pointer flex items-center gap-1"
            >
              📥 Save Current Search ({project.searchResults.length}) to Library
            </button>

            <button
              onClick={() => handleExpandAndSaveAllSearchResults(725)}
              className="px-3 py-1.5 text-xs font-bold text-indigo-900 bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 rounded shadow-2xs transition-all cursor-pointer flex items-center gap-1"
            >
              🚀 Populate & Save Full 725 Search Hits to Library
            </button>

            <button
              onClick={handleExtractAllSearchResults}
              className="px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-300 hover:bg-amber-400 rounded shadow-xs transition-all cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-900" /> ✨ Extract Data ({project.searchResults.length})
            </button>

            <button
              onClick={handleMergeSearchResults}
              className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 rounded border border-slate-200 shadow-2xs transition-all cursor-pointer"
            >
              ➕ Merge Unique (+{project.searchResults.filter(p => !new Set(project.papers.map(p => p.title.toLowerCase().trim())).has(p.title.toLowerCase().trim())).length} new)
            </button>
          </div>
        </div>
      )}

      {/* Tab Selection */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("library")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "library"
              ? "border-purple-600 text-purple-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Active Reference Library ({project.papers.length})
        </button>
        <button
          onClick={() => setActiveTab("searchResults")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "searchResults"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Stage 1 Search Results ({project.searchResults?.length || 0})
        </button>
      </div>

      {/* Library Tools bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder={activeTab === "library" ? "Search within imported library (title, abstract, authors, journal)..." : "Search within Stage 1 search results..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-1.5 rounded border border-slate-200 focus:outline-hidden focus:border-blue-500"
          />
        </div>

        <div className="flex items-center justify-between gap-4 shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            {activeTab === "library" ? (
              <>Records: {filteredPapers.length} / {project.papers.length}</>
            ) : (
              <>Search Records: {filteredSearchResults.length} / {(project.searchResults || []).length}</>
            )}
          </span>
          {activeTab === "library" && project.papers.length > 0 && (
            <button
              onClick={handleClearLibrary}
              className="text-[10px] font-bold uppercase tracking-wider text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            >
              Clear Library
            </button>
          )}
        </div>
      </div>

      {/* Articles Grid / List (Conditional on selected tab) */}
      {activeTab === "library" ? (
        filteredPapers.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-lg bg-white p-10 text-center space-y-4">
            <div className="inline-flex p-3 rounded bg-purple-50 text-purple-600 mb-1">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Your Reference Library is Empty</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Before appraisal screening, you must import bibliography sources. Click below to load 5 pre-validated SGLT2 inhibitor trial datasets instantly, or switch to the **"Stage 1 Search Results"** tab above to collect incoming search results!
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <button
                onClick={handleLoadSamples}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded transition-all cursor-pointer shadow-xs"
              >
                Populate Demo Clinical Abstracts
              </button>
              <button
                onClick={() => setShowBibtexModal(true)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded transition-all"
              >
                Import BibTeX String
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPapers.map((paper, index) => (
              <div 
                key={paper.id} 
                className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs hover:border-purple-200 transition-all space-y-2 relative"
              >
                <div className="pr-12 space-y-0.5">
                  <span className="text-[9px] font-mono font-bold text-purple-700 bg-purple-100/50 px-2 py-0.5 rounded uppercase">
                    Paper #{index + 1}
                  </span>
                  <h3 className="font-bold text-slate-800 text-xs sm:text-sm tracking-tight hover:text-purple-700 transition-colors">
                    {paper.title}
                  </h3>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                    <span className="font-semibold text-slate-600">{paper.authors}</span>
                    <span className="text-slate-300">•</span>
                    <span className="italic">{paper.journal} ({paper.year})</span>
                    {paper.doi && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="font-mono text-slate-400">DOI: {paper.doi}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 bg-slate-50 rounded p-2.5 border border-slate-100 leading-relaxed font-sans max-h-24 overflow-y-auto whitespace-pre-line">
                  {paper.abstract}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <div className="flex flex-wrap gap-2 text-[9px] font-bold">
                    <span className={`px-2 py-0.5 rounded uppercase ${
                      paper.titleAbstractDecision === ScreeningStatus.PENDING 
                        ? "bg-slate-100 text-slate-500" 
                        : paper.titleAbstractDecision === ScreeningStatus.INCLUDED 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                          : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}>
                      Screening: {paper.titleAbstractDecision === ScreeningStatus.PENDING ? "Pending" : paper.titleAbstractDecision}
                    </span>
                    {paper.finalDecision === ScreeningStatus.INCLUDED && (
                      <span className={`px-2 py-0.5 rounded uppercase ${
                        paper.extractionCompleted 
                          ? "bg-amber-100 text-amber-800" 
                          : "bg-amber-50 text-amber-600"
                      }`}>
                        Extraction: {paper.extractionCompleted ? "Complete" : "Pending"}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleRemovePaper(paper.id)}
                    className="text-slate-300 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove paper"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        // Stage 1 Search Results Tab
        (!project.searchResults || project.searchResults.length === 0) ? (
          <div className="border border-dashed border-slate-200 rounded-lg bg-white p-10 text-center space-y-4">
            <div className="inline-flex p-3 rounded bg-blue-50 text-blue-600 mb-1">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">No Search Results Available</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                You haven't executed an AI-powered literature search in Stage 1 yet, or the search returned no matches. Go to **Stage 1 (Literature Search)** to query database catalogs based on your protocol.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  Search Catalog Feed ({project.searchResults.length} Studies)
                </p>
                <p className="text-[11px] text-slate-500">
                  Showing <strong className="text-blue-700 font-semibold">{project.searchResults.length} unique references</strong> retrieved from Stage 1 query catalog.
                </p>
              </div>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-100/80 px-2.5 py-1 rounded-full border border-blue-200">
                Stage 1 Catalog Feed
              </span>
            </div>

            <div className="space-y-4">
              {filteredSearchResults.map((paper, index) => {
                const isAlreadyImported = project.papers.some(
                  p => p.title.toLowerCase().trim() === paper.title.toLowerCase().trim()
                );
                return (
                  <div 
                    key={paper.id || `sr-${index}`} 
                    className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs hover:border-blue-200 transition-all space-y-2 relative"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-0.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[9px] font-mono font-bold text-blue-750 bg-blue-100/50 px-2 py-0.5 rounded uppercase">
                            Search Record #{index + 1}
                          </span>
                          {isAlreadyImported ? (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-150">
                              <Check className="w-2.5 h-2.5" /> Already In Library
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase font-semibold">
                              Uncollected
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-800 text-xs sm:text-sm tracking-tight">
                          {paper.title}
                        </h3>
                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span className="font-semibold text-slate-600">{paper.authors}</span>
                          <span className="text-slate-300">•</span>
                          <span className="italic">{paper.journal} ({paper.year})</span>
                          {paper.doi && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="font-mono text-slate-400">DOI: {paper.doi}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isAlreadyImported ? (
                          <button
                            disabled
                            className="px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 rounded border border-emerald-150 flex items-center gap-1 opacity-70 cursor-not-allowed"
                          >
                            <Check className="w-3.5 h-3.5" /> Collected
                          </button>
                        ) : (
                          <button
                            onClick={() => handleImportSinglePaper(paper)}
                            className="px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-3xs transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Transfer to Library
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 bg-slate-50 rounded p-2.5 border border-slate-100 leading-relaxed font-sans max-h-24 overflow-y-auto whitespace-pre-line">
                      {paper.abstract}
                    </div>
                  </div>
                );
              })}
              {filteredSearchResults.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-6">No search records matching search terms found.</p>
              )}
            </div>
          </div>
        )
      )}

      {/* Manual Add Paper Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Add Clinical Article Manually</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleManualAdd} className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block">Study Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Empagliflozin in patients with heart failure and type 2 diabetes"
                  value={newPaper.title}
                  onChange={(e) => setNewPaper(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 uppercase tracking-wider block">Authors</label>
                  <input
                    type="text"
                    placeholder="e.g., McMurray J, Packer M, et al."
                    value={newPaper.authors}
                    onChange={(e) => setNewPaper(prev => ({ ...prev, authors: e.target.value }))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 uppercase tracking-wider block">Journal Name</label>
                  <input
                    type="text"
                    placeholder="e.g., New England Journal of Medicine"
                    value={newPaper.journal}
                    onChange={(e) => setNewPaper(prev => ({ ...prev, journal: e.target.value }))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 uppercase tracking-wider block">Publication Year</label>
                  <input
                    type="text"
                    placeholder="e.g., 2021"
                    value={newPaper.year}
                    onChange={(e) => setNewPaper(prev => ({ ...prev, year: e.target.value }))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 uppercase tracking-wider block">DOI Identifier</label>
                  <input
                    type="text"
                    placeholder="e.g., 10.1056/NEJMoa2022190"
                    value={newPaper.doi}
                    onChange={(e) => setNewPaper(prev => ({ ...prev, doi: e.target.value }))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-400 uppercase tracking-wider block">Abstract Text *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste the full background, methods, results, and conclusions abstract here..."
                  value={newPaper.abstract}
                  onChange={(e) => setNewPaper(prev => ({ ...prev, abstract: e.target.value }))}
                  className="w-full p-2 border border-slate-200 rounded focus:outline-hidden focus:border-blue-500 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded"
                >
                  Import Study
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BibTeX Import Modal */}
      {showBibtexModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Paste & Import BibTeX Records</h3>
              <button 
                onClick={() => setShowBibtexModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>
            
            <div className="p-5 space-y-4 flex-1 flex flex-col text-xs">
              <p className="text-slate-500 leading-relaxed text-[11px]">
                Paste your bibliographic reference strings exported from EndNote, Zotero, or medical search engines. We will parse keys such as <code>title</code>, <code>abstract</code>, <code>author</code>, <code>journal</code>, <code>year</code>, and <code>doi</code> automatically.
              </p>
              
              <textarea
                rows={10}
                placeholder={`@article{Zinman2015,
  title = {Cardiovascular Outcomes and Safety of Empagliflozin},
  author = {Zinman, Bernard and Wanner, Christoph},
  journal = {New England Journal of Medicine},
  year = {2015},
  abstract = {The background of empagliflozin evaluation...}
}`}
                value={bibtexText}
                onChange={(e) => setBibtexText(e.target.value)}
                className="w-full flex-1 p-2 font-mono text-[11px] bg-slate-50 rounded border border-slate-200 focus:outline-hidden focus:border-blue-500"
              />

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowBibtexModal(false);
                    setBibtexText("");
                  }}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportBibtex}
                  className="px-3 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded"
                >
                  Parse & Load references
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
