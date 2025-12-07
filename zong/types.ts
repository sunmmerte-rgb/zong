
export enum View {
  DASHBOARD = 'DASHBOARD',
  PROXY_GEN = 'PROXY_GEN',
  DNS_CONFIG = 'DNS_CONFIG',
  AI_ASSISTANT = 'AI_ASSISTANT',
  DEPLOY_GUIDE = 'DEPLOY_GUIDE'
}

export interface ProxyConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  type: 'SOCKS5' | 'HTTP';
  tag: string;
  // New fields for multi-country support
  targetCountryName: string; // e.g., "Mexico", "Indonesia"
  targetCountryCode: string; // e.g., "MX", "ID"
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
