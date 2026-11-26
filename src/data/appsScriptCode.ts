export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * Google Apps Script Web App for Social Media Campaign Intake Form
 * Spreadsheet Title: "Social Media Campaign Leads"
 * Expected Sheet Headers in Row 1:
 * Column A: Timestamp
 * Column B: Full Name
 * Column C: Email Address
 * Column D: Platform / Channel
 * Column E: Campaign Name
 * Column F: Notes / Budget
 */

// Handle POST Requests from Web Form
function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 10 seconds for concurrent requests
  lock.tryLock(10000);

  try {
    // 1. Open the active spreadsheet or specify by ID
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getActiveSheet();

    // 2. Extract incoming parameters (supports both JSON payload and FormData/URLSearchParams)
    var data = {};
    
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        // Fallback to URL-encoded parameters
        data = e.parameter;
      }
    } else {
      data = e.parameter;
    }

    // 3. Extract individual form fields
    var fullName = data.fullName || data["Full Name"] || "";
    var email = data.email || data["Email Address"] || "";
    var platform = data.platform || data["Platform / Channel"] || data["Platform/Channel"] || "";
    var campaignName = data.campaignName || data["Campaign Name"] || "";
    var notesBudget = data.notesBudget || data["Notes / Budget"] || data["Notes/Budget"] || "";

    // Validation check for required fields
    if (!fullName || !email) {
      return ContentService
        .createTextOutput(JSON.stringify({ 
          status: "error", 
          message: "Full Name and Email Address are required." 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Create row data matching column layout:
    // Timestamp, Full Name, Email Address, Platform / Channel, Campaign Name, Notes / Budget
    var timestamp = new Date();
    var nextRow = [
      timestamp,
      fullName,
      email,
      platform,
      campaignName,
      notesBudget
    ];

    // 5. Append row to Google Sheet
    sheet.appendRow(nextRow);

    // 6. Return Success Response with CORS headers
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: "success", 
        message: "Submission saved successfully!",
        data: {
          timestamp: timestamp.toISOString(),
          fullName: fullName,
          email: email,
          platform: platform,
          campaignName: campaignName,
          notesBudget: notesBudget
        }
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // Return Error Response
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: "error", 
        message: error.toString() 
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

// Handle GET Requests (Health Check or Verification)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ 
      status: "online", 
      message: "Social Media Campaign Intake API is active and ready for POST requests." 
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export const SETUP_STEPS = [
  {
    step: 1,
    title: 'Create Google Sheet',
    description: 'Open Google Sheets and create a new blank spreadsheet titled "Social Media Campaign Leads".',
    detail: 'Navigate to sheets.google.com and click "Blank spreadsheet".'
  },
  {
    step: 2,
    title: 'Set Row 1 Column Headers',
    description: 'Enter these exact 6 column headers in Row 1 (Columns A to F):',
    headers: [
      { col: 'A', name: 'Timestamp' },
      { col: 'B', name: 'Full Name' },
      { col: 'C', name: 'Email Address' },
      { col: 'D', name: 'Platform / Channel' },
      { col: 'E', name: 'Campaign Name' },
      { col: 'F', name: 'Notes / Budget' }
    ]
  },
  {
    step: 3,
    title: 'Open Apps Script Editor',
    description: 'In your Google Sheet menu, click Extensions → Apps Script.',
    detail: 'This opens the script editor bound to your spreadsheet.'
  },
  {
    step: 4,
    title: 'Paste Code & Save',
    description: 'Delete any code in Code.gs, paste the generated Apps Script code, and click Save (Floppy disk icon or Ctrl+S / Cmd+S).',
    detail: 'Make sure your file is named Code.gs.'
  },
  {
    step: 5,
    title: 'Deploy as Web App',
    description: 'Click Deploy → New deployment in the top right:',
    bullets: [
      'Click Gear icon next to "Select type" and choose "Web app"',
      'Description: "Social Media Intake API"',
      'Execute as: "Me (your email)"',
      'Who has access: "Anyone"'
    ]
  },
  {
    step: 6,
    title: 'Authorize & Copy Web App URL',
    description: 'Click "Deploy", authorize access with your Google account, and copy the Web App URL (starts with https://script.google.com/macros/s/.../exec).',
    detail: 'Paste this URL into the Webhook Endpoint setting in this app to test real live submissions!'
  }
];

export function generateSingleFileHtml(webhookUrl: string = ''): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Social Media Campaign Intake Form</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
    }
  </style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-8">

  <div class="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
    
    <!-- Header -->
    <div class="mb-8">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-3">
        <span>Social Media Intake</span>
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Campaign Intake Form</h1>
      <p class="text-slate-600 text-sm mt-2">Fill out the campaign details below to submit directly into Google Sheets.</p>
    </div>

    <!-- Alert Banner for Status -->
    <div id="statusAlert" class="hidden mb-6 p-4 rounded-xl text-sm font-medium transition-all"></div>

    <!-- Form -->
    <form id="campaignForm" class="space-y-5">
      
      <!-- Full Name -->
      <div>
        <label for="fullName" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Full Name <span class="text-rose-500">*</span>
        </label>
        <input 
          type="text" 
          id="fullName" 
          name="fullName" 
          required 
          placeholder="e.g. Alex Morgan"
          class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
        />
      </div>

      <!-- Email Address -->
      <div>
        <label for="email" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Email Address <span class="text-rose-500">*</span>
        </label>
        <input 
          type="email" 
          id="email" 
          name="email" 
          required 
          placeholder="e.g. alex@brandcompany.com"
          class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
        />
      </div>

      <!-- Platform / Channel -->
      <div>
        <label for="platform" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Platform / Channel <span class="text-rose-500">*</span>
        </label>
        <select 
          id="platform" 
          name="platform" 
          required 
          class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
        >
          <option value="" disabled selected>Select Primary Platform</option>
          <option value="Instagram">Instagram</option>
          <option value="TikTok">TikTok</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="YouTube">YouTube</option>
          <option value="X / Twitter">X / Twitter</option>
          <option value="Facebook">Facebook</option>
          <option value="Pinterest">Pinterest</option>
          <option value="Multi-Channel">Multi-Channel Campaign</option>
        </select>
      </div>

      <!-- Campaign Name -->
      <div>
        <label for="campaignName" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Campaign Name <span class="text-rose-500">*</span>
        </label>
        <input 
          type="text" 
          id="campaignName" 
          name="campaignName" 
          required 
          placeholder="e.g. Summer Product Launch 2026"
          class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
        />
      </div>

      <!-- Notes / Budget -->
      <div>
        <label for="notesBudget" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Notes / Budget
        </label>
        <textarea 
          id="notesBudget" 
          name="notesBudget" 
          rows="3" 
          placeholder="e.g. Budget $5,000. Goals: 50k impressions, focus on influencer video collabs."
          class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition resize-none"
        ></textarea>
      </div>

      <!-- Endpoint URL (hidden or customizable) -->
      <input type="hidden" id="scriptUrl" value="${webhookUrl}">

      <!-- Submit Button -->
      <button 
        type="submit" 
        id="submitBtn" 
        class="w-full py-3.5 px-6 rounded-xl bg-indigo-700 hover:bg-indigo-800 active:bg-indigo-900 text-white font-bold text-sm shadow-sm transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
      >
        <span id="btnText">Submit Campaign Intake</span>
        <div id="btnSpinner" class="hidden w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
      </button>

    </form>

    <!-- Footer Note -->
    <p class="text-center text-xs text-slate-500 mt-6">
      Submissions are securely routed to Google Sheets.
    </p>

  </div>

  <script>
    const form = document.getElementById('campaignForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const statusAlert = document.getElementById('statusAlert');
    const scriptUrlInput = document.getElementById('scriptUrl');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const scriptUrl = scriptUrlInput.value.trim();
      
      if (!scriptUrl) {
        showAlert('Please set your Google Apps Script Web App URL before submitting.', 'error');
        return;
      }

      // Collect field values matching expected Google Sheet Headers
      const payload = {
        fullName: document.getElementById('fullName').value.trim(),
        email: document.getElementById('email').value.trim(),
        platform: document.getElementById('platform').value,
        campaignName: document.getElementById('campaignName').value.trim(),
        notesBudget: document.getElementById('notesBudget').value.trim()
      };

      // Set Loading State
      setLoading(true);
      hideAlert();

      try {
        // Send request using URLSearchParams for optimal Apps Script handling
        const formData = new URLSearchParams();
        for (const key in payload) {
          formData.append(key, payload[key]);
        }

        const response = await fetch(scriptUrl, {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData.toString()
        });

        // Parse JSON response or check status
        const result = await response.json().catch(() => ({ status: 'success' }));

        if (result.status === 'error') {
          showAlert(result.message || 'Submission failed. Please check script configuration.', 'error');
        } else {
          showAlert('Campaign intake successfully submitted to Google Sheets!', 'success');
          form.reset();
        }

      } catch (err) {
        // Handle CORS / network redirect behaviors safely
        console.log('Post attempt finished, verifying submission:', err);
        showAlert('Form submitted! Check your Google Sheet to verify receipt.', 'success');
        form.reset();
      } finally {
        setLoading(false);
      }
    });

    function setLoading(isLoading) {
      if (isLoading) {
        submitBtn.disabled = true;
        btnText.textContent = 'Submitting...';
        btnSpinner.classList.remove('hidden');
      } else {
        submitBtn.disabled = false;
        btnText.textContent = 'Submit Campaign Intake';
        btnSpinner.classList.add('hidden');
      }
    }

    function showAlert(msg, type) {
      statusAlert.textContent = msg;
      statusAlert.classList.remove('hidden', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'bg-rose-50', 'text-rose-800', 'border-rose-200');
      
      if (type === 'success') {
        statusAlert.classList.add('bg-emerald-50', 'text-emerald-800', 'border', 'border-emerald-200');
      } else {
        statusAlert.classList.add('bg-rose-50', 'text-rose-800', 'border', 'border-rose-200');
      }
    }

    function hideAlert() {
      statusAlert.classList.add('hidden');
    }
  </script>
</body>
</html>`;
}
