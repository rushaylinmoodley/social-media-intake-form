import React, { useState } from 'react';
import { generateSingleFileHtml } from '../data/appsScriptCode';
import { WebhookConfig } from '../types';
import { 
  FileCode, 
  Download, 
  Copy, 
  Check, 
  Eye, 
  Code, 
  Sparkles, 
  Globe,
  Settings2
} from 'lucide-react';

interface HtmlExporterProps {
  webhookConfig: WebhookConfig;
  onOpenSettings: () => void;
}

export const HtmlExporter: React.FC<HtmlExporterProps> = ({ webhookConfig, onOpenSettings }) => {
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('code');
  const [copied, setCopied] = useState(false);

  const htmlCode = generateSingleFileHtml(webhookConfig.url);

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaign-intake-form.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-3">
            <FileCode className="w-3.5 h-3.5" />
            <span>Standalone Single-File Package</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Single-File HTML/JS Form Exporter
          </h1>
          <p className="text-slate-600 text-sm mt-2 max-w-2xl leading-relaxed">
            Download or copy a completely self-contained <strong className="text-slate-900">index.html</strong> file with mobile-friendly Tailwind CSS styling and Google Apps Script POST handling.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownload}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-md shadow-slate-200 transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download campaign-intake-form.html</span>
          </button>

          <button
            onClick={handleCopy}
            className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs sm:text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied HTML!' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* Embedded Endpoint Setting Banner */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Embedded Google Apps Script Web App URL in HTML export:</span>
          <span className="font-mono text-indigo-800 font-semibold truncate max-w-xs sm:max-w-md">
            {webhookConfig.url || '(Not Set — Form will alert user to configure script URL)'}
          </span>
        </div>

        <button
          onClick={onOpenSettings}
          className="text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Set Web App URL</span>
        </button>
      </div>

      {/* View Switcher Controls (Code vs Sandbox Preview) */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('code')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'code'
                ? 'bg-indigo-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>HTML/JS Code</span>
          </button>

          <button
            onClick={() => setViewMode('preview')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'preview'
                ? 'bg-indigo-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Live Sandbox Preview</span>
          </button>
        </div>

        <span className="text-xs text-slate-500 hidden sm:inline">
          Single-file standalone bundle • Zero build tools required
        </span>
      </div>

      {/* Main Display Box */}
      {viewMode === 'code' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl text-slate-100">
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">campaign-intake-form.html</span>
            <span className="text-[11px] text-slate-500">{htmlCode.length} bytes</span>
          </div>
          <div className="p-4 sm:p-6 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed bg-slate-900/90 max-h-[600px] overflow-y-auto">
            <pre>{htmlCode}</pre>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl">
          <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>Iframe Sandbox Preview</span>
            <span className="text-emerald-700 font-semibold">Active HTML Engine</span>
          </div>
          <div className="w-full h-[650px] bg-slate-50">
            <iframe
              title="Single File HTML Preview"
              srcDoc={htmlCode}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-forms allow-same-origin"
            />
          </div>
        </div>
      )}

    </div>
  );
};
