import React, { useState, useEffect, useRef } from 'react';
import { Wifi, WifiOff, Bluetooth, Send, User } from 'lucide-react';

interface GridNode {
    id: number;
    x: number;
    y: number;
    hasInternet: boolean;
    isSender: boolean;
    isReceiver: boolean;
    holdingPacket: boolean;
    neighbors: number[];
}

const MeshLab: React.FC = () => {
    const [internetActive, setInternetActive] = useState(true);
    const [nodes, setNodes] = useState<GridNode[]>([]);
    const [packetPath, setPacketPath] = useState<number[]>([]);
    const [animating, setAnimating] = useState(false);

    // Initialize Grid
    useEffect(() => {
        const rows = 5;
        const cols = 6;
        const newNodes: GridNode[] = [];
        
        for(let r=0; r<rows; r++) {
            for(let c=0; c<cols; c++) {
                const id = r * cols + c;
                newNodes.push({
                    id,
                    x: c, 
                    y: r,
                    hasInternet: Math.random() > 0.7, // Random internet spots
                    isSender: id === 0,
                    isReceiver: id === (rows*cols)-1,
                    holdingPacket: id === 0,
                    neighbors: []
                });
            }
        }
        
        // Calculate neighbors (Up, Down, Left, Right)
        newNodes.forEach(node => {
            const potential = [node.id - 1, node.id + 1, node.id - cols, node.id + cols];
            node.neighbors = potential.filter(nId => {
                const neighbor = newNodes[nId];
                if(!neighbor) return false;
                // Prevent wrapping logic errors for simple grid
                if (Math.abs((node.id % cols) - (nId % cols)) > 1) return false; 
                return true;
            });
        });

        setNodes(newNodes);
    }, []);

    const sendPacket = () => {
        if (animating) return;
        setAnimating(true);
        setPacketPath([]);

        // BFS to find path
        const startNode = nodes.find(n => n.isSender);
        const endNode = nodes.find(n => n.isReceiver);
        if (!startNode || !endNode) return;

        // If Internet is ON, go direct (Simulated)
        if (internetActive) {
            setPacketPath([startNode.id, endNode.id]);
            setTimeout(() => setAnimating(false), 1000);
            return;
        }

        // If Internet OFF, use Hop-by-Hop (BFS)
        const queue: number[][] = [[startNode.id]];
        const visited = new Set<number>();
        let foundPath: number[] = [];

        while (queue.length > 0) {
            const path = queue.shift()!;
            const currId = path[path.length - 1];

            if (currId === endNode.id) {
                foundPath = path;
                break;
            }

            if (!visited.has(currId)) {
                visited.add(currId);
                const currNode = nodes[currId];
                for (const neighborId of currNode.neighbors) {
                    queue.push([...path, neighborId]);
                }
            }
        }

        if (foundPath.length > 0) {
            // Animate step by step
            let step = 0;
            const interval = setInterval(() => {
                if (step >= foundPath.length) {
                    clearInterval(interval);
                    setAnimating(false);
                } else {
                    setPacketPath(prev => [...prev, foundPath[step]]);
                    step++;
                }
            }, 300);
        } else {
            alert("Маршрут в mesh-сети не найден!");
            setAnimating(false);
        }
    };

    return (
        <div className="h-full flex flex-col gap-6 p-2">
            <div className="flex justify-between items-start bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                <div>
                    <h3 className="text-xl font-bold text-white mb-2">Офлайн Mesh Симуляция</h3>
                    <p className="text-sm text-zinc-400 max-w-lg">
                        Симуляция сценария "Отключение Интернета". Когда интернет пропадает, устройства GhostLink автоматически находят соседей через Bluetooth LE и Wi-Fi Direct для маршрутизации сообщений по цепочке (hop-by-hop).
                    </p>
                </div>
                
                <div className="flex flex-col items-end gap-3">
                    <button 
                        onClick={() => setInternetActive(!internetActive)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                            internetActive 
                            ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' 
                            : 'bg-red-900/30 border-red-500 text-red-400'
                        }`}
                    >
                        {internetActive ? <Wifi size={18} /> : <WifiOff size={18} />}
                        {internetActive ? "ИНТЕРНЕТ: ЕСТЬ" : "ИНТЕРНЕТ: ОТКЛЮЧЕН"}
                    </button>
                     <div className="text-xs text-zinc-500 font-mono">
                        ПРОТОКОЛ: {internetActive ? "HTTPS/WSS (Direct)" : "BLE/WIFI-DIRECT (Mesh)"}
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-black border border-zinc-800 rounded-xl relative overflow-hidden flex items-center justify-center">
                 {/* Grid Rendering */}
                 <div className="grid grid-cols-6 gap-8 relative z-10">
                     {nodes.map(node => {
                         const isPath = packetPath.includes(node.id);
                         const isCurrent = packetPath[packetPath.length - 1] === node.id;
                         return (
                             <div key={node.id} className="relative group">
                                 {/* Connection Lines (Right and Down only to avoid doubles) */}
                                 {node.neighbors.includes(node.id + 1) && (node.id + 1) % 6 !== 0 && (
                                     <div className={`absolute top-1/2 left-full w-8 h-0.5 -translate-y-1/2 transition-colors duration-500 ${
                                         !internetActive ? 'bg-zinc-700' : 'bg-transparent'
                                     }`} />
                                 )}
                                 {node.neighbors.includes(node.id + 6) && (
                                     <div className={`absolute top-full left-1/2 h-8 w-0.5 -translate-x-1/2 transition-colors duration-500 ${
                                          !internetActive ? 'bg-zinc-700' : 'bg-transparent'
                                     }`} />
                                 )}

                                 <div 
                                    className={`
                                        w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative z-20
                                        ${node.isSender ? 'bg-emerald-900/50 border-emerald-500' : 
                                          node.isReceiver ? 'bg-purple-900/50 border-purple-500' : 
                                          'bg-zinc-900 border-zinc-700'}
                                        ${isCurrent ? 'scale-125 shadow-[0_0_15px_rgba(16,185,129,0.5)] bg-emerald-500 border-white text-black' : ''}
                                    `}
                                 >
                                     {node.isSender ? <span className="font-bold text-xs">A</span> : 
                                      node.isReceiver ? <span className="font-bold text-xs">B</span> : 
                                      <User size={16} className={isCurrent ? "text-black" : "text-zinc-600"} />}
                                     
                                     {/* Bluetooth Icon Badge */}
                                     {!internetActive && (
                                         <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-0.5">
                                             <Bluetooth size={8} className="text-white" />
                                         </div>
                                     )}
                                 </div>
                             </div>
                         )
                     })}
                 </div>

                 {/* Controls */}
                 <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                     <button 
                        onClick={sendPacket}
                        disabled={animating}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                     >
                         <Send size={18} />
                         ОТПРАВИТЬ (Alice → Bob)
                     </button>
                 </div>
            </div>
        </div>
    );
};

export default MeshLab;