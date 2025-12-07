import React, { useEffect, useState } from 'react';
import { Globe, MapPin, Activity, Wifi, RefreshCw, AlertTriangle, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';
import { ProxyConfig } from '../types';

interface IpData {
  ip: string;
  city: string;
  region: string;
  country_name: string;
  country_code?: string;
  org: string;
}

interface IpDashboardProps {
  targetConfig: ProxyConfig;
  onUpdateTarget?: (code: string, name: string) => void;
}

const IpDashboard: React.FC<IpDashboardProps> = ({ targetConfig, onUpdateTarget }) => {
  const [data, setData] = useState<IpData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sourceUsed, setSourceUsed] = useState<string>('');

  // Helper: Fetch with timeout
  const fetchWithTimeout = async (url: string, timeout = 10000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  };

  const fetchIp = async () => {
    setLoading(true);
    setError(null);
    setData(null);

    const sources = [
      { url: 'https://ipwho.is/', type: 'ipwhois' },
      { url: 'https://www.cloudflare.com/cdn-cgi/trace', type: 'cloudflare' }, 
      { url: 'https://ipapi.co/json/', type: 'ipapi' }
    ];

    for (const source of sources) {
      try {
        console.log(`Trying IP source: ${source.url}`);
        const res = await fetchWithTimeout(source.url, 10000); 
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        let newData: IpData | null = null;

        if (source.type === 'cloudflare') {
          const text = await res.text();
          const ipMatch = text.match(/ip=(.+)/);
          const locMatch = text.match(/loc=(.+)/); // 2-letter country code
          if (ipMatch) {
            newData = {
              ip: ipMatch[1],
              city: 'Cloudflare Node',
              region: 'CDN',
              country_name: locMatch ? locMatch[1] : 'Unknown',
              country_code: locMatch ? locMatch[1] : undefined,
              org: 'Cloudflare Trace'
            };
          }
        } else {
          const json = await res.json();
          
          if (source.type === 'ipapi') {
            if (json.error) throw new Error(json.reason);
            newData = {
              ip: json.ip,
              city: json.city,
              region: json.region,
              country_name: json.country_name,
              country_code: json.country_code,
              org: json.org
            };
          } else if (source.type === 'ipwhois') {
            if (!json.success) throw new Error(json.message);
            newData = {
              ip: json.ip,
              city: json.city,
              region: json.region,
              country_name: json.country,
              country_code: json.country_code,
              org: json.connection?.isp || json.connection?.org || 'Unknown'
            };
          }
        }

        if (newData) {
          setData(newData);
          setSourceUsed(source.type);
          setLoading(false);
          return; 
        }

      } catch (e) {
        console.warn(`Source ${source.url} failed or timed out:`, e);
      }
    }

    setError("Connection timed out. Please check your Proxy or disable AdBlock.");
    setLoading(false);
  };

  useEffect(() => {
    fetchIp();
  }, []);

  // Validation Logic: Check if detected country matches the configured target country
  const isMatch = data?.country_code === targetConfig.targetCountryCode || 
                  data?.country_name?.toLowerCase() === targetConfig.targetCountryName.toLowerCase();

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4">
        <div>
           <h2 className="text-xl md:text-2xl font-bold text-cyan-400 flex items-center gap-2">
            <Activity className="w-6 h-6" />
            Connection Status
          </h2>
          <p className="text-slate-400 mt-1 text-sm">
            Targeting: <strong className="text-white">{targetConfig.targetCountryName} ({targetConfig.targetCountryCode})</strong>
          </p>
        </div>
        <button 
          onClick={fetchIp}
          disabled={loading}
          className="flex items-center justify-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 text-cyan-400 px-4 py-2 rounded-lg border border-slate-700 transition-colors w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Scanning..." : "Refresh Status"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Main IP Card */}
        <div className={`
          border rounded-xl p-6 md:p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group min-h-[200px] transition-colors
          ${isMatch ? 'bg-emerald-950/30 border-emerald-500/30' : 'bg-slate-800/50 border-slate-700'}
        `}>
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${isMatch ? 'bg-emerald-500/5' : 'bg-cyan-500/5'}`} />
          <Globe className={`w-12 h-12 md:w-16 md:h-16 mb-4 ${loading ? 'text-slate-600 animate-pulse' : isMatch ? 'text-emerald-400' : 'text-cyan-400'}`} />
          <h3 className="text-slate-400 text-xs md:text-sm font-mono mb-2 uppercase tracking-widest">Public IP Address</h3>
          
          <div className="text-2xl md:text-3xl font-bold text-white font-mono break-all px-2">
            {loading ? "Scanning..." : error ? "Check Failed" : data?.ip || "Unavailable"}
          </div>
          
          {data?.org && (
            <div className="mt-2 text-xs text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
              {data.org}
            </div>
          )}
           {error && (
            <div className="mt-4 text-xs text-red-400 bg-red-950/30 px-3 py-2 rounded border border-red-500/20 flex flex-col items-center gap-1">
              <div className="flex items-center gap-2 font-bold">
                 <AlertTriangle size={14} />
                 <span>Timeout / Error</span>
              </div>
              <span className="text-[10px] text-red-300/70">1. Check Shadowrocket Connection</span>
              <span className="text-[10px] text-red-300/70">2. Disable AdBlockers</span>
            </div>
          )}
        </div>

        {/* Location Info */}
        <div className="space-y-4">
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 flex items-start gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-lg shrink-0">
              <MapPin className="text-indigo-400 w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h4 className="text-slate-300 font-semibold mb-1 text-sm md:text-base">Detected Location</h4>
              {loading ? (
                <div className="h-6 w-32 bg-slate-700 rounded animate-pulse" />
              ) : error ? (
                <p className="text-slate-500 italic text-sm">Unknown</p>
              ) : (
                <p className="text-lg md:text-xl text-white font-medium">
                  {data?.city || 'Unknown'}, {data?.country_name || 'Unknown'}
                </p>
              )}
              {!error && !loading && data && <p className="text-xs text-slate-500 mt-1">Region: {data.region || 'N/A'}</p>}
            </div>
          </div>

          <div className={`border rounded-xl p-5 flex flex-col gap-2 transition-colors ${
            loading ? 'bg-slate-800/50 border-slate-700' :
            isMatch 
              ? 'bg-emerald-950/20 border-emerald-500/30' 
              : 'bg-yellow-950/20 border-yellow-500/30'
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg shrink-0 ${
                 loading ? 'bg-slate-700' :
                 isMatch ? 'bg-emerald-500/20' : 'bg-yellow-500/20'
              }`}>
                {isMatch ? <CheckCircle2 className="text-emerald-400 w-5 h-5 md:w-6 md:h-6" /> : <ShieldAlert className="text-yellow-400 w-5 h-5 md:w-6 md:h-6" />}
              </div>
              <div>
                <h4 className="text-slate-300 font-semibold mb-1 text-sm md:text-base">Network Analysis</h4>
                <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                  {loading ? "Analyzing routing..." : error ? "Verification failed." : (
                    isMatch
                    ? `✅ 完美！您正在使用 ${targetConfig.targetCountryName} 节点，环境纯净。` 
                    : `⚠️ 警告：IP 不在 ${targetConfig.targetCountryName}。请检查 Shadowrocket 是否开启。`
                  )}
                </p>
              </div>
            </div>

            {/* Quick Fix Button */}
            {!loading && !error && !isMatch && data?.country_code && onUpdateTarget && (
               <div className="ml-14 mt-2">
                 <button 
                   onClick={() => onUpdateTarget(data.country_code!, data.country_name || data.country_code!)}
                   className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-white text-xs px-3 py-2 rounded-lg transition-colors shadow-lg animate-pulse"
                 >
                   <Zap size={12} />
                   切换目标为 {data.country_name} (One-Click Fix)
                 </button>
               </div>
            )}
          </div>
        </div>
      </div>
      
      {!loading && !error && (
         <div className="mt-4 text-center">
            <span className="text-[10px] text-slate-600">Verified via {sourceUsed}</span>
         </div>
      )}
    </div>
  );
};

export default IpDashboard;