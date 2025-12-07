import React from 'react';
import { View } from '../types';
import { LayoutDashboard, Terminal, Shield, Bot, Network, X, CloudUpload } from 'lucide-react';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onClose }) => {
  const menuItems = [
    { id: View.DASHBOARD, label: 'Dashboard (仪表盘)', icon: LayoutDashboard },
    { id: View.PROXY_GEN, label: 'Proxy Config (配置)', icon: Terminal },
    { id: View.DNS_CONFIG, label: 'DNS Strategy (防泄漏)', icon: Shield },
    { id: View.AI_ASSISTANT, label: 'NetOps AI (智能助手)', icon: Bot },
  ];

  return (
    <div className="bg-slate-900 border-r border-slate-800 flex flex-col h-full shadow-2xl md:shadow-none">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyan-600 rounded flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Network className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">NetOps Pro</span>
        </div>
        {/* Mobile Close Button */}
        <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 px-4 space-y-2 overflow-y-auto py-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(31,172,214,0.1)]' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon size={20} className={isActive ? "animate-pulse" : ""} />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800">
           <button
              onClick={() => setView(View.DEPLOY_GUIDE)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                currentView === View.DEPLOY_GUIDE
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <CloudUpload size={20} />
              <span className="text-sm font-medium">保存与部署教程</span>
            </button>
        </div>
      </div>

      <div className="p-6 border-t border-slate-800 bg-slate-900/50">
        <div className="text-xs text-slate-600 font-mono">
          v1.2.0 Gold<br/>
          <span className="text-emerald-500">Stable Build</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;