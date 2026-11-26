import React, { useState } from 'react';
import { SubmissionRecord } from '../types';
import { 
  Table, 
  Search, 
  Download, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Filter,
  FileSpreadsheet
} from 'lucide-react';

interface SubmissionsTableProps {
  records: SubmissionRecord[];
  onClearRecords: () => void;
}

export const SubmissionsTable: React.FC<SubmissionsTableProps> = ({ records, onClearRecords }) => {
  const [search, setSearch] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');

  const filtered = records.filter(r => {
    const matchesSearch = 
      r.fullName.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()) ||
      r.campaignName.toLowerCase().includes(search.toLowerCase()) ||
      r.notesBudget.toLowerCase().includes(search.toLowerCase());
    
    const matchesPlatform = selectedPlatform === 'all' || r.platform === selectedPlatform;

    return matchesSearch && matchesPlatform;
  });

  const handleExportCsv = () => {
    if (records.length === 0) return;

    const headers = ['Timestamp', 'Full Name', 'Email Address', 'Platform / Channel', 'Campaign Name', 'Notes / Budget', 'Status'];
    const rows = records.map(r => [
      `"${r.timestamp}"`,
      `"${r.fullName.replace(/"/g, '""')}"`,
      `"${r.email.replace(/"/g, '""')}"`,
      `"${r.platform.replace(/"/g, '""')}"`,
      `"${r.campaignName.replace(/"/g, '""')}"`,
      `"${r.notesBudget.replace(/"/g, '""')}"`,
      `"${r.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-media-campaign-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10 space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-2">
            <Table className="w-3.5 h-3.5" />
            <span>Captured Intake Submissions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campaign Submissions Log
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Showing submissions captured in this session and routed to Google Sheets.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleExportCsv}
            disabled={records.length === 0}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md shadow-slate-200 transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV ({records.length})</span>
          </button>

          <button
            onClick={onClearRecords}
            disabled={records.length === 0}
            className="px-3 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 disabled:opacity-50 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Log</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
        
        {/* Search Field */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or campaign..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Platform Dropdown Filter */}
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            <option value="all">All Platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="YouTube">YouTube</option>
            <option value="X / Twitter">X / Twitter</option>
            <option value="Facebook">Facebook</option>
            <option value="Pinterest">Pinterest</option>
            <option value="Multi-Channel">Multi-Channel</option>
          </select>
        </div>

      </div>

      {/* Table Container */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-slate-800 font-bold text-sm">No Intake Records Found</h3>
            <p className="text-slate-500 text-xs mt-1">
              {records.length === 0 
                ? 'Submit a campaign through the Intake Form tab to see records here.' 
                : 'No submissions match your search or platform filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Col A: Timestamp</th>
                  <th className="p-4">Col B: Full Name</th>
                  <th className="p-4">Col C: Email</th>
                  <th className="p-4">Col D: Platform</th>
                  <th className="p-4">Col E: Campaign Name</th>
                  <th className="p-4">Col F: Notes / Budget</th>
                  <th className="p-4 text-right">Route Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{record.timestamp}</span>
                      </div>
                    </td>

                    <td className="p-4 font-semibold text-slate-900 whitespace-nowrap">
                      {record.fullName}
                    </td>

                    <td className="p-4 font-mono text-indigo-700 whitespace-nowrap">
                      {record.email}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 font-semibold text-[11px]">
                        {record.platform}
                      </span>
                    </td>

                    <td className="p-4 font-medium text-slate-800 max-w-xs truncate">
                      {record.campaignName}
                    </td>

                    <td className="p-4 text-slate-500 max-w-xs truncate">
                      {record.notesBudget}
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      {record.status === 'success' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Google Sheet</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                          <span>Simulated</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
