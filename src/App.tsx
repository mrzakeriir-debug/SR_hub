import React, { useState } from 'react';
import {
  Layers,
  Database,
  Filter,
  Table,
  FileText,
  BookOpen,
  TrendingUp,
  ArrowRight,
  Info,
  Download,
  Upload,
  AlertCircle,
  Activity,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
  Plus,
} from 'lucide-react';
import { SystematicReviewProject, ReviewStage } from './types';
import { useProjectContext } from './contexts/ProjectContext';
import { useUIContext } from './contexts/UIContext';
import { useProject } from './hooks';

import OverviewDashboard from './components/OverviewDashboard';
import ProtocolSection from './components/ProtocolSection';
import ImportSection from './components/ImportSection';
import ScreeningSection from './components/ScreeningSection';
import ExtractionSection from './components/ExtractionSection';
import ReportingSection from './components/ReportingSection';

const defaultProject: SystematicReviewProject = {
  id: 'project-blank-review',
  name: '',
  description: '',
  pico: {
    population: '',
    intervention: '',
    comparison: '',
    outcome: '',
  },
  databases: [
    { name: 'PubMed / MEDLINE', checked: true, searchResultCount: 0 },
    { name: 'Embase', checked: true, searchResultCount: 0 },
    { name: 'Cochrane Library (CENTRAL)', checked: true, searchResultCount: 0 },
    { name: 'CINAHL', checked: false, searchResultCount: 0 },
    { name: 'Scopus', checked: false, searchResultCount: 0 },
    { name: 'Web of Science', checked: false, searchResultCount: 0 },
  ],
  searchQuery: '',
  papers: [],
  searchResults: [],
  extractionFields: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  reportSections: {
    title: '',
    introduction: '',
    methods: '',
    results: '',
    discussion: '',
  },
};

/**
 * Main App component - refactored to use contexts and hooks
 * Manages workflow state and project navigation
 */
export default function App() {
  const [activeStage, setActiveStage] = useState<ReviewStage | 'DASHBOARD'>('DASHBOARD');
  const [isApiConfigured, setIsApiConfigured] = useState(false);
  const [showIntegrationModal, setShowIntegrationModal] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectType, setNewProjectType] = useState<'blank' | 'demo'>('blank');

  // Use contexts for state management
  const projectContext = useProjectContext();
  const uiContext = useUIContext();
  const { project, updateProject, isLoading: projectLoading } = useProject();

  // Initialize project on mount
  React.useEffect(() => {
    const initializeProject = async () => {
      try {
        const healthRes = await fetch('/api/health');
        const healthData = await healthRes.json();
        setIsApiConfigured(healthData.apiConfigured);

        const projectsRes = await fetch('/api/projects');
        const projects = await projectsRes.json();

        if (projects && projects.length > 0) {
          projectContext.setProject(projects[0]);
        } else {
          const newProj = { ...defaultProject, id: `project-${Date.now()}` };
          await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProj),
          });
          projectContext.setProject(newProj);
        }
      } catch (err) {
        console.warn('Express server unavailable. Using localStorage fallback.', err);
        const cached = localStorage.getItem('sr_project_backup');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            projectContext.setProject(parsed);
          } catch {
            projectContext.setProject(defaultProject);
          }
        } else {
          projectContext.setProject(defaultProject);
        }
      }
    };

    initializeProject();
  }, [projectContext]);

  /**
   * Handle project updates with fallback to localStorage
   */
  const handleUpdateProject = async (updatedProject: SystematicReviewProject) => {
    projectContext.setProject(updatedProject);
    localStorage.setItem('sr_project_backup', JSON.stringify(updatedProject));

    try {
      await updateProject(updatedProject);
    } catch (err) {
      console.warn('Could not save to server. Data saved locally.', err);
      uiContext.addToast({
        type: 'warning',
        message: 'Changes saved locally. Server sync pending.',
      });
    }
  };

  const handleResetProject = () => {
    setNewProjectName('');
    setNewProjectDesc('');
    setNewProjectType('blank');
    setShowNewProjectModal(true);
  };

  /**
   * Create new project from form submission
   */
  const handleCreateNewProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let newProject: SystematicReviewProject;

    if (newProjectType === 'demo') {
      newProject = {
        ...defaultProject,
        id: `project-demo-${Date.now()}`,
        name: newProjectName.trim() || 'Demo Project',
        description: newProjectDesc.trim() || 'Demo systematic review',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } else {
      const name = newProjectName.trim() || 'Untitled Systematic Review';
      newProject = {
        id: `project-blank-${Date.now()}`,
        name,
        description: newProjectDesc.trim() || 'A custom systematic review protocol.',
        pico: {
          population: '',
          intervention: '',
          comparison: '',
          outcome: '',
        },
        databases: [
          { name: 'PubMed / MEDLINE', checked: true, searchResultCount: 0 },
          { name: 'Embase', checked: true, searchResultCount: 0 },
          { name: 'Cochrane Library (CENTRAL)', checked: true, searchResultCount: 0 },
          { name: 'CINAHL', checked: false, searchResultCount: 0 },
          { name: 'Scopus', checked: false, searchResultCount: 0 },
          { name: 'Web of Science', checked: false, searchResultCount: 0 },
        ],
        searchQuery: '',
        papers: [],
        searchResults: [],
        extractionFields: [
          { id: 'ext-1', name: 'Study Design', description: 'Methodology of the study', type: 'text' },
          { id: 'ext-2', name: 'Sample Size', description: 'Total number of participants', type: 'number' },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reportSections: {
          title: `${name}: A Systematic Review`,
          introduction: '',
          methods: '',
          results: '',
          discussion: '',
        },
      };
    }

    try {
      await handleUpdateProject(newProject);
      setShowNewProjectModal(false);
      setActiveStage('DASHBOARD');
      uiContext.addToast({
        type: 'success',
        message: 'Project created successfully!',
      });
    } catch (err) {
      uiContext.addToast({
        type: 'error',
        message: 'Failed to create project. Please try again.',
      });
    }
  };

  /**
   * Export project as JSON file
   */
  const handleExportJSON = () => {
    if (!project) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `${project.name.toLowerCase().replace(/\s+/g, '_')}_systematic_review.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  /**
   * Import project from JSON file
   */
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && parsed.name && parsed.pico) {
            handleUpdateProject({
              ...parsed,
              id: parsed.id || `project-imported-${Date.now()}`,
              updatedAt: new Date().toISOString(),
            });
            uiContext.addToast({
              type: 'success',
              message: 'Project imported successfully!',
            });
          } else {
            uiContext.addToast({
              type: 'error',
              message: 'Invalid backup file format.',
            });
          }
        } catch {
          uiContext.addToast({
            type: 'error',
            message: 'Error parsing JSON file.',
          });
        }
      };
    }
  };

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-slate-900 flex flex-col shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 text-slate-300">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-white font-bold text-lg tracking-tight flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
            CODEX UNIFIED
          </h1>
          <p className="text-slate-500 text-[10px] mt-1 uppercase font-semibold tracking-widest">Research Suite</p>
        </div>

        <nav className="flex-1 py-4 text-xs space-y-1 overflow-y-auto">
          <button
            onClick={() => setActiveStage('DASHBOARD')}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === 'DASHBOARD'
                ? 'text-white bg-blue-600/10 border-l-4 border-blue-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>Workflow Dashboard</span>
          </button>

          <div className="px-6 py-3 text-slate-600 text-[9px] font-bold uppercase tracking-wider">Review Stages</div>

          <button
            onClick={() => setActiveStage(ReviewStage.PROTOCOL)}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === ReviewStage.PROTOCOL
                ? 'text-white bg-indigo-600/10 border-l-4 border-indigo-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></div>
            <span>1. Protocol & PICO</span>
          </button>

          <button
            onClick={() => setActiveStage(ReviewStage.IMPORT)}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === ReviewStage.IMPORT
                ? 'text-white bg-purple-600/10 border-l-4 border-purple-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0"></div>
            <span>2. Reference Library</span>
          </button>

          <button
            onClick={() => setActiveStage(ReviewStage.SCREENING)}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === ReviewStage.SCREENING
                ? 'text-white bg-teal-600/10 border-l-4 border-teal-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0"></div>
            <span>3. Dual Screening</span>
          </button>

          <button
            onClick={() => setActiveStage(ReviewStage.EXTRACTION)}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === ReviewStage.EXTRACTION
                ? 'text-white bg-amber-600/10 border-l-4 border-amber-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></div>
            <span>4. Trial Extraction</span>
          </button>

          <button
            onClick={() => setActiveStage(ReviewStage.REPORTING)}
            className={`w-full text-left py-2.5 px-6 flex items-center gap-3 transition-colors ${
              activeStage === ReviewStage.REPORTING
                ? 'text-white bg-rose-600/10 border-l-4 border-rose-600 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></div>
            <span>5. Synthesis & PRISMA</span>
          </button>
        </nav>

        <div className="p-4 bg-slate-950 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-xs font-bold text-white uppercase shadow-sm">MZ</div>
            <div className="text-[11px] leading-tight">
              <p className="text-white font-medium">Dr. M. Zakeri</p>
              <p className="text-slate-500 font-mono text-[9px]">Harvard Scholar</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content View */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-8 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="hidden md:block text-[9px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
              ACTIVE PROJECT
            </div>
            <h2 className="font-bold text-slate-800 text-xs sm:text-sm truncate" title={project.name}>
              {project.name || 'Untitled Project'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetProject}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              title="Create a new systematic review"
            >
              <Plus className="w-3.5 h-3.5" />
              New Project
            </button>
            <button
              onClick={handleExportJSON}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              title="Export project as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <label className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded shadow-sm transition-all cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              Import JSON
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
            <button
              onClick={() => setShowIntegrationModal(true)}
              className="hidden sm:block px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded transition-all cursor-pointer"
            >
              Settings
            </button>
          </div>
        </header>

        {/* Warning Banner */}
        {!isApiConfigured && (
          <div className="bg-amber-500 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Gemini API key not configured. Running in offline mode.</span>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          {activeStage === 'DASHBOARD' && <OverviewDashboard project={project} onNavigate={setActiveStage} onResetProject={handleResetProject} isApiConfigured={isApiConfigured} />}
          {activeStage === ReviewStage.PROTOCOL && <ProtocolSection project={project} onUpdateProject={handleUpdateProject} onNextStage={() => setActiveStage(ReviewStage.IMPORT)} onNavigate={setActiveStage} />}
          {activeStage === ReviewStage.IMPORT && <ImportSection project={project} onUpdateProject={handleUpdateProject} onNextStage={() => setActiveStage(ReviewStage.SCREENING)} />}
          {activeStage === ReviewStage.SCREENING && <ScreeningSection project={project} onUpdateProject={handleUpdateProject} onNextStage={() => setActiveStage(ReviewStage.EXTRACTION)} isApiConfigured={isApiConfigured} />}
          {activeStage === ReviewStage.EXTRACTION && <ExtractionSection project={project} onUpdateProject={handleUpdateProject} onNextStage={() => setActiveStage(ReviewStage.REPORTING)} isApiConfigured={isApiConfigured} />}
          {activeStage === ReviewStage.REPORTING && <ReportingSection project={project} onUpdateProject={handleUpdateProject} isApiConfigured={isApiConfigured} />}
        </div>

        {/* Footer */}
        <footer className="mx-6 mb-6 bg-slate-800 text-slate-400 rounded-lg p-3 text-[10px] flex flex-col sm:flex-row justify-between items-center gap-2 shrink-0">
          <div className="flex flex-wrap gap-4 items-center">
            <span className="flex items-center gap-1 font-mono uppercase text-emerald-400">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
              System Synchronized
            </span>
            <span>Database: PubMed/Embase/Scopus</span>
            <span>Last Auto-Backup: Just now</span>
          </div>
        </footer>
      </main>

      {/* Integration Modal */}
      {showIntegrationModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="font-bold text-slate-800 text-sm">Unified Workflow Integration Guide</h3>
              <button onClick={() => setShowIntegrationModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">
                &times;
              </button>
            </div>
            <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
              <p>We have merged your three separate tools into a single systematic review engine.</p>
              <p>For more information, see the documentation and API endpoints at /api/health.</p>
            </div>
            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowIntegrationModal(false)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold transition-all cursor-pointer"
              >
                Close and Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" /> Initialize New Systematic Review
              </h3>
              <button onClick={() => setShowNewProjectModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer">
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateNewProjectSubmit} className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., GLP-1 Receptor Agonists and Renal Safety"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description</label>
                <textarea
                  rows={3}
                  placeholder="e.g., Evaluating protective renal outcomes..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Template</label>
                <div className="grid grid-cols-1 gap-3">
                  <label
                    className={`p-3 rounded border flex items-start gap-3 cursor-pointer transition-all ${
                      newProjectType === 'blank' ? 'border-indigo-600 bg-indigo-50/10' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input type="radio" name="project-type" checked={newProjectType === 'blank'} onChange={() => setNewProjectType('blank')} className="mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block">Blank Project</span>
                      <span className="text-[10px] text-slate-500">Start with a clean slate</span>
                    </div>
                  </label>
                  <label
                    className={`p-3 rounded border flex items-start gap-3 cursor-pointer transition-all ${
                      newProjectType === 'demo' ? 'border-indigo-600 bg-indigo-50/10' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input type="radio" name="project-type" checked={newProjectType === 'demo'} onChange={() => setNewProjectType('demo')} className="mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800 block">Demo Template</span>
                      <span className="text-[10px] text-slate-500">Load prepopulated example data</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewProjectModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded text-xs font-bold transition-all cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold transition-all cursor-pointer" disabled={projectLoading}>
                  {projectLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
