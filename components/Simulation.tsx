
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
  BarChart, Bar, Cell, ScatterChart, Scatter, Legend
} from 'recharts';
import { Play, Pause, RefreshCw, AlertTriangle, Zap, Truck, DollarSign, Activity, Layers, Clock, ArrowRight } from 'lucide-react';
import { DataPoint, LogEntry, SimulationMode, TransactionPoint, VehicleData } from '../types';

export const Simulation: React.FC = () => {
  const [mode, setMode] = useState<SimulationMode>(SimulationMode.IOT);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [speed, setSpeed] = useState<number>(1000);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- IOT STATE ---
  const [iotData, setIotData] = useState<DataPoint[]>([]);
  const IOT_THRESHOLD = 70;
  const MAX_HISTORY = 30;

  // --- FINANCE STATE ---
  const [financeData, setFinanceData] = useState<TransactionPoint[]>([]);
  const FRAUD_THRESHOLD = 8000;

  // --- LOGISTICS STATE ---
  const [fleetData, setFleetData] = useState<VehicleData[]>([
    { id: 'V1', name: 'Xe tải A', speed: 60, efficiency: 95, status: 'Moving' },
    { id: 'V2', name: 'Xe tải B', speed: 45, efficiency: 88, status: 'Moving' },
    { id: 'V3', name: 'Xe tải C', speed: 0, efficiency: 100, status: 'Idle' },
    { id: 'V4', name: 'Xe Container D', speed: 75, efficiency: 92, status: 'Moving' },
    { id: 'V5', name: 'Xe lạnh E', speed: 55, efficiency: 78, status: 'Delayed' },
  ]);

  // --- PROCESSING MODELS STATE ---
  const [pmState, setPmState] = useState({
    batchQueue: [] as number[],     // Stores timestamp of arrival
    microQueue: [] as number[],
    streamProcessed: 0,
    batchProcessed: 0,
    microProcessed: 0,
    avgLatencyBatch: 0,
    avgLatencyMicro: 0,
    avgLatencyStream: 50, // ms, constant baseline
    microTimer: 0,
  });

  // --- COMMON UTILS ---
  const addLog = useCallback((message: string, type: 'info' | 'warning' | 'error' = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  }, []);

  // --- GENERATORS ---
  
  // 1. IoT Generator
  const generateIoTData = useCallback(() => {
    const temp = Math.random() * (100 - 20) + 20;
    const now = new Date();
    
    const newDataPoint: DataPoint = {
      time: now.toLocaleTimeString(),
      temperature: parseFloat(temp.toFixed(2)),
      timestamp: now.getTime()
    };

    setIotData(prev => {
      const updated = [...prev, newDataPoint];
      return updated.length > MAX_HISTORY ? updated.slice(updated.length - MAX_HISTORY) : updated;
    });

    if (temp > IOT_THRESHOLD) {
      addLog(`⚠️ CẢNH BÁO NHIỆT ĐỘ: ${temp.toFixed(2)}°C vượt ngưỡng!`, 'error');
    } else {
      addLog(`IOT Sensor: ${temp.toFixed(2)}°C - Ổn định`, 'info');
    }
  }, [addLog]);

  // 2. Finance Generator
  const generateFinanceData = useCallback(() => {
    const now = new Date();
    let amount = Math.floor(Math.random() * 10000) + 10;
    const locations = ['Hà Nội', 'TP.HCM', 'Đà Nẵng', 'London', 'New York', 'Unknown IP'];
    const location = locations[Math.floor(Math.random() * locations.length)];
    
    const isHighAmount = amount > 8000;
    const isSuspiciousLoc = (amount > 5000 && ['London', 'New York', 'Unknown IP'].includes(location));
    const isFraud = isHighAmount || isSuspiciousLoc || Math.random() < 0.05;

    const newTx: TransactionPoint = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      time: now.toLocaleTimeString(),
      amount,
      isFraud,
      location,
      timestamp: now.getTime()
    };

    setFinanceData(prev => {
      const updated = [...prev, newTx];
      return updated.length > 50 ? updated.slice(updated.length - 50) : updated;
    });

    if (isFraud) {
      addLog(`🚨 GIAN LẬN: GD #${newTx.id} - $${amount} tại ${location}`, 'error');
    } else {
      addLog(`Giao dịch: #${newTx.id} - $${amount} - Thành công`, 'info');
    }
  }, [addLog]);

  // 3. Logistics Generator
  const generateLogisticsData = useCallback(() => {
    setFleetData(prevFleet => {
      return prevFleet.map(vehicle => {
        let change = Math.floor(Math.random() * 20) - 10; 
        let newSpeed = Math.max(0, Math.min(100, vehicle.speed + change));
        
        let newStatus: VehicleData['status'] = 'Moving';
        if (newSpeed === 0) newStatus = 'Idle';
        else if (Math.random() < 0.1) newStatus = 'Delayed'; 
        else if (vehicle.status === 'Maintenance') newStatus = 'Maintenance';

        let newEff = Math.max(50, Math.min(100, vehicle.efficiency + (newSpeed > 80 ? -2 : 1)));

        if (newSpeed > 90) {
           addLog(`🚚 ${vehicle.name} chạy quá tốc độ (${newSpeed} km/h)!`, 'warning');
        }
        if (newStatus === 'Delayed' && vehicle.status !== 'Delayed') {
           addLog(`⚠️ ${vehicle.name} báo cáo chậm trễ tại nút giao.`, 'warning');
        }

        return { ...vehicle, speed: newSpeed, status: newStatus, efficiency: newEff };
      });
    });
    if (Math.random() > 0.7) addLog('Hệ thống định vị vệ tinh cập nhật vị trí đội xe...', 'info');
  }, [addLog]);

  // 4. Processing Models Generator
  const generateProcessingData = useCallback(() => {
    const now = Date.now();
    
    setPmState(prev => {
      // Incoming data
      const newItems = Math.floor(Math.random() * 3) + 1; // Add 1-3 items per tick
      const newTimestamps = Array(newItems).fill(now);
      
      let nextBatchQueue = [...prev.batchQueue, ...newTimestamps];
      let nextMicroQueue = [...prev.microQueue, ...newTimestamps];
      
      let nextBatchProcessed = prev.batchProcessed;
      let nextMicroProcessed = prev.microProcessed;
      let nextStreamProcessed = prev.streamProcessed + newItems; // Stream processes immediately

      let nextAvgLatencyBatch = prev.avgLatencyBatch;
      let nextAvgLatencyMicro = prev.avgLatencyMicro;
      
      // BATCH LOGIC: Process only if size >= 20
      if (nextBatchQueue.length >= 20) {
        const avgWait = nextBatchQueue.reduce((acc, t) => acc + (now - t), 0) / nextBatchQueue.length;
        nextAvgLatencyBatch = avgWait;
        nextBatchProcessed += nextBatchQueue.length;
        nextBatchQueue = [];
        addLog(`📦 Batch Processing: Đã xử lý lô lớn (20 items). Độ trễ TB: ${(avgWait/1000).toFixed(1)}s`, 'info');
      }

      // MICRO-BATCH LOGIC: Process every 2000ms (accumulated in microTimer outside this state update, handled by interval)
      // Here we rely on queue size OR a timer flag. Let's use simpler logic: 
      // We will increment a counter in the useEffect. If counter % X == 0, flush.
      // But inside this callback we don't have the counter. 
      // Let's use queue size for simplicity or check logic in main loop.
      // Actually, let's use a "time bucket" approach. 
      // We'll simulate micro-batch flushing every 5 ticks of this function.
      
      return {
        ...prev,
        batchQueue: nextBatchQueue,
        microQueue: nextMicroQueue,
        streamProcessed: nextStreamProcessed,
        batchProcessed: nextBatchProcessed,
        microProcessed: nextMicroProcessed,
        avgLatencyBatch: nextAvgLatencyBatch,
        avgLatencyMicro: nextAvgLatencyMicro
        // microTimer handled in useEffect
      };
    });
  }, [addLog]);

  // --- MAIN LOOP ---
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    // Separate Micro-batch timer
    let microBatchInterval: ReturnType<typeof setInterval>;

    if (isRunning) {
      interval = setInterval(() => {
        switch (mode) {
          case SimulationMode.IOT: generateIoTData(); break;
          case SimulationMode.FINANCE: generateFinanceData(); break;
          case SimulationMode.LOGISTICS: generateLogisticsData(); break;
          case SimulationMode.PROCESSING_MODELS: generateProcessingData(); break;
        }
      }, speed);

      // Special interval for Micro-batch flushing
      if (mode === SimulationMode.PROCESSING_MODELS) {
        microBatchInterval = setInterval(() => {
          setPmState(prev => {
             if (prev.microQueue.length === 0) return prev;
             const now = Date.now();
             const avgWait = prev.microQueue.reduce((acc, t) => acc + (now - t), 0) / prev.microQueue.length;
             addLog(`⏱️ Micro-batch: Đã xử lý lô nhỏ (${prev.microQueue.length} items). Độ trễ TB: ${(avgWait/1000).toFixed(1)}s`, 'info');
             return {
               ...prev,
               microQueue: [],
               microProcessed: prev.microProcessed + prev.microQueue.length,
               avgLatencyMicro: avgWait,
               microTimer: 0
             };
          });
        }, 2000); // Flush every 2 seconds
      }
    }
    return () => {
      clearInterval(interval);
      clearInterval(microBatchInterval);
    };
  }, [isRunning, speed, mode, generateIoTData, generateFinanceData, generateLogisticsData, generateProcessingData, addLog]);

  // Reset when mode changes
  useEffect(() => {
    setIsRunning(false);
    setLogs([]);
    setIotData([]);
    setFinanceData([]);
    if (mode === SimulationMode.LOGISTICS) {
      setFleetData([
        { id: 'V1', name: 'Xe tải A', speed: 60, efficiency: 95, status: 'Moving' },
        { id: 'V2', name: 'Xe tải B', speed: 45, efficiency: 88, status: 'Moving' },
        { id: 'V3', name: 'Xe tải C', speed: 0, efficiency: 100, status: 'Idle' },
        { id: 'V4', name: 'Xe Cont D', speed: 75, efficiency: 92, status: 'Moving' },
        { id: 'V5', name: 'Xe lạnh E', speed: 55, efficiency: 78, status: 'Delayed' },
      ]);
    }
    if (mode === SimulationMode.PROCESSING_MODELS) {
      setPmState({
        batchQueue: [], microQueue: [], streamProcessed: 0,
        batchProcessed: 0, microProcessed: 0,
        avgLatencyBatch: 0, avgLatencyMicro: 0, avgLatencyStream: 50,
        microTimer: 0
      });
    }
  }, [mode]);

  const handleReset = () => {
    setLogs([]);
    if (mode === SimulationMode.IOT) setIotData([]);
    if (mode === SimulationMode.FINANCE) setFinanceData([]);
    if (mode === SimulationMode.LOGISTICS) setFleetData(prev => prev.map(v => ({...v, speed: 0, status: 'Idle'})));
    if (mode === SimulationMode.PROCESSING_MODELS) {
       setPmState({
        batchQueue: [], microQueue: [], streamProcessed: 0,
        batchProcessed: 0, microProcessed: 0,
        avgLatencyBatch: 0, avgLatencyMicro: 0, avgLatencyStream: 50,
        microTimer: 0
      });
    }
    setIsRunning(false);
  };

  // --- RENDER HELPERS ---

  const renderIoTChart = () => (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={iotData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="time" tick={{fontSize: 12}} interval="preserveStartEnd" />
          <YAxis domain={[0, 120]} />
          <Tooltip contentStyle={{ backgroundColor: '#1e293b', color: '#fff', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
          <ReferenceLine y={IOT_THRESHOLD} label="Max Safe Temp" stroke="red" strokeDasharray="3 3" />
          <Line type="monotone" dataKey="temperature" stroke="#3b82f6" strokeWidth={3} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-2 text-center text-sm text-slate-500">Giám sát nhiệt độ thời gian thực (IoT Maintenance)</div>
    </div>
  );

  const renderFinanceChart = () => (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" domain={['auto', 'auto']} name="Time" tickFormatter={(unix) => new Date(unix).toLocaleTimeString()} type="number" />
          <YAxis dataKey="amount" name="Amount" unit="$" />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
            if (payload && payload.length) {
              const data = payload[0].payload;
              return (
                <div className="bg-slate-800 text-white p-3 rounded shadow-lg text-xs">
                  <p>ID: {data.id}</p>
                  <p>Time: {data.time}</p>
                  <p>Amount: ${data.amount}</p>
                  <p>Loc: {data.location}</p>
                  {data.isFraud && <p className="text-red-400 font-bold">⚠️ SUSPECTED FRAUD</p>}
                </div>
              );
            }
            return null;
          }} />
          <Legend />
          <Scatter name="Giao dịch" data={financeData} fill="#8884d8" isAnimationActive={false}>
             {financeData.map((entry, index) => (
               <Cell key={`cell-${index}`} fill={entry.isFraud ? '#ef4444' : '#22c55e'} />
             ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      <div className="mt-2 text-center text-sm text-slate-500">Phân tích giao dịch & Phát hiện gian lận (Màu đỏ = Nghi vấn)</div>
    </div>
  );

  const renderLogisticsChart = () => (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={fleetData} layout="horizontal">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{fontSize: 12}} />
          <YAxis type="number" domain={[0, 120]} unit=" km/h" />
          <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#1e293b', color: '#fff', border: 'none' }} />
          <Legend />
          <Bar dataKey="speed" name="Tốc độ hiện tại (km/h)" isAnimationActive={false}>
            {fleetData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={
                entry.speed > 90 ? '#ef4444' : 
                entry.status === 'Idle' ? '#94a3b8' : 
                entry.status === 'Delayed' ? '#f59e0b' : '#3b82f6'
              } />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 text-center text-sm text-slate-500">Dashboard theo dõi đội xe Logistics (Tốc độ & Trạng thái)</div>
    </div>
  );

  const renderProcessingModels = () => {
    // Helper to render queue visual
    const renderQueue = (count: number, max: number, color: string) => {
      const items = Math.min(count, max);
      return (
        <div className="flex flex-wrap gap-1 content-start h-24 bg-slate-100 rounded p-2 border border-slate-200 mb-2">
           {Array.from({ length: items }).map((_, i) => (
             <div key={i} className={`w-3 h-3 rounded-full ${color}`}></div>
           ))}
           {count > max && <span className="text-xs text-slate-500">+{count - max} more</span>}
           {count === 0 && <span className="text-xs text-slate-400 w-full text-center mt-8">Empty Buffer</span>}
        </div>
      );
    };

    return (
      <div className="grid grid-cols-3 gap-4 h-full">
        {/* BATCH */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
           <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
             <Layers size={18} className="text-red-500" /> Batch
           </h3>
           <p className="text-xs text-slate-500 mb-4 h-8">Thu thập đủ dữ liệu (20 items) rồi mới xử lý.</p>
           
           <div className="flex-1 flex flex-col justify-end">
             <div className="text-xs font-semibold mb-1 text-slate-600">Buffer Queue ({pmState.batchQueue.length}/20)</div>
             {renderQueue(pmState.batchQueue.length, 30, 'bg-red-500')}
             
             <div className="mt-4 pt-4 border-t border-slate-100">
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-slate-500">Đã xử lý:</span>
                 <span className="font-bold">{pmState.batchProcessed}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500">Độ trễ TB:</span>
                 <span className="font-bold text-red-600">{(pmState.avgLatencyBatch/1000).toFixed(1)}s</span>
               </div>
             </div>
           </div>
        </div>

        {/* MICRO-BATCH */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-amber-500"></div>
           <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
             <Clock size={18} className="text-amber-500" /> Micro-batch
           </h3>
           <p className="text-xs text-slate-500 mb-4 h-8">Xử lý theo chu kỳ thời gian (mỗi 2 giây).</p>
           
           <div className="flex-1 flex flex-col justify-end">
             <div className="text-xs font-semibold mb-1 text-slate-600">Buffer Queue (Time Window)</div>
             {renderQueue(pmState.microQueue.length, 30, 'bg-amber-500')}
             
             {/* Timer visual */}
             <div className="h-1 bg-slate-100 mt-1 mb-2 rounded overflow-hidden">
               <div className={`h-full bg-amber-400 transition-all duration-300 ${isRunning ? 'w-full animate-pulse' : 'w-0'}`} style={{width: isRunning ? '100%' : '0%', transitionDuration: '2000ms'}}></div>
             </div>

             <div className="mt-auto pt-4 border-t border-slate-100">
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-slate-500">Đã xử lý:</span>
                 <span className="font-bold">{pmState.microProcessed}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500">Độ trễ TB:</span>
                 <span className="font-bold text-amber-600">{(pmState.avgLatencyMicro/1000).toFixed(1)}s</span>
               </div>
             </div>
           </div>
        </div>

        {/* STREAMING */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
           <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
             <Zap size={18} className="text-green-500" /> Streaming
           </h3>
           <p className="text-xs text-slate-500 mb-4 h-8">Xử lý ngay lập tức khi dữ liệu đến.</p>
           
           <div className="flex-1 flex flex-col justify-end">
             <div className="h-24 flex items-center justify-center relative bg-slate-50 rounded border border-slate-100 mb-2">
                {isRunning && (
                  <>
                    <div className="absolute left-2 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                    <ArrowRight className="text-slate-300" />
                    <div className="absolute right-2 w-3 h-3 bg-green-600 rounded-full"></div>
                  </>
                )}
                {!isRunning && <span className="text-xs text-slate-400">Paused</span>}
             </div>

             <div className="mt-4 pt-4 border-t border-slate-100">
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-slate-500">Đã xử lý:</span>
                 <span className="font-bold">{pmState.streamProcessed}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500">Độ trễ TB:</span>
                 <span className="font-bold text-green-600">~{pmState.avgLatencyStream}ms</span>
               </div>
             </div>
           </div>
        </div>
      </div>
    );
  };

  // --- METRIC CARDS ---
  const renderMetricCard = () => {
    if (mode === SimulationMode.IOT) {
      const currentTemp = iotData.length > 0 ? iotData[iotData.length - 1].temperature : 0;
      const isHigh = currentTemp > IOT_THRESHOLD;
      return (
        <div className={`p-6 rounded-lg border flex flex-col items-center justify-center transition-all ${isHigh ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
          <span className="text-slate-500 text-xs uppercase">Nhiệt độ cảm biến</span>
          <div className={`text-5xl font-bold mt-2 ${isHigh ? 'text-red-600' : 'text-blue-600'}`}>{currentTemp.toFixed(1)}°C</div>
          {isHigh && <div className="mt-2 text-red-600 font-bold text-sm animate-pulse flex items-center gap-1"><AlertTriangle size={16} /> OVERHEAT</div>}
        </div>
      );
    }
    if (mode === SimulationMode.FINANCE) {
      const fraudCount = financeData.filter(d => d.isFraud).length;
      return (
        <div className="p-6 rounded-lg border bg-white border-slate-200 flex flex-col items-center justify-center">
          <span className="text-slate-500 text-xs uppercase">Cảnh báo gian lận</span>
          <div className="text-5xl font-bold mt-2 text-indigo-600">{fraudCount}</div>
          <div className="mt-2 text-slate-500 text-sm">Trong {financeData.length} giao dịch gần nhất</div>
        </div>
      );
    }
    if (mode === SimulationMode.LOGISTICS) {
      const avgSpeed = fleetData.reduce((acc, v) => acc + v.speed, 0) / fleetData.length;
      const movingCount = fleetData.filter(v => v.status === 'Moving' || v.status === 'Delayed').length;
      return (
        <div className="p-6 rounded-lg border bg-white border-slate-200 flex flex-col items-center justify-center">
          <span className="text-slate-500 text-xs uppercase">Xe đang hoạt động</span>
          <div className="text-5xl font-bold mt-2 text-green-600">{movingCount}/{fleetData.length}</div>
          <div className="mt-2 text-slate-500 text-sm">Vận tốc TB: {avgSpeed.toFixed(0)} km/h</div>
        </div>
      );
    }
    if (mode === SimulationMode.PROCESSING_MODELS) {
       return (
        <div className="p-6 rounded-lg border bg-white border-slate-200 flex flex-col items-center justify-center">
          <span className="text-slate-500 text-xs uppercase">So sánh Latency</span>
          <div className="w-full space-y-2 mt-4">
             <div className="flex justify-between items-center text-xs">
                <span>Batch</span>
                <span className="font-bold text-red-600">{(pmState.avgLatencyBatch/1000).toFixed(1)}s</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{width: `${Math.min(100, (pmState.avgLatencyBatch/10000)*100)}%`}}></div>
             </div>

             <div className="flex justify-between items-center text-xs pt-1">
                <span>Micro</span>
                <span className="font-bold text-amber-600">{(pmState.avgLatencyMicro/1000).toFixed(1)}s</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{width: `${Math.min(100, (pmState.avgLatencyMicro/10000)*100)}%`}}></div>
             </div>

             <div className="flex justify-between items-center text-xs pt-1">
                <span>Stream</span>
                <span className="font-bold text-green-600">{pmState.avgLatencyStream}ms</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{width: '2%'}}></div>
             </div>
          </div>
        </div>
       );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        
        {/* HEADER & CONTROLS */}
        <div className="flex flex-col gap-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
             <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="text-blue-600" />
                  Simulation Studio
                </h2>
                <p className="text-slate-500 text-sm mt-1">Chọn mô hình bên dưới để trải nghiệm Streaming Analytics</p>
             </div>
             <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg flex-wrap">
                <button 
                  onClick={() => setMode(SimulationMode.IOT)}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-all ${mode === SimulationMode.IOT ? 'bg-white shadow text-blue-700' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <Zap size={16} /> IoT
                </button>
                <button 
                  onClick={() => setMode(SimulationMode.FINANCE)}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-all ${mode === SimulationMode.FINANCE ? 'bg-white shadow text-indigo-700' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <DollarSign size={16} /> Finance
                </button>
                <button 
                  onClick={() => setMode(SimulationMode.LOGISTICS)}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-all ${mode === SimulationMode.LOGISTICS ? 'bg-white shadow text-green-700' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <Truck size={16} /> Logistics
                </button>
                <button 
                  onClick={() => setMode(SimulationMode.PROCESSING_MODELS)}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-all ${mode === SimulationMode.PROCESSING_MODELS ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <Layers size={16} /> Models
                </button>
             </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div className="flex-1 font-medium text-slate-700 hidden md:block">
               Mô phỏng: <span className="text-blue-600 font-bold">
                 {mode === 'IOT' ? 'Cảm biến Nhiệt độ Bảo trì' : 
                  mode === 'FINANCE' ? 'Phát hiện Gian lận Giao dịch' : 
                  mode === 'LOGISTICS' ? 'Giám sát Đội xe Thời gian thực' : 'So sánh Batch vs Streaming'}
               </span>
            </div>
            <div className="h-6 w-px bg-slate-300 mx-2 hidden md:block"></div>
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors shadow-sm ${
                isRunning ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isRunning ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Start</>}
            </button>
            <button onClick={handleReset} className="p-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-md transition-all" title="Reset">
              <RefreshCw size={18} />
            </button>
            <select 
              value={speed} 
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="bg-white border border-slate-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1000}>Speed: Normal</option>
              <option value={500}>Speed: Fast</option>
              <option value={100}>Speed: Max</option>
            </select>
          </div>
        </div>

        {/* MAIN VISUALIZATION AREA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* CHART AREA */}
          <div className="lg:col-span-2 bg-slate-50 rounded-lg p-4 border border-slate-200">
             {mode === SimulationMode.IOT && renderIoTChart()}
             {mode === SimulationMode.FINANCE && renderFinanceChart()}
             {mode === SimulationMode.LOGISTICS && renderLogisticsChart()}
             {mode === SimulationMode.PROCESSING_MODELS && renderProcessingModels()}
          </div>

          {/* SIDEBAR: METRICS & LOGS */}
          <div className="space-y-4 flex flex-col h-full">
            {renderMetricCard()}

            <div className="bg-slate-900 rounded-lg overflow-hidden flex flex-col flex-1 min-h-[200px] border border-slate-700 shadow-inner">
              <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
                <span className="text-xs font-mono text-slate-400">STREAM LOGS</span>
                <span className={`text-xs font-mono ${isRunning ? 'text-green-400 animate-pulse' : 'text-red-400'}`}>
                  ● {isRunning ? 'LIVE' : 'PAUSED'}
                </span>
              </div>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1 scrollbar-hide">
                {logs.length === 0 && <span className="text-slate-600 italic">Waiting for data stream...</span>}
                {logs.map((log) => (
                  <div key={log.id} className="flex gap-2 border-b border-slate-800/50 pb-1 mb-1 last:border-0">
                    <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                    <span className={
                      log.type === 'error' ? 'text-red-400 font-bold' : 
                      log.type === 'warning' ? 'text-amber-400' : 'text-blue-300'
                    }>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
