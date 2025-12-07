import React, { useState, ErrorInfo, ReactNode, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import IpDashboard from './components/IpDashboard';
import ProxyGenerator from './components/ProxyGenerator';
import DnsConfig from './components/DnsConfig';
import AiAssistant from './components/AiAssistant';
import DeployGuide from './components/DeployGuide';
import { View, ProxyConfig } from './types';
import { Menu, Smartphone, X, AlertTriangle, Globe } from 'lucide-react';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// Error Boundary Component
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
          <div className="bg-red-950/30 border border-red-500/50 p-6 rounded-xl max-w-md w-full">
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <AlertTriangle size={32} />
              <h1 className="text-xl font-bold">Application Error</h1>
            </div>
            <p className="text-slate-300 mb-4">Something went wrong in the application UI.</p>
            <div className="bg-black/50 p-3 rounded text-xs font-mono text-red-300 overflow-auto max-h-40">
              {this.state.error?.toString()}
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return <>{this.props.children}</>;
  }
}

// Clear default sensitive data for privacy
const DEFAULT_CONFIG: ProxyConfig = {
  host: '',
  port: 0,
  username: '',
  password: '',
  type: 'SOCKS5',
  tag: 'Res_IP',
  targetCountryName: 'Indonesia', // Default target, can be changed
  targetCountryCode: 'ID'
};

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.PROXY_GEN); // Default to Config to set country first
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Global State for Proxy Config with LocalStorage Persistence
  const [proxyConfig, setProxyConfig] = useState<ProxyConfig>(() => {
    try {
      const saved = localStorage.getItem('netops_config_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Failed to load config from storage", e);
    }
    return DEFAULT_CONFIG;
  });

  // Save to localStorage whenever config changes
  useEffect(() => {
    localStorage.setItem('netops_config_v1', JSON.stringify(proxyConfig));
  }, [proxyConfig]);

  const handleUpdateTarget = (code: string, name: string) => {
    setProxyConfig(prev => ({
      ...prev,
      targetCountryCode: code,
      targetCountryName: name,
      tag: `${code}_Res_IP`
    }));
  };

  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <IpDashboard targetConfig={proxyConfig} onUpdateTarget={handleUpdateTarget} />;
      case View.PROXY_GEN:
        return <ProxyGenerator config={proxyConfig} setConfig={setProxyConfig} />;
      case View.DNS_CONFIG:
        return <DnsConfig targetConfig={proxyConfig} />;
      case View.DEPLOY_GUIDE:
        return <DeployGuide />;
      case View.AI_ASSISTANT:
        return (
          <div className="h-[calc(100vh-5rem)] md:h-[calc(100vh-4rem)] p-2 md:p-4">
            <AiAssistant />
          </div>
        );
      default:
        return <IpDashboard targetConfig={proxyConfig} onUpdateTarget={handleUpdateTarget} />;
    }
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    setIsSidebarOpen(false); // Close sidebar on mobile when item clicked
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Responsive */}
      <div className={`
        fixed top-0 left-0 z-50 h-full w-72 transition-transform duration-300 ease-in-out transform
        md:translate-x-0 md:w-64
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar currentView={currentView} setView={handleViewChange} onClose={() => setIsSidebarOpen(false)} />
      </div>
      
      {/* Main Content */}
      <main className="md:ml-64 min-h-screen flex flex-col transition-all duration-300">
        <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-sm font-semibold text-slate-400 uppercase tracking-wider hidden sm:block">
              {currentView.replace(/_/g, ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-3">
             <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded border border-slate-700">
                <Globe size={14} className="text-cyan-400"/>
                <span className="text-xs text-slate-300">Target: <span className="text-white font-bold">{proxyConfig.targetCountryName}</span></span>
             </div>

             <button 
              onClick={() => setShowHelp(true)}
              className="flex items-center gap-2 text-xs md:text-sm bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 px-3 py-1.5 rounded border border-cyan-500/20 transition-colors"
            >
              <Smartphone size={16} />
              <span className="hidden sm:inline">如何下载/使用</span>
              <span className="sm:hidden">帮助</span>
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] md:text-xs text-green-500 font-mono">ONLINE</span>
            </div>
          </div>
        </header>

        <div className="container mx-auto max-w-6xl">
          {renderContent()}
        </div>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowHelp(false)} />
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 relative shadow-2xl z-10">
            <button 
              onClick={() => setShowHelp(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
            
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Smartphone className="text-cyan-400" />
              手机端使用指南
            </h3>
            
            <div className="space-y-4 text-sm text-slate-300">
              <div className="bg-slate-800 p-4 rounded-xl">
                <h4 className="font-bold text-white mb-2">🚀 一键导入 (最新)</h4>
                <p>在配置页面点击蓝色的 <strong>"Open App"</strong> 按钮，系统会直接唤醒 Shadowrocket 并自动添加节点。这是最快的方法！</p>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl">
                <h4 className="font-bold text-white mb-2">📱 如何"安装"到桌面</h4>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li><strong>Safari (iPhone):</strong> 点击分享 → "添加到主屏幕"。</li>
                  <li><strong>Chrome (Android):</strong> 点击菜单 → "添加到主屏幕"。</li>
                </ul>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl">
                <h4 className="font-bold text-white mb-2">📋 传统方式</h4>
                <ol className="list-decimal list-inside space-y-1 text-slate-400">
                  <li>点击 <strong>Copy Link</strong> 复制链接。</li>
                  <li>打开 Shadowrocket，它会自动检测剪贴板。</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
};

export default App;