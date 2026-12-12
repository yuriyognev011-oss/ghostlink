import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, Search, Lock, Globe } from 'lucide-react';

const StealthLab: React.FC = () => {
  const [stealthMode, setStealthMode] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<'IDLE' | 'DETECTED' | 'PASSED'>('IDLE');

  const runDPIScan = () => {
    setIsScanning(true);
    setScanResult('IDLE');
    setTimeout(() => {
      setIsScanning(false);
      setScanResult(stealthMode ? 'PASSED' : 'DETECTED');
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col gap-6 p-2">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Control Panel */}
        <div className="md:w-1/3 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
                <h3 className="text-xl font-bold text-white mb-2">Транспортный Уровень</h3>
                <p className="text-sm text-zinc-400 mb-6">
                    Настройка того, как данные перемещаются через враждебную сеть.
                </p>
                
                <div className="flex items-center justify-between bg-black p-4 rounded-lg border border-zinc-800 mb-4">
                    <span className="text-zinc-300 font-medium">Обфускация Протокола</span>
                    <button 
                        onClick={() => { setStealthMode(!stealthMode); setScanResult('IDLE'); }}
                        className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${stealthMode ? 'bg-emerald-500' : 'bg-zinc-700'}`}
                    >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${stealthMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Транспорт:</span>
                        <span className={stealthMode ? "text-emerald-400 font-mono" : "text-zinc-400 font-mono"}>
                            {stealthMode ? 'TLS 1.3 / XTLS-Reality' : 'Raw TCP / P2P'}
                        </span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Заголовок SNI:</span>
                        <span className={stealthMode ? "text-emerald-400 font-mono" : "text-zinc-500 font-mono"}>
                            {stealthMode ? 'www.microsoft.com' : '<empty>'}
                        </span>
                    </div>
                     <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Отпечаток (Fingerprint):</span>
                        <span className={stealthMode ? "text-emerald-400 font-mono" : "text-red-400 font-mono"}>
                            {stealthMode ? 'Chrome 118 (Win10)' : 'Unknown / Suspicious'}
                        </span>
                    </div>
                </div>
            </div>

            <button 
                onClick={runDPIScan}
                disabled={isScanning}
                className="mt-6 w-full py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center gap-2 transition-all"
            >
               {isScanning ? (
                   <span className="animate-pulse">Анализ пакетов...</span>
               ) : (
                   <>
                    <Search size={18} />
                    <span>Запустить DPI Проверку</span>
                   </>
               )}
            </button>
        </div>

        {/* Visualizer */}
        <div className="md:w-2/3 bg-black border border-zinc-800 rounded-xl overflow-hidden relative flex flex-col">
            <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-800 flex justify-between items-center">
                <span className="text-xs font-mono text-zinc-400">СЕТЕВОЙ ИНСПЕКТОР (ВИД ПРОВАЙДЕРА)</span>
                {scanResult === 'DETECTED' && <span className="text-xs font-bold text-red-500 px-2 py-1 bg-red-500/10 rounded">🚫 БЛОКИРОВКА</span>}
                {scanResult === 'PASSED' && <span className="text-xs font-bold text-emerald-500 px-2 py-1 bg-emerald-500/10 rounded">✅ РАЗРЕШЕНО</span>}
            </div>

            <div className="flex-1 p-8 relative flex flex-col justify-center items-center gap-8">
                {/* Connection Path */}
                <div className="w-full h-2 bg-zinc-800 rounded-full relative overflow-hidden">
                    <div className="absolute top-0 bottom-0 left-0 right-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)] animate-shimmer" />
                </div>

                {/* Packet Representation */}
                <div className="flex items-center gap-12 w-full justify-between px-12">
                     <div className="text-center">
                         <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center border-2 border-emerald-500 mx-auto mb-2">
                             <span className="font-mono font-bold">ВЫ</span>
                         </div>
                         <p className="text-xs text-zinc-500">192.168.1.5</p>
                     </div>

                     {/* The Packet */}
                     <div className="flex-1 flex justify-center">
                        <div className={`
                            relative px-6 py-4 rounded-lg border-2 shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all duration-500
                            ${stealthMode ? 'bg-zinc-900 border-emerald-500/50 w-64' : 'bg-red-900/20 border-red-500/50 w-48'}
                        `}>
                             {/* Label */}
                             <div className="absolute -top-3 left-4 bg-black px-2 text-xs font-mono text-zinc-400">
                                {stealthMode ? 'TLS ClientHello' : 'P2P Handshake'}
                             </div>

                             {stealthMode ? (
                                 <div className="space-y-2">
                                     <div className="flex items-center gap-2 text-xs text-zinc-300">
                                         <Lock size={12} className="text-emerald-500" />
                                         <span className="font-mono">ver: TLS 1.3</span>
                                     </div>
                                     <div className="flex items-center gap-2 text-xs text-zinc-300">
                                         <Globe size={12} className="text-blue-500" />
                                         <span className="font-mono">SNI: microsoft.com</span>
                                     </div>
                                     <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                                         <div className="h-full bg-emerald-500/50 w-2/3 animate-pulse"></div>
                                     </div>
                                 </div>
                             ) : (
                                <div className="space-y-2 opacity-80">
                                     <div className="flex items-center gap-2 text-xs text-red-300">
                                         <ShieldAlert size={12} />
                                         <span className="font-mono">Proto: UNKNOWN</span>
                                     </div>
                                     <div className="text-xs font-mono text-zinc-500 break-all">
                                         0x8f 0xa2 0x11...
                                     </div>
                                 </div>
                             )}
                        </div>
                     </div>

                     <div className="text-center">
                         <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center border-2 border-zinc-600 mx-auto mb-2">
                             <span className="font-mono font-bold">ПРОВАЙДЕР</span>
                         </div>
                         <p className="text-xs text-zinc-500">Deep Packet Insp.</p>
                     </div>
                </div>

                {/* Analysis Result Text */}
                {scanResult !== 'IDLE' && (
                    <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg border ${
                        scanResult === 'PASSED' 
                        ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-400' 
                        : 'bg-red-950/50 border-red-500/30 text-red-400'
                    }`}>
                        {scanResult === 'PASSED' 
                            ? "Классификация трафика: HTTPS (Доверенный). Пропуск."
                            : "Классификация трафика: Неизвестное шифрование. СБРОС."
                        }
                    </div>
                )}
            </div>
        </div>
      </div>
      
      {/* Configuration Viewer */}
      <div className="bg-black border border-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Конфигурация Реле (VLESS + Reality)</h3>
            <p className="text-sm text-zinc-400 mb-4">
                Этот JSON-конфигуратор (на стороне клиента) указывает приложению маршрутизировать трафик через реле, маскируясь под соединение с высокорепутационным доменом.
            </p>
            <div className="bg-zinc-900/50 p-4 rounded-lg overflow-x-auto">
                 <pre className="font-mono text-xs text-zinc-300">
                     {/* We import this from constants but for display purposes here */}
                 </pre>
            </div>
      </div>
    </div>
  );
};

export default StealthLab;