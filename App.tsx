import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Simulation } from './components/Simulation';
import { IntroSection, ArchitectureSection, TechStackSection } from './components/InfoCards';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.INTRO);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.INTRO:
        return <IntroSection />;
      case Tab.ARCHITECTURE:
        return <ArchitectureSection />;
      case Tab.TECH_STACK:
        return <TechStackSection />;
      case Tab.SIMULATION:
        return <Simulation />;
      default:
        return <IntroSection />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
