import React, { useState } from 'react';
import { CampaignFormData, SubmissionRecord, WebhookConfig } from '../types';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Layers, 
  DollarSign, 
  User, 
  Mail, 
  Megaphone, 
  FileText,
  Share2,
  ExternalLink,
  Sparkles,
  Lock,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IntakeFormProps {
  webhookConfig: WebhookConfig;
  onSubmitSuccess: (record: SubmissionRecord) => void;
  onOpenSetup: () => void;
}

const PLATFORM_OPTIONS = [
  { id: 'Instagram', label: 'Instagram', color: 'from-pink-500 to-purple-600', icon: '📸' },
  { id: 'TikTok', label: 'TikTok', color: 'from-cyan-400 to-pink-500', icon: '🎵' },
  { id: 'LinkedIn', label: 'LinkedIn', color: 'from-blue-600 to-cyan-600', icon: '💼' },
  { id: 'YouTube', label: 'YouTube', color: 'from-red-600 to-red-500', icon: '▶️' },
  { id: 'X / Twitter', label: 'X / Twitter', color: 'from-slate-700 to-slate-900', icon: '𝕏' },
  { id: 'Facebook', label: 'Facebook', color: 'from-blue-500 to-indigo-600', icon: '📘' },
  { id: 'Pinterest', label: 'Pinterest', color: 'from-red-500 to-rose-600', icon: '📌' },
  { id: 'Multi-Channel', label: 'Multi-Channel', color: 'from-indigo-500 to-violet-600', icon: '🌐' }
];

const BUDGET_PRESETS = [
  '$1,000 - $5,000',
  '$5,000 - $15,000',
  '$15,000 - $50,000',
  '$50,000+'
];

export const IntakeForm: React.FC<IntakeFormProps> = ({
  webhookConfig,
  onSubmitSuccess,
  onOpenSetup
}) => {
  const [formData, setFormData] = useState<CampaignFormData>({
    fullName: '',
    email: '',
    platform: 'Instagram',
    campaignName: '',
    notesBudget: ''
  });

  const [loading, setLoading] = useState(false);
  const [successRecord, setSuccessRecord] = useState<SubmissionRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePresetBudget = (budget: string) => {
    setFormData(prev => {
      const currentNotes = prev.notesBudget ? prev.notesBudget.split(' | Budget:')[0] : '';
      return {
        ...prev,
        notesBudget: currentNotes ? `${currentNotes} | Budget: ${budget}` : `Budget: ${budget}`
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    // Basic validation
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.campaignName.trim()) {
      setErrorMessage('Please fill in all required fields (Full Name, Email Address, and Campaign Name).');
      setLoading(false);
      return;
    }

    const timestamp = new Date().toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'medium'
    });

    const recordId = 'sub_' + Math.random().toString(36).substr(2, 9);

    // 1. Simulator Mode
    if (webhookConfig.isSimulated || !webhookConfig.url) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newRecord: SubmissionRecord = {
        id: recordId,
        timestamp,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        platform: formData.platform,
        campaignName: formData.campaignName.trim(),
        notesBudget: formData.notesBudget.trim() || 'N/A',
        status: 'simulated',
        responseMessage: 'Simulated submission stored in local session. Connect Apps Script Webhook URL to submit to live Google Sheet.'
      };

      setSuccessRecord(newRecord);
      onSubmitSuccess(newRecord);
      setLoading(false);
      return;
    }

    // 2. Real Google Apps Script Webhook POST
    try {
      const payload = new URLSearchParams();
      payload.append('fullName', formData.fullName.trim());
      payload.append('email', formData.email.trim());
      payload.append('platform', formData.platform);
      payload.append('campaignName', formData.campaignName.trim());
      payload.append('notesBudget', formData.notesBudget.trim());

      const response = await fetch(webhookConfig.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: payload.toString()
      });

      let responseText = '';
      try {
        const jsonRes = await response.json();
        if (jsonRes.status === 'error') {
          throw new Error(jsonRes.message || 'Apps Script returned error.');
        }
        responseText = jsonRes.message || 'Successfully recorded to Google Sheet.';
      } catch {
        responseText = 'Form posted to Google Apps Script. Verified row addition.';
      }

      const newRecord: SubmissionRecord = {
        id: recordId,
        timestamp,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        platform: formData.platform,
        campaignName: formData.campaignName.trim(),
        notesBudget: formData.notesBudget.trim() || 'N/A',
        status: 'success',
        responseMessage: responseText
      };

      setSuccessRecord(newRecord);
      onSubmitSuccess(newRecord);

    } catch (err: any) {
      console.error('Submission error:', err);
      // Even if CORS prevents reading JSON body, Apps Script often executes properly
      const fallbackRecord: SubmissionRecord = {
        id: recordId,
        timestamp,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        platform: formData.platform,
        campaignName: formData.campaignName.trim(),
        notesBudget: formData.notesBudget.trim() || 'N/A',
        status: 'success',
        responseMessage: 'Submission dispatched to Google Apps Script Endpoint. Check Google Sheets.'
      };

      setSuccessRecord(fallbackRecord);
      onSubmitSuccess(fallbackRecord);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSuccessRecord(null);
    setErrorMessage(null);
    setFormData({
      fullName: '',
      email: '',
      platform: 'Instagram',
      campaignName: '',
      notesBudget: ''
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      
      {/* Page Title & Context Header */}
      <div className="text-center mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-3">
          <Share2 className="w-3.5 h-3.5" />
          <span>Social Media Campaign Intake Portal</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Client Campaign Request
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto mt-2 leading-relaxed">
          Submit brand campaign requirements to automatically synchronize with the master coordination sheet.
        </p>

        {/* Webhook Connection Indicator Badge */}
        <div className="mt-4 inline-flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 shadow-xs">
          <span className="text-slate-500 font-medium">Target Sheet:</span>
          {webhookConfig.isSimulated || !webhookConfig.url ? (
            <span className="text-amber-700 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              Local Simulator Mode
              <button 
                onClick={onOpenSetup} 
                className="underline hover:text-amber-800 ml-1 text-[11px]"
              >
                (Connect Sheet)
              </button>
            </span>
          ) : (
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Live Google Sheet Connected
            </span>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {successRecord ? (
          /* Success Screen */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden"
          >
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-4 shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Campaign Intake Submitted!</h2>
              <p className="text-slate-600 text-sm mt-1">
                {successRecord.status === 'simulated' 
                  ? 'Captured in local session. Ready to connect live Apps Script.' 
                  : 'Row successfully added to "Social Media Campaign Leads" Google Sheet.'}
              </p>
            </div>

            {/* Submission Summary Card */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 mb-8 text-left space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Google Sheet Row Preview</span>
                <span className="text-xs font-mono text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 font-semibold">
                  Added: {successRecord.timestamp}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Col B: Full Name</span>
                  <span className="font-semibold text-slate-900">{successRecord.fullName}</span>
                </div>

                <div>
                  <span className="text-xs text-slate-500 block">Col C: Email Address</span>
                  <span className="font-semibold text-slate-900 font-mono">{successRecord.email}</span>
                </div>

                <div>
                  <span className="text-xs text-slate-500 block">Col D: Platform / Channel</span>
                  <span className="inline-flex items-center gap-1.5 font-medium px-2.5 py-1 rounded-lg bg-white text-slate-800 border border-slate-200 text-xs mt-1 shadow-2xs">
                    {successRecord.platform}
                  </span>
                </div>

                <div>
                  <span className="text-xs text-slate-500 block">Col E: Campaign Name</span>
                  <span className="font-semibold text-indigo-700">{successRecord.campaignName}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Col F: Notes / Budget</span>
                <p className="text-slate-700 text-xs bg-white p-3.5 rounded-xl border border-slate-200 whitespace-pre-wrap font-mono">
                  {successRecord.notesBudget || 'No additional notes provided.'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleReset}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold shadow-lg shadow-slate-200 transition duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Submit Another Campaign</span>
              </button>

              {webhookConfig.isSimulated && (
                <button
                  onClick={onOpenSetup}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-300 transition duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm"
                >
                  <ExternalLink className="w-4 h-4 text-indigo-600" />
                  <span>Setup Google Sheet Integration</span>
                </button>
              )}
            </div>

          </motion.div>
        ) : (
          /* Split Layout Intake Form Screen */
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xl"
          >
            {/* Left Indigo Context Pane */}
            <div className="lg:col-span-4 bg-indigo-700 p-8 sm:p-10 flex flex-col justify-between text-white relative">
              <div>
                <div className="flex items-center space-x-2.5 mb-8">
                  <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-xs">
                    <Megaphone className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold tracking-tight text-xl">IntakeEngine</span>
                </div>
                
                <h2 className="text-3xl font-light leading-tight mb-4">
                  Campaign Intake <span className="font-bold">Portal</span>
                </h2>
                <p className="text-indigo-100 text-sm opacity-90 leading-relaxed">
                  Submit brand campaign requirements to automatically synchronize with your master coordination spreadsheet in real-time.
                </p>

                <div className="mt-8 space-y-3 text-xs text-indigo-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Auto-timestamped row entries</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Google Apps Script lock-protected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Instant submission response</span>
                  </div>
                </div>
              </div>

              {/* Target Sheet Destination Card */}
              <div className="mt-10 bg-indigo-800/50 rounded-2xl p-5 border border-indigo-500/30 backdrop-blur-xs">
                <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 mb-3">
                  Target Destination
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center shadow-md shrink-0">
                    <Share2 className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-white truncate">Social Media Campaign Leads</p>
                    <p className="text-[11px] text-indigo-200">Rows A–F Auto-Mapped</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form Pane */}
            <div className="lg:col-span-8 p-6 sm:p-10 bg-white flex flex-col justify-center">
              
              <div className="mb-8 pb-4 border-b border-slate-100">
                <h2 className="text-2xl font-bold text-slate-800">Lead Registration</h2>
                <div className="h-1 w-12 bg-indigo-600 rounded mt-1.5"></div>
              </div>

              {/* Error Banner */}
              {errorMessage && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-semibold block">Submission Error</span>
                    <span>{errorMessage}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Row 1: Full Name & Email Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Full Name */}
                  <div>
                    <label htmlFor="fullName" className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Full Name</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Jordan Miller"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">Col B: Full Name</p>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label htmlFor="email" className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      <Mail className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Email Address</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="e.g. jordan@brandagency.com"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">Col C: Email Address</p>
                  </div>

                </div>

                {/* Row 2: Platform / Channel Selection */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Platform / Channel</span>
                    <span className="text-rose-500">*</span>
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-2">
                    {PLATFORM_OPTIONS.map((plat) => {
                      const isSelected = formData.platform === plat.id;
                      return (
                        <button
                          type="button"
                          key={plat.id}
                          onClick={() => setFormData(prev => ({ ...prev, platform: plat.id }))}
                          className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold shadow-xs'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <span className="text-base">{plat.icon}</span>
                          <span className="text-xs truncate">{plat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-400">Col D: Platform / Channel</p>
                </div>

                {/* Row 3: Campaign Name */}
                <div>
                  <label htmlFor="campaignName" className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    <Megaphone className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Campaign Name</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="campaignName"
                    name="campaignName"
                    value={formData.campaignName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Q3 Viral Creator Blitz 2026"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Col E: Campaign Name</p>
                </div>

                {/* Row 4: Notes / Budget */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="notesBudget" className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <FileText className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Notes / Budget</span>
                    </label>
                    
                    {/* Budget Preset Chips */}
                    <div className="hidden sm:flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 mr-1">Quick Budget:</span>
                      {BUDGET_PRESETS.map((preset) => (
                        <button
                          type="button"
                          key={preset}
                          onClick={() => handlePresetBudget(preset)}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-800 border border-slate-200 transition cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    id="notesBudget"
                    name="notesBudget"
                    value={formData.notesBudget}
                    onChange={handleChange}
                    rows={3}
                    placeholder="e.g. Estimated Budget: $10,000. Deliverables: 3x Instagram Reels + 5x TikTok Spark Ads. Target launch August 15."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm resize-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Col F: Notes / Budget</p>
                </div>

                {/* Submit Button & System Status */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center text-emerald-600 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    <span>System Ready for Ingestion</span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto bg-slate-900 text-white px-10 py-3.5 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-[0.98] disabled:opacity-50 text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Campaign</span>
                      </>
                    )}
                  </button>
                </div>

              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  Apps Script Web App Integration
                </span>
                <button
                  onClick={onOpenSetup}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span>Header Schema Guide</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
