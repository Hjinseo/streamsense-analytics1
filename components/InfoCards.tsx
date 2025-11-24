import React from 'react';
import { INTRO_CONTENT, ARCHITECTURE_LAYERS, TECH_STACK_DATA } from '../constants';
import { CheckCircle2, AlertOctagon, ArrowRight, Database, Cpu, Activity, LayoutDashboard, Cloud, Server } from 'lucide-react';

export const IntroSection: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Definition Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold mb-4">Streaming Analytics là gì?</h2>
        <p className="text-lg leading-relaxed opacity-90">{INTRO_CONTENT.definition}</p>
        <div className="mt-6 p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
          <p className="font-medium italic flex gap-3">
             <AlertOctagon className="shrink-0" />
             {INTRO_CONTENT.difference}
          </p>
        </div>
      </div>

      {/* Characteristics Grid */}
      <div>
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Activity className="text-blue-600" />
          Đặc điểm chính
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {INTRO_CONTENT.characteristics.map((char, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-blue-300 transition-colors">
              <h4 className="font-bold text-slate-800 mb-2">{char.title}</h4>
              <p className="text-slate-600 text-sm">{char.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Applications */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-800">Ứng dụng thực tế</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {INTRO_CONTENT.applications.map((item, idx) => (
            <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center gap-2 hover:bg-slate-50">
              <span className="font-semibold text-blue-700 w-1/3 shrink-0">{item.field}</span>
              <span className="text-slate-600 flex-1 flex items-center gap-2">
                <ArrowRight size={14} className="text-slate-400" /> {item.app}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ArchitectureSection: React.FC = () => {
  const getIcon = (idx: number) => {
    switch(idx) {
      case 0: return Cloud;
      case 1: return Cpu;
      case 2: return Database;
      case 3: return LayoutDashboard;
      default: return Activity;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="text-center mb-10">
         <h2 className="text-3xl font-bold text-slate-900">Kiến trúc Hệ thống</h2>
         <p className="text-slate-500 mt-2">Mô hình 4 tầng tiêu chuẩn của hệ thống Streaming Analytics</p>
       </div>

       <div className="relative">
         {/* Connector Line (Desktop) */}
         <div className="hidden lg:block absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 -translate-y-1/2 rounded"></div>

         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
           {ARCHITECTURE_LAYERS.map((layer, idx) => {
             const Icon = getIcon(idx);
             return (
               <div key={idx} className="relative group">
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-blue-400">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Icon size={24} />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">{layer.title}</h3>
                    <p className="text-sm text-slate-600 mb-4 flex-grow">{layer.description}</p>
                    <div className="bg-slate-50 p-3 rounded text-xs text-slate-500 font-mono">
                      {layer.tools.join(", ")}
                    </div>
                 </div>
               </div>
             );
           })}
         </div>
       </div>

       <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 mt-8">
         <h3 className="font-bold text-blue-900 mb-2">Mô hình hoạt động (Ví dụ)</h3>
         <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-blue-800">
            <div className="bg-white px-4 py-2 rounded shadow-sm border border-blue-200">Cảm biến nhiệt</div>
            <ArrowRight size={16} />
            <div className="bg-white px-4 py-2 rounded shadow-sm border border-blue-200 font-bold">Kafka (Ingestion)</div>
            <ArrowRight size={16} />
            <div className="bg-white px-4 py-2 rounded shadow-sm border border-blue-200 font-bold">Spark Streaming (Xử lý &gt; 70°C)</div>
            <ArrowRight size={16} />
            <div className="bg-white px-4 py-2 rounded shadow-sm border border-blue-200 font-bold">Grafana (Dashboard)</div>
         </div>
       </div>
    </div>
  );
};

export const TechStackSection: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Công nghệ Tiêu biểu</h2>
        <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">Updated 2024</span>
      </div>

      <div className="grid gap-4">
        {TECH_STACK_DATA.map((tech, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-slate-50">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                <Server size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{tech.name}</h3>
                <p className="text-slate-600">{tech.function}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-sm font-medium text-slate-700 shrink-0">
              <CheckCircle2 size={16} className="text-green-500" />
              {tech.note}
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
         <div className="bg-white p-6 rounded-xl border border-l-4 border-l-green-500 shadow-sm">
            <h3 className="font-bold text-lg mb-3">Ưu điểm</h3>
            <ul className="space-y-2 text-slate-600 list-disc list-inside">
              <li>Phát hiện vấn đề ngay lập tức.</li>
              <li>Ra quyết định nhanh dựa trên dữ liệu thực.</li>
              <li>Tích hợp AI/ML để dự đoán xu hướng.</li>
            </ul>
         </div>
         <div className="bg-white p-6 rounded-xl border border-l-4 border-l-red-500 shadow-sm">
            <h3 className="font-bold text-lg mb-3">Hạn chế</h3>
            <ul className="space-y-2 text-slate-600 list-disc list-inside">
              <li>Chi phí hạ tầng và kỹ thuật cao.</li>
              <li>Triển khai phức tạp, đòi hỏi chuyên môn.</li>
              <li>Quản lý lỗi và độ trễ là thách thức lớn.</li>
            </ul>
         </div>
      </div>
    </div>
  );
};
