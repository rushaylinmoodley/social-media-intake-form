import React from 'react';
import { ActiveTab, WebhookConfig } from '../types';
import { 
  FileSpreadsheet, 
  Code2, 
  FileCode, 
  Table, 
  Globe, 
  CheckCircle2, 
  Settings2,
  Sparkles
} from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  webhookConfig: WebhookConfig;
  onOpenSettings: () => void;
  submissionCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  webhookConfig,
  onOpenSettings,
  submissionCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-700/20">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                  IntakeEngine
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Google Sheets Ready
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Social Media Lead Engine & Apps Script Generator
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setActiveTab('form')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'form'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Intake Form</span>
            </button>

            <button
              onClick={() => setActiveTab('script')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'script'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Apps Script Code</span>
            </button>

            <button
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'export'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <FileCode className="w-4 h-4" />
              <span>HTML Exporter</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap relative ${
                activeTab === 'logs'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Table className="w-4 h-4" />
              <span>Submissions</span>
              {submissionCount > 0 && (
                <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950">
                  {submissionCount}
                </span>
              )}
            </button>
          </nav>

          {/* Webhook Status / Configure */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenSettings}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                webhookConfig.isSimulated || !webhookConfig.url
                  ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              {webhookConfig.isSimulated || !webhookConfig.url ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span className="hidden md:inline">Simulator Mode</span>
                  <Settings2 className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden md:inline">Live Apps Script</span>
                  <Settings2 className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
