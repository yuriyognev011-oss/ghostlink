import React from 'react';
import { Palette, Copy, Sparkles, Hexagon } from 'lucide-react';

const BrandingLab: React.FC = () => {
    
    const names = [
        { name: "Aether", tag: "Невидимая среда.", desc: "Классическое, стихийное, подразумевает вездесущность без сущности." },
        { name: "Nodus", tag: "Точка соединения.", desc: "Латынь для 'Узел'. Подчеркивает mesh структуру." },
        { name: "VoidChat", tag: "Взгляни в бездну.", desc: "Агрессивный, киберпанк, подразумевает нулевое разглашение/пустоту." },
        { name: "WhisperNet", tag: "Ниже уровня шума.", desc: "Мягче, подразумевает секретность и уклонение от обнаружения." },
        { name: "ZeroLink", tag: "Ноль доверия. Ноль следов.", desc: "Технический, точный, подчеркивает модель безопасности." },
    ];

    const prompt = "Logotype design for a secure messenger called 'GhostLink'. Minimalist, Cyberpunk aesthetic. The icon should be a stylized abstract ghost shape merging with a digital circuit node. Neon Emerald Green and Dark Grey color palette. Vector style, flat design, clean lines. Black background. --v 6.0";

    return (
        <div className="h-full flex flex-col gap-6 max-w-6xl mx-auto p-2">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Айдентика и Брендинг</h2>
                    <p className="text-zinc-400">Позиционирование на рынке для децентрализованной эпохи.</p>
                </div>
                <div className="bg-zinc-900 p-3 rounded-full border border-zinc-800">
                    <Palette size={24} className="text-emerald-500" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-y-auto">
                
                {/* Naming Column */}
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Варианты Названий</h3>
                    {names.map((n, idx) => (
                        <div key={idx} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl hover:border-emerald-500/50 transition-colors cursor-pointer group">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">{n.name}</span>
                                <span className="text-xs font-mono text-zinc-600 border border-zinc-800 px-2 py-0.5 rounded">v1.0</span>
                            </div>
                            <div className="text-xs text-emerald-500 font-mono mb-2">{n.tag}</div>
                            <div className="text-xs text-zinc-400 leading-relaxed">{n.desc}</div>
                        </div>
                    ))}
                </div>

                {/* Logo Gen Column */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-black border border-zinc-800 rounded-xl p-6 flex-1 flex flex-col justify-center items-center text-center relative overflow-hidden">
                        {/* Placeholder Visual */}
                        <div className="relative mb-8">
                             <div className="absolute inset-0 bg-emerald-500 blur-[80px] opacity-20 rounded-full"></div>
                             <Hexagon size={120} className="text-zinc-800 relative z-10" strokeWidth={1} />
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                                 <Sparkles size={48} className="text-emerald-400" />
                             </div>
                        </div>
                        <h3 className="text-4xl font-black text-white tracking-tighter mb-2">GHOSTLINK</h3>
                        <p className="text-zinc-500 font-mono text-sm tracking-[0.3em] uppercase">Защищенный Mesh Протокол</p>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-4">
                             <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                                 <Sparkles size={16} className="text-purple-500" />
                                 Промпт Midjourney
                             </h3>
                             <button 
                                onClick={() => navigator.clipboard.writeText(prompt)}
                                className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors"
                             >
                                 <Copy size={12} /> Скопировать
                             </button>
                        </div>
                        <div className="bg-black p-4 rounded-lg font-mono text-sm text-zinc-300 border border-zinc-800 leading-relaxed">
                            {prompt}
                        </div>
                        <p className="text-xs text-zinc-500 mt-3">
                            Вставьте это в Midjourney, DALL-E 3 или Stable Diffusion, чтобы сгенерировать концепты иконки приложения.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default BrandingLab;