import React, { useState } from 'react';
import { ProxyConfig } from '../types';
import { Copy, Check, Terminal, Download, Globe, Wand2, Loader2, ClipboardPaste, QrCode, X, AlertTriangle, Rocket } from 'lucide-react';
import QRCode from "react-qr-code";

interface ProxyGeneratorProps {
  config: ProxyConfig;
  setConfig: (config: ProxyConfig) => void;
}

const DEFAULT_COUNTRIES = [
  { code: 'ID', name: 'Indonesia' },
  { code: 'MX', name: 'Mexico' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'TH', name: 'Thailand' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'PH', name: 'Philippines' },
];

const ProxyGenerator: React.FC<ProxyGeneratorProps> = ({ config, setConfig }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Dynamic list including the currently selected country if it's custom
  const displayCountries = [...DEFAULT_COUNTRIES];
  const isCustomCountry = config.targetCountryCode && !DEFAULT_COUNTRIES.some(c => c.code === config.targetCountryCode);
  
  if (isCustomCountry) {
    displayCountries.unshift({ code: config.targetCountryCode, name: config.targetCountryName });
  }

  const handleCopy = (text: string, type: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  // Auto-identify country from IP
  const detectCountry = async (manualHost?: string) => {
    const hostToUse = manualHost || config.host;
    if (!hostToUse) return;
    setDetecting(true);
    try {
      const res = await fetch(`https://ipapi.co/${hostToUse}/json/`);
      const data = await res.json();
      
      if (data.country_name && data.country_code) {
        setConfig({
          ...config,
          host: hostToUse, 
          targetCountryName: data.country_name,
          targetCountryCode: data.country_code,
          tag: `${data.country_code}_Res_IP`
        });
      }
    } catch (e) {
      console.warn("Detection failed", e);
    } finally {
      setDetecting(false);
    }
  };

  const handleQuickImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRawInput(val);
    setImportStatus('idle');

    if (!val.trim()) return;

    try {
      let host = '';
      let port = 0;
      let username = '';
      let password = '';

      // Clean up common prefixes and whitespace
      let cleanVal = val.trim().replace(/^(socks5:\/\/|http:\/\/)/, '');
      
      // Split by colon
      const parts = cleanVal.split(':').map(p => p.trim());

      // Scenario 1: IP:Port:User:Pass (4 parts) - Most common for agencies
      if (parts.length === 4) {
        host = parts[0];
        port = parseInt(parts[1], 10);
        username = parts[2];
        password = parts[3];
      } 
      // Scenario 2: IP:Port (2 parts)
      else if (parts.length === 2) {
        host = parts[0];
        port = parseInt(parts[1], 10);
      }
      // Scenario 3: User:Pass@IP:Port (URI style)
      else if (cleanVal.includes('@')) {
         const [auth, address] = cleanVal.split('@');
         const [u, p] = auth.split(':');
         const [h, po] = address.split(':');
         host = h;
         port = parseInt(po, 10);
         username = u;
         password = p;
      }
      // Fallback: Try regex for complex strings
      else {
        const regex = /([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})[:\s]+([0-9]+)(?:[:\s]+([^:\s]+)[:\s]+([^:\s]+))?/;
        const match = cleanVal.match(regex);
        if (match) {
          host = match[1];
          port = parseInt(match[2], 10);
          username = match[3] || '';
          password = match[4] || '';
        }
      }

      if (host && !isNaN(port) && port > 0) {
        setConfig({
          ...config,
          host,
          port,
          username,
          password
        });
        setImportStatus('success');
        detectCountry(host);
      } else {
        // Validation failed (invalid port)
      }
    } catch (e) {
      console.error("Parse error", e);
      setImportStatus('error');
    }
  };

  const isValidConfig = config.host && config.port && config.port > 0;

  // Generate Shadowrocket URI using Standard URL Encoding (RFC Compliant)
  // Format: socks5://user:pass@host:port?remarks=tag
  const getShadowrocketUri = () => {
    if (!isValidConfig) return "";
    
    // Safely encode special characters in username/password
    const user = encodeURIComponent(config.username || "");
    const pass = encodeURIComponent(config.password || "");
    const host = config.host;
    const port = config.port;
    const tag = encodeURIComponent(config.tag || "Proxy");

    // Use ?remarks= parameter which is preferred by newer Shadowrocket versions over #fragment
    if (user || pass) {
      return `socks5://${user}:${pass}@${host}:${port}?remarks=${tag}`;
    } else {
      return `socks5://${host}:${port}?remarks=${tag}`;
    }
  };

  const handleOpenApp = () => {
    const uri = getShadowrocketUri();
    if (!uri) return;
    // Attempt to open Shadowrocket directly via URI scheme
    window.location.href = uri;
  };

  const getClashYaml = () => {
    if (!isValidConfig) return "# Please enter valid Host and Port first";
    return `proxies:
  - name: "${config.tag}"
    type: ${config.type.toLowerCase()}
    server: ${config.host}
    port: ${config.port}
    ${config.username ? `username: ${config.username}` : ''}
    ${config.password ? `password: ${config.password}` : ''}
    udp: true`;
  };

  const handleDownload = () => {
    if (!isValidConfig) return;
    const element = document.createElement("a");
    const file = new Blob([getClashYaml()], {type: 'text/yaml'});
    element.href = URL.createObjectURL(file);
    element.download = `${config.tag}.yaml`;
    document.body.appendChild(element); 
    element.click();
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto text-slate-200">
      <div className="mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <Terminal className="w-6 h-6" />
          Global Node Configurator
        </h2>
        <p className="text-sm md:text-base text-slate-400 mt-2">
          Input your residential IP details to generate anti-leak configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Input Form */}
        <div className="bg-slate-800/50 p-4 md:p-6 rounded-xl border border-slate-700">
          <h3 className="text-base md:text-lg font-semibold mb-4 text-white flex justify-between items-center">
            <span>Node Information</span>
            <span className="text-xs font-normal text-slate-500 bg-slate-900 px-2 py-1 rounded">All Countries Supported</span>
          </h3>
          
          <div className="space-y-5">
            {/* Quick Import */}
            <div className={`p-3 rounded-lg border transition-colors ${importStatus === 'success' ? 'bg-green-900/20 border-green-500/50' : 'bg-indigo-900/20 border-indigo-500/30'}`}>
              <label className="block text-xs font-bold text-indigo-400 mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2"><ClipboardPaste size={14}/> Quick Import (智能粘贴)</span>
                {importStatus === 'success' && <span className="text-green-400 text-[10px] flex items-center gap-1"><Check size={10}/> Detected</span>}
              </label>
              <input 
                type="text" 
                value={rawInput}
                onChange={handleQuickImport}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600 font-mono"
                placeholder="Paste: 110.44.x.x:7778:user:pass"
              />
            </div>

            <div className="border-t border-slate-700/50 pt-4 space-y-4">
              <div>
                <label className="block text-xs md:text-sm text-slate-400 mb-1">Host IP (地址)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={config.host}
                    onChange={(e) => setConfig({...config, host: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-600 font-mono"
                    placeholder="IP Address"
                  />
                  <button 
                    onClick={() => detectCountry()}
                    disabled={detecting || !config.host}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded text-xs flex items-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {detecting ? <Loader2 size={14} className="animate-spin"/> : <Wand2 size={14}/>}
                    {detecting ? "识别中..." : "自动识别"}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-xs md:text-sm text-slate-400 mb-1">Port (端口)</label>
                <input 
                  type="number" 
                  value={config.port || ''}
                  onChange={(e) => setConfig({...config, port: parseInt(e.target.value) || 0})}
                  className={`w-full bg-slate-900 border rounded px-3 py-2 text-white text-sm focus:outline-none transition-colors placeholder:text-slate-600 font-mono ${!config.port ? 'border-red-500/50' : 'border-slate-700 focus:border-cyan-500'}`}
                  placeholder="Port (Required)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm text-slate-400 mb-1">Username</label>
                  <input 
                    type="text" 
                    value={config.username}
                    onChange={(e) => setConfig({...config, username: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-600 font-mono"
                    placeholder="User"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm text-slate-400 mb-1">Password</label>
                  <input 
                    type="text" 
                    value={config.password}
                    onChange={(e) => setConfig({...config, password: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-600 font-mono"
                    placeholder="Pass"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Country Selector */}
                <div>
                  <label className="block text-xs md:text-sm text-slate-400 mb-1">Target Country (目标)</label>
                  <div className="relative">
                    <Globe size={14} className="absolute left-3 top-3 text-slate-500" />
                    <select 
                      value={config.targetCountryCode}
                      onChange={(e) => {
                        const code = e.target.value;
                        const country = displayCountries.find(c => c.code === code);
                        setConfig({
                          ...config, 
                          targetCountryCode: code, 
                          targetCountryName: country?.name || 'Unknown',
                          tag: `${code}_Res_IP`
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 pl-9 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors appearance-none"
                    >
                      {displayCountries.map(c => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs md:text-sm text-slate-400 mb-1">Tag (备注)</label>
                  <input 
                    type="text" 
                    value={config.tag}
                    onChange={(e) => setConfig({...config, tag: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Output Area */}
        <div className="space-y-6">
          
          {/* Shadowrocket */}
          <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
            <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
              <span className="font-mono text-sm text-cyan-400">Shadowrocket</span>
              <div className="flex gap-2">
                <button 
                  onClick={handleOpenApp}
                  className={`flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1 rounded text-xs transition-colors shadow-lg shadow-cyan-500/20 ${!isValidConfig ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={!isValidConfig}
                >
                  <Rocket size={14}/>
                  <span>Open App</span>
                </button>

                <button 
                  onClick={() => setShowQr(!showQr)}
                  className={`flex items-center gap-1 px-3 py-1 rounded text-xs transition-colors border ${showQr ? 'bg-slate-700 border-slate-500 text-white' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'} ${!isValidConfig ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={!isValidConfig}
                >
                  {showQr ? <X size={14}/> : <QrCode size={14}/>}
                  <span className="hidden md:inline">{showQr ? 'Close' : 'QR'}</span>
                </button>

                <button 
                  onClick={() => handleCopy(getShadowrocketUri(), 'sr')}
                  className={`flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1 rounded text-xs transition-colors ${!isValidConfig ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={!isValidConfig}
                >
                  {copied === 'sr' ? <Check size={14} className="text-green-500"/> : <Copy size={14} className="text-slate-300"/>}
                  <span>{copied === 'sr' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            
            {showQr && isValidConfig && (
              <div className="p-8 bg-white flex flex-col items-center justify-center animate-in fade-in slide-in-from-top-2 duration-200 border-b border-slate-700">
                 <div className="p-2 bg-white rounded">
                    <QRCode 
                        value={getShadowrocketUri()} 
                        size={256} 
                        level="L" 
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                    />
                 </div>
                 <p className="text-slate-900 text-sm mt-4 font-bold text-center">
                    Use Shadowrocket &rarr; Scan
                    <br/>
                    <span className="text-[10px] text-slate-500 font-normal">请调高屏幕亮度以提高识别率</span>
                 </p>
              </div>
            )}

            {!showQr && (
              <div className="p-4 bg-black/20">
                <div className="bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto min-h-[3rem] flex items-center">
                  {isValidConfig ? (
                    <code className="text-xs text-slate-300 font-mono whitespace-nowrap">
                      {getShadowrocketUri()}
                    </code>
                  ) : (
                     <div className="flex items-center gap-2 text-yellow-500 text-xs">
                        <AlertTriangle size={14}/>
                        <span>Please enter Port &gt; 0</span>
                     </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Clash */}
          <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
             <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
              <span className="font-mono text-sm text-yellow-400">Clash YAML</span>
              <div className="flex gap-2">
                 <button 
                   onClick={handleDownload}
                   className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded text-xs transition-colors disabled:opacity-50"
                   disabled={!isValidConfig}
                >
                  <Download size={14} className="text-slate-300"/>
                  <span>Download</span>
                </button>
                <button 
                   onClick={() => handleCopy(getClashYaml(), 'clash')}
                   className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded text-xs transition-colors disabled:opacity-50"
                   disabled={!isValidConfig}
                >
                  {copied === 'clash' ? <Check size={14} className="text-green-500"/> : <Copy size={14} className="text-slate-300"/>}
                  <span>{copied === 'clash' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <div className="p-4 bg-black/20">
               <div className="bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto min-h-[3rem]">
                <pre className="text-xs text-slate-300 font-mono">
                  {getClashYaml()}
                </pre>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProxyGenerator;