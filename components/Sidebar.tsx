import React from 'react';
import { Tab } from '../types';
import { BookOpen, Layers, Server, Activity, BarChart3 } from 'lucide-react';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: Tab.INTRO, label: 'Giới thiệu & Ứng dụng', icon: BookOpen },
    { id: Tab.ARCHITECTURE, label: 'Kiến trúc Hệ thống', icon: Layers },
    { id: Tab.TECH_STACK, label: 'Công nghệ Tiêu biểu', icon: Server },
    { id: Tab.SIMULATION, label: 'Mô phỏng (Practice)', icon: Activity },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col shadow-xl z-10">
      <div className="p-6 border-b border-slate-700 flex items-center gap-3">
        <BarChart3 className="text-blue-400 w-8 h-8" />
        <h1 className="text-xl font-bold tracking-tight">StreamSense</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg translate-x-1' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium text-sm text-left">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">
          Based on "Báo cáo: Phân tích luồng dữ liệu thời gian thực"
        </p>
      </div>
    </div>
  );
};
