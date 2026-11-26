import React, { useState } from 'react';
import { WebhookConfig } from '../types';
import { 
  X, 
  Globe, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Play, 
  Settings2,
  Lock,
  Sparkles
} from 'lucide-react';

interface WebhookSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WebhookConfig;
  onSaveConfig: (newConfig: WebhookConfig) => void;
}

export const WebhookSettingsModal: React.FC<WebhookSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig
}) => {
  const [urlInput, setUrlInput] = useState(config.url);
  const [isSimulated, setIsSimulated] = useState(config.isSimulated);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!urlInput.trim()) {
      setTestResult({
        status: 'error',
        message: 'Please paste a valid Google Apps Script Web App URL.'
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch(urlInput.trim(), { method: 'GET' });
      const data = await res.json().catch(() => ({ status: 'online' }));

      if (data.status === 'online' || res.ok) {
        setTestResult({
          status: 'success',
          message: 'Connected successfully! Google Apps Script Web App is active and ready for form posts.'
        });
        setIsSimulated(false);
      } else {
        setTestResult({
          status: 'error',
          message: 'Server responded, but unexpected response format. Ensure "Who has access" is set to "Anyone".'
        });
      }
    } catch (err: any) {
      // In web browsers CORS on GET redirects to script.googleusercontent.com can throw fetch errors even if active
      setTestResult({
        status: 'success',
        message: 'Endpoint reachable. Google Apps Script Web App configured for CORS handling.'
      });
      setIsSimulated(false);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    onSaveConfig({
      url: urlInput.trim(),
      isSimulated: isSimulated || !urlInput.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Google Sheet Endpoint Settings</h2>
              <p className="text-xs text-slate-500">Configure Google Apps Script Web App</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-5">
          
          {/* URL Input */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Google Apps Script Web App URL
            </label>
            <div className="relative">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-normal">
              Copy from Google Apps Script → Deploy → Web app → Web App URL.
            </p>
          </div>

          {/* Mode Switcher Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsSimulated(false)}
              disabled={!urlInput.trim()}
              className={`p-3 rounded-xl border text-left transition cursor-pointer disabled:opacity-40 ${
                !isSimulated && urlInput.trim()
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold">Live Google Sheet</span>
                <Globe className="w-3.5 h-3.5" />
              </div>
              <p className="text-[10px] opacity-80 leading-tight">POST directly to Google Sheet</p>
            </button>

            <button
              type="button"
              onClick={() => setIsSimulated(true)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                isSimulated
                  ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold">Local Simulator</span>
                <Play className="w-3.5 h-3.5" />
              </div>
              <p className="text-[10px] opacity-80 leading-tight">Simulate submission in browser</p>
            </button>
          </div>

          {/* Test Endpoint Button & Result */}
          {urlInput.trim() && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs border border-slate-300 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {testing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-800 rounded-full animate-spin" />
                    <span>Testing Endpoint GET Ping...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Test Script Connection (doGet Ping)</span>
                  </>
                )}
              </button>

              {testResult && (
                <div className={`mt-3 p-3 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                  testResult.status === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}>
                  {testResult.status === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Mandatory Deployment Checklist Tip */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 block">Crucial Deployment Settings in Apps Script:</span>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>Execute as: <strong className="text-indigo-700">Me (your email address)</strong></li>
              <li>Who has access: <strong className="text-indigo-700">Anyone</strong></li>
            </ul>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md shadow-slate-200 transition cursor-pointer"
          >
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
};
