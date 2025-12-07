
import React, { useState } from 'react';
import { Shield, Smartphone, Globe, Lock, AlertTriangle, ArrowRight, Copy, Check, ExternalLink, Network, Plane, ZapOff, Fingerprint } from 'lucide-react';
import { ProxyConfig } from '../types';

interface DnsConfigProps {
  targetConfig: ProxyConfig;
}

const DnsConfig: React.FC<DnsConfigProps> = ({ targetConfig }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const srConfigSnippet = `[General]
# 核心：DNS 服务器设置为公共 DNS，但解析动作必须在远端执行
dns-server = 1.1.1.1, 8.8.8.8
ipv6 = false
prefer-ipv6 = false
# 【关键设置】开启总是远程解析，防止 DNS 在中转处(如新加坡)抢答
always-remote-resolve = true
# 禁用 QUIC 以防止住宅 IP UDP 丢包
udp-policy-not-supported-behaviour = REJECT

[Rule]
# === 全网伪装度/IP检测站强制落地解析 ===
# 覆盖市面上主流检测站，确保 DNS 和 IP 均显示为 ${targetConfig.targetCountryName}
# 欺诈分数与风险检测
DOMAIN-SUFFIX,scamalytics.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,ip123.in,PROXY,force-remote-dns
DOMAIN-SUFFIX,ipip.net,PROXY,force-remote-dns
DOMAIN-SUFFIX,ip-score.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,pixelscan.net,PROXY,force-remote-dns

# 综合信息与指纹检测
DOMAIN-SUFFIX,whoer.net,PROXY,force-remote-dns
DOMAIN-SUFFIX,browserleaks.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,ipinfo.io,PROXY,force-remote-dns
DOMAIN-SUFFIX,ip-api.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,ipleak.net,PROXY,force-remote-dns
DOMAIN-SUFFIX,dnsleaktest.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,whatismyip.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,check.torproject.org,PROXY,force-remote-dns

# === TikTok 核心业务 ===
# 必须走代理 + 强制远程解析，防止被识别为中转流量
DOMAIN-SUFFIX,tiktok.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,tiktokv.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,byteoversea.com,PROXY,force-remote-dns
DOMAIN-SUFFIX,ibytedtos.com,PROXY,force-remote-dns
DOMAIN-KEYWORD,tiktok,PROXY,force-remote-dns

# 【终极兜底】
# 所有未匹配的流量，全部走代理，并且强制在落地端(${targetConfig.targetCountryName})解析 DNS
FINAL,PROXY,force-remote-dns`;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto text-slate-200 pb-20">
      <div className="mb-8">
        <h2 className="text-xl md:text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <Shield className="w-6 h-6" />
          全网防关联策略 (Global Anti-Detect)
        </h2>
        <p className="text-slate-400 mt-2 text-sm md:text-base">
          当前目标: <strong className="text-white">{targetConfig.targetCountryName} ({targetConfig.targetCountryCode})</strong>
          <span className="mx-2">|</span>
          针对 Whoer, Scamalytics, IP123 等全网检测站实施强制本地化解析。
        </p>
      </div>

      {/* Troubleshooting Section */}
      <div className="bg-orange-950/30 border border-orange-500/30 rounded-xl p-6 mb-8 shadow-lg">
        <h3 className="text-lg font-bold text-orange-400 mb-4 flex items-center gap-2">
          <ZapOff />
          常见问题急救站
        </h3>
        <div className="space-y-4">
           
           {/* DNS Leak Fix */}
           <div className="bg-slate-900/50 p-4 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                 ❓ 为什么 DNS 显示是 "Singapore" (或者中转地)？
              </h4>
              <p className="text-sm text-slate-400 mb-3">
                 <strong>原因：</strong> 您的流量经过了机场中转。Shadowrocket 默认会就近解析 DNS。
                 虽然您的 IP 是 {targetConfig.targetCountryName}，但 DNS 暴露了中转路径。
              </p>
              <div className="text-sm bg-black/30 p-2 rounded text-orange-200 border border-orange-500/20">
                 <strong>解决方法：</strong><br/>
                 1. <strong>使用下方配置</strong>：已包含 <code>force-remote-dns</code>，强制流量到达 {targetConfig.targetCountryName} 后才解析。<br/>
                 2. <strong>检查设置</strong>：Shadowrocket -&gt; 代理 -&gt; DNS 覆写 -&gt; 建议留空或选“远程”。
              </div>
           </div>

           {/* TikTok Spinning Fix */}
           <div className="bg-slate-900/50 p-4 rounded-lg">
              <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                 ❓ TikTok 一直转圈圈？
              </h4>
              <p className="text-sm text-slate-400 mb-3">
                 通常是因为 UDP 协议在住宅 IP (SOCKS5) 上丢包严重。
              </p>
              <div className="text-sm bg-black/30 p-2 rounded text-orange-200 border border-orange-500/20">
                 <strong>解决方法：</strong><br/>
                 下方的配置已包含 <code>udp-policy-not-supported-behaviour = REJECT</code> (禁用 QUIC)。这将强制 TikTok 使用 TCP 协议，解决转圈问题。
              </div>
           </div>
        </div>
      </div>

      {/* Topology Explanation */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Network size={120} />
        </div>
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Smartphone className="text-pink-500" />
          链路逻辑 ({targetConfig.targetCountryName} 专用)
        </h3>
        
        <div className="flex flex-col gap-6">
          
          {/* Architecture Visual */}
          <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800">
             <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm relative">
                
                {/* Step 1 */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center">
                      <Smartphone className="text-slate-300" />
                   </div>
                   <span className="font-bold text-slate-300">您的手机</span>
                </div>

                <ArrowRight className="hidden md:block text-slate-600" />
                <div className="md:hidden text-slate-600">⬇️</div>

                {/* Step 2 (Airport) */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-blue-900/30 border border-blue-500 flex items-center justify-center relative">
                      <Plane className="text-blue-400" />
                      <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">Relay</div>
                   </div>
                   <div className="text-center">
                      <span className="font-bold text-blue-400 block">机场中转</span>
                      <span className="text-[10px] text-slate-500">香港/新加坡/美国</span>
                   </div>
                </div>

                <ArrowRight className="hidden md:block text-slate-600" />
                <div className="md:hidden text-slate-600">⬇️</div>

                {/* Step 3 (Residential) */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-emerald-900/30 border border-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                      <Globe className="text-emerald-400" />
                   </div>
                   <div className="text-center">
                      <span className="font-bold text-emerald-400 block">{targetConfig.targetCountryName} IP</span>
                      <span className="text-[10px] text-slate-500">{targetConfig.host} (落地)</span>
                   </div>
                </div>

                <ArrowRight className="hidden md:block text-slate-600" />
                <div className="md:hidden text-slate-600">⬇️</div>

                {/* Step 4 (TikTok) */}
                <div className="flex flex-col items-center gap-2 z-10">
                   <div className="w-12 h-12 rounded-full bg-black border border-pink-500 flex items-center justify-center">
                      <span className="font-bold text-pink-500">TK</span>
                   </div>
                   <span className="font-bold text-pink-500">TikTok {targetConfig.targetCountryCode}</span>
                </div>

             </div>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-white mb-4">Shadowrocket 强效防污染配置 (v3.0 All-In-One)</h3>
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden mb-8">
        <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
          <span className="font-mono text-sm text-yellow-400">conf (点击复制)</span>
          <button 
            onClick={() => handleCopy(srConfigSnippet, 'sr-conf')}
            className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded text-xs transition-colors"
          >
            {copied === 'sr-conf' ? <Check size={14} className="text-green-500"/> : <Copy size={14} className="text-slate-300"/>}
            <span>{copied === 'sr-conf' ? '已复制' : '复制配置'}</span>
          </button>
        </div>
        <div className="p-4 bg-black/30 overflow-x-auto">
          <pre className="text-xs md:text-sm text-slate-300 font-mono whitespace-pre">{srConfigSnippet}</pre>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-white mb-4">推荐检测工具</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a 
          href="https://scamalytics.com/ip" 
          target="_blank" 
          rel="noreferrer"
          className="flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors group"
        >
          <div>
            <div className="font-bold text-white group-hover:text-cyan-400 transition-colors flex items-center gap-2">
               <Fingerprint size={16}/> Scamalytics
            </div>
            <div className="text-xs text-slate-500">查欺诈分数 (Fraud Score)</div>
          </div>
          <ExternalLink size={18} className="text-slate-500 group-hover:text-cyan-400" />
        </a>

        <a 
          href="https://whoer.net/" 
          target="_blank" 
          rel="noreferrer"
          className="flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors group"
        >
          <div>
            <div className="font-bold text-white group-hover:text-cyan-400 transition-colors">Whoer 伪装度</div>
            <div className="text-xs text-slate-500">目标: 100% (DNS与IP一致)</div>
          </div>
          <ExternalLink size={18} className="text-slate-500 group-hover:text-cyan-400" />
        </a>
      </div>
    </div>
  );
};

export default DnsConfig;
