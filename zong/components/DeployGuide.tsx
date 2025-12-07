
import React from 'react';
import { CloudUpload, Globe, Code, AlertTriangle, FileJson, Folder, FileCode, CheckCircle2, Settings, Smartphone, Clock, MonitorX, Lock } from 'lucide-react';

const DeployGuide: React.FC = () => {
  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto text-slate-200 pb-20">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <CloudUpload className="w-6 h-6" />
          如何保存并部署到手机?
        </h2>
        <p className="text-slate-400 mt-2">
          这个工具目前运行在临时的开发环境中。如果你想长期在手机上使用它，你需要将它“发布”到互联网上。
        </p>
      </div>

      {/* TROUBLESHOOTING SECTION */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-8 shadow-lg">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Settings className="text-cyan-400" />
          部署检查清单 (Troubleshooting)
        </h3>
        
        <div className="space-y-4">
           {/* SSL Fix */}
           <div className="flex gap-3 bg-black/20 p-3 rounded-lg border border-yellow-900/30">
             <div className="mt-1">
               <Lock className="text-yellow-500" size={18} />
             </div>
             <div>
               <h4 className="text-yellow-400 text-sm font-bold">提示 "此网站无法提供安全连接" (SSL Error)</h4>
               <p className="text-xs text-slate-400">
                 出现 <code>ERR_SSL_VERSION_OR_CIPHER_MISMATCH</code> 是<strong>正常现象</strong>！
                 <br/>
                 这是因为 Cloudflare 正在为您生成 SSL 安全证书。通常需要等待 <strong>15 - 45 分钟</strong>。
                 <br/>
                 <strong>请耐心等待，稍后刷新页面即可。</strong>
               </p>
             </div>
           </div>

           {/* Black Screen Fix */}
           <div className="flex gap-3 bg-black/20 p-3 rounded-lg border border-red-900/30">
             <div className="mt-1">
               <MonitorX className="text-red-500" size={18} />
             </div>
             <div>
               <h4 className="text-red-400 text-sm font-bold">打开网页是"黑屏"或"白屏"？</h4>
               <p className="text-xs text-slate-400">
                 这是因为 <code>index.html</code> 里残留了旧代码。
                 <br/>
                 <strong>解决方法：</strong> 请务必下载最新的 <code>index.html</code> 并覆盖上传。必须删除 <code>&lt;script type="importmap"&gt;</code> 那一段代码。
               </p>
             </div>
           </div>

           {/* Fix 1 */}
           <div className="flex gap-3 bg-black/20 p-3 rounded-lg border border-green-900/30">
             <div className="mt-1">
               <CheckCircle2 className="text-green-500" size={18} />
             </div>
             <div>
               <h4 className="text-green-400 text-sm font-bold">代码构建修复</h4>
               <p className="text-xs text-slate-400">
                 已自动修复 <code>tsconfig.json</code> 错误和依赖版本问题。直接上传当前文件即可。
               </p>
             </div>
           </div>
        </div>
      </div>

      <div className="space-y-8">
        
        {/* Concept */}
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Globe className="text-indigo-400" />
            API Key 设置 (重要)
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
             为了让 AI 助手能工作，您必须在 Cloudflare 设置 API Key。
             <br/>
             去 <strong>Settings</strong> -&gt; <strong>Environment variables</strong> -&gt; <strong>Add variable</strong>。
             <br/>
             Key: <code className="text-green-400">API_KEY</code>
             <br/>
             Value: (粘贴您的 Gemini API Key)
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Code size={100} />
            </div>
            <span className="text-xs font-bold text-cyan-400 bg-cyan-950/30 px-2 py-1 rounded mb-3 inline-block">STEP 1</span>
            <h4 className="text-lg font-bold text-white mb-2">上传代码</h4>
            <p className="text-sm text-slate-400">
              1. 登录 github.com 创建新仓库。<br/>
              2. 确保 <code className="text-green-400">package.json</code>, <code className="text-green-400">vite.config.ts</code>, <code className="text-green-400">tsconfig.json</code> 在同一层级。<br/>
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <CloudUpload size={100} />
            </div>
             <span className="text-xs font-bold text-indigo-400 bg-indigo-950/30 px-2 py-1 rounded mb-3 inline-block">STEP 2</span>
            <h4 className="text-lg font-bold text-white mb-2">Cloudflare Pages</h4>
            <p className="text-sm text-slate-400">
              1. 登录 Cloudflare 控制台。<br/>
              2. <strong>Workers & Pages</strong> -&gt; <strong>Create</strong> -&gt; <strong>Pages (标签页)</strong>。<br/>
              3. 连接你的 GitHub 仓库。
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden md:col-span-2">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Settings size={100} />
            </div>
             <span className="text-xs font-bold text-emerald-400 bg-emerald-950/30 px-2 py-1 rounded mb-3 inline-block">STEP 3 (关键配置)</span>
            <h4 className="text-lg font-bold text-white mb-2">配置构建参数</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
               <div className="bg-black/30 p-3 rounded border border-slate-700 flex flex-col justify-between">
                  <span className="block text-xs text-slate-500 uppercase">Framework Preset</span>
                  <div className="flex items-center gap-2 text-green-400 font-mono font-bold mt-1">
                    <CheckCircle2 size={16}/> Vite
                  </div>
               </div>
               <div className="bg-black/30 p-3 rounded border border-slate-700 flex flex-col justify-between">
                  <span className="block text-xs text-slate-500 uppercase">Build command</span>
                  <div className="flex items-center gap-2 text-green-400 font-mono font-bold mt-1">
                    <CheckCircle2 size={16}/> npm run build
                  </div>
               </div>
               <div className="bg-black/30 p-3 rounded border border-slate-700 flex flex-col justify-between">
                  <span className="block text-xs text-slate-500 uppercase">Build output</span>
                  <div className="flex items-center gap-2 text-green-400 font-mono font-bold mt-1">
                    <CheckCircle2 size={16}/> dist
                  </div>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DeployGuide;
