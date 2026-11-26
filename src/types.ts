export interface CampaignFormData {
  fullName: string;
  email: string;
  platform: string;
  campaignName: string;
  notesBudget: string;
}

export interface SubmissionRecord {
  id: string;
  timestamp: string;
  fullName: string;
  email: string;
  platform: string;
  campaignName: string;
  notesBudget: string;
  status: 'success' | 'simulated' | 'error';
  responseMessage?: string;
}

export type ActiveTab = 'form' | 'script' | 'export' | 'logs';

export interface WebhookConfig {
  url: string;
  isSimulated: boolean;
}
