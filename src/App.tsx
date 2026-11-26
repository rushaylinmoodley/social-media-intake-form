import React, { useState, useEffect } from 'react';
import { ActiveTab, SubmissionRecord, WebhookConfig } from './types';
import { Navbar } from './components/Navbar';
import { IntakeForm } from './components/IntakeForm';
import { AppsScriptGuide } from './components/AppsScriptGuide';
import { HtmlExporter } from './components/HtmlExporter';
import { SubmissionsTable } from './components/SubmissionsTable';
import { WebhookSettingsModal } from './components/WebhookSettingsModal';

const WEBHOOK_STORAGE_KEY = 'campaign_intake_webhook_config';
const SUBMISSIONS_STORAGE_KEY = 'campaign_intake_submissions';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('form');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [webhookConfig, setWebhookConfig] = useState<WebhookConfig>(() => {
    try {
      const saved = localStorage.getItem(WEBHOOK_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { url: '', isSimulated: true };
  });

  const [submissionRecords, setSubmissionRecords] = useState<SubmissionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(WEBHOOK_STORAGE_KEY, JSON.stringify(webhookConfig));
    } catch (e) {
      console.error('Failed to store webhook config:', e);
    }
  }, [webhookConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissionRecords));
    } catch (e) {
      console.error('Failed to store submission records:', e);
    }
  }, [submissionRecords]);

  const handleNewSubmission = (record: SubmissionRecord) => {
    setSubmissionRecords(prev => [record, ...prev]);
  };

  const handleClearRecords = () => {
    setSubmissionRecords([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        webhookConfig={webhookConfig}
        onOpenSettings={() => setIsSettingsOpen(true)}
        submissionCount={submissionRecords.length}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeTab === 'form' && (
          <IntakeForm
            webhookConfig={webhookConfig}
            onSubmitSuccess={handleNewSubmission}
            onOpenSetup={() => setActiveTab('script')}
          />
        )}

        {activeTab === 'script' && (
          <AppsScriptGuide
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {activeTab === 'export' && (
          <HtmlExporter
            webhookConfig={webhookConfig}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {activeTab === 'logs' && (
          <SubmissionsTable
            records={submissionRecords}
            onClearRecords={handleClearRecords}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Social Media Campaign Intake Form • Google Apps Script (doPost) Integration</span>
          <div className="flex items-center gap-4 font-medium">
            <button 
              onClick={() => setActiveTab('script')} 
              className="hover:text-slate-800 transition cursor-pointer"
            >
              Apps Script Code
            </button>
            <button 
              onClick={() => setActiveTab('export')} 
              className="hover:text-slate-800 transition cursor-pointer"
            >
              Download Single-File HTML
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)} 
              className="hover:text-indigo-700 transition cursor-pointer text-indigo-600 font-semibold"
            >
              Endpoint Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Webhook Endpoint Settings Modal */}
      <WebhookSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={webhookConfig}
        onSaveConfig={setWebhookConfig}
      />

    </div>
  );
}
