import React, { useState, useEffect, useRef } from 'react';
import { Fingerprint, Lock, RefreshCcw, Key, ShieldCheck, QrCode, Trash2, Send } from 'lucide-react';
import { ChatMessage, RatchetState } from '../types';

const generateHex = (len: number) => {
    return Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

const CryptoLab: React.FC = () => {
    // Identity State
    const [ghostId, setGhostId] = useState<string>('');
    const [privateKey, setPrivateKey] = useState<string>('');
    const [showPrivate, setShowPrivate] = useState(false);
    
    // Chat/Ratchet State
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [aliceState, setAliceState] = useState<RatchetState>({
        rootKey: generateHex(32),
        chainKey: generateHex(32),
        nextHeaderKey: generateHex(16)
    });

    const scrollRef = useRef<HTMLDivElement>(null);

    // Initial Identity Gen
    useEffect(() => {
        regenerateIdentity();
    }, []);

    // Auto scroll chat
    useEffect(() => {
        if(scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const regenerateIdentity = () => {
        setGhostId(`0x${generateHex(64)}`);
        setPrivateKey(generateHex(64));
    };

    const sendMessage = (sender: 'Alice' | 'Bob') => {
        if (!inputText.trim()) return;

        // Simulate Ratchet Step (KDF)
        const oldChain = aliceState.chainKey;
        const newMessageKey = generateHex(32); // Derived from Chain Key
        const newChainKey = generateHex(32);   // Next Chain Key
        
        // Sometimes rotate Root Key (simulate Diffie-Hellman Ratchet step)
        let newRootKey = aliceState.rootKey;
        let didRootRatchet = false;
        if (Math.random() > 0.6) {
            newRootKey = generateHex(32);
            didRootRatchet = true;
        }

        setAliceState({
            rootKey: newRootKey,
            chainKey: newChainKey,
            nextHeaderKey: generateHex(16)
        });

        const newMessage: ChatMessage = {
            id: Date.now(),
            sender,
            text: inputText,
            keyUsed: newMessageKey,
            encrypted: btoa(inputText).substring(0, 10) + "..." + generateHex(8)
        };

        setMessages(prev => [...prev, newMessage]);
        setInputText('');
    };

    return (
        <div className="h-full flex flex-col gap-6 p-2">
            
            {/* TOP ROW: IDENTITY */}
            <div className="flex flex-col md:flex-row gap-6 h-1/3 min-h-[250px]">
                {/* Identity Card */}
                <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                         <Fingerprint size={120} />
                    </div>
                    
                    <div className="flex items-start justify-between mb-6">
                         <div>
                             <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                 <ShieldCheck className="text-emerald-500" />
                                 Ghost Личность
                             </h3>
                             <p className="text-sm text-zinc-400">Ed25519 Подписи / X25519 Обмен ключами</p>
                         </div>
                         <button 
                            onClick={regenerateIdentity}
                            className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
                            title="Пересоздать Личность"
                         >
                            <RefreshCcw size={16} className="text-zinc-300" />
                         </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs uppercase font-bold text-zinc-500 tracking-wider">Публичный ID (GhostID)</label>
                            <div className="flex gap-4 mt-1">
                                <div className="bg-black p-3 rounded font-mono text-sm text-emerald-400 break-all border border-zinc-800 flex-1">
                                    {ghostId}
                                </div>
                                <div className="bg-white p-1 rounded w-[60px] h-[60px] shrink-0 flex items-center justify-center">
                                     <QrCode size={48} className="text-black" />
                                </div>
                            </div>
                        </div>

                        <div>
                             <label className="text-xs uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-2">
                                 Приватный Ключ 
                                 <button onClick={() => setShowPrivate(!showPrivate)} className="hover:text-zinc-300">
                                     {showPrivate ? <EyeOffIcon /> : <EyeIcon />}
                                 </button>
                             </label>
                             <div className="bg-zinc-950 p-2 rounded font-mono text-xs text-rose-400 border border-zinc-900 mt-1 truncate">
                                 {showPrivate ? privateKey : "••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••"}
                             </div>
                        </div>
                    </div>
                </div>

                {/* Ratchet Visualizer State */}
                <div className="flex-1 bg-black border border-zinc-800 rounded-xl p-6 flex flex-col justify-center relative">
                    <h3 className="text-sm font-bold text-zinc-400 absolute top-4 left-4">RATCHET СОСТОЯНИЕ (Устройство Alice)</h3>
                    
                    <div className="space-y-4">
                        <KeyRow label="ROOT KEY (KDF_RK)" value={aliceState.rootKey} color="text-yellow-400" icon={<Lock size={14}/>} />
                        <div className="flex justify-center -my-2">
                            <div className="h-4 w-0.5 bg-zinc-700"></div>
                        </div>
                        <KeyRow label="CHAIN KEY (KDF_CK)" value={aliceState.chainKey} color="text-blue-400" icon={<Key size={14}/>} />
                        <div className="flex justify-center -my-2">
                            <div className="h-4 w-0.5 bg-zinc-700"></div>
                        </div>
                        <KeyRow label="MESSAGE KEY" value="Выводится для сообщения..." color="text-emerald-400" icon={<Send size={14}/>} isPlaceholder />
                    </div>

                    <div className="mt-6 p-3 bg-zinc-900/50 rounded border border-dashed border-zinc-800 text-xs text-zinc-500 text-center">
                        Каждое сообщение вызывает <b>KDF Шаг</b>. Старые ключи удаляются (PFS).
                    </div>
                </div>
            </div>

            {/* BOTTOM ROW: CHAT SIMULATOR */}
            <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col overflow-hidden">
                <div className="bg-zinc-950 p-3 border-b border-zinc-800 flex justify-between items-center">
                    <span className="text-sm font-bold text-zinc-300 flex items-center gap-2">
                        <Lock size={14} className="text-emerald-500" />
                        Защищенная Сессия: Alice и Bob
                    </span>
                    <button 
                        onClick={() => setMessages([])} 
                        className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                        <Trash2 size={12} /> Очистить Чат
                    </button>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col border-r border-zinc-800">
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-2">
                                    <Lock size={32} className="opacity-20" />
                                    <p className="text-sm">Сообщения зашифрованы сквозным шифрованием.</p>
                                    <p className="text-xs opacity-50">Никто снаружи не может прочитать их.</p>
                                </div>
                            )}
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex flex-col max-w-[80%] ${msg.sender === 'Alice' ? 'self-end items-end' : 'self-start items-start'} mb-2`}>
                                    <div className={`px-4 py-2 rounded-2xl text-sm ${
                                        msg.sender === 'Alice' 
                                        ? 'bg-emerald-600 text-white rounded-br-none' 
                                        : 'bg-zinc-700 text-zinc-200 rounded-bl-none'
                                    }`}>
                                        {msg.text}
                                    </div>
                                    <div className="text-[10px] text-zinc-500 mt-1 font-mono flex items-center gap-1">
                                        <Key size={10} /> {msg.keyUsed.substring(0,8)}... (Удален)
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex gap-2">
                            <input 
                                type="text" 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && sendMessage('Alice')}
                                placeholder="Введите защищенное сообщение..."
                                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                            />
                            <button 
                                onClick={() => sendMessage('Alice')}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Отпр.
                            </button>
                             <button 
                                onClick={() => { setInputText("Привет от Боба!"); setTimeout(() => sendMessage('Bob'), 100); }}
                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Боб
                            </button>
                        </div>
                    </div>

                    {/* Technical Inspector (Right Side) */}
                    <div className="w-[300px] bg-black p-4 overflow-y-auto hidden md:block">
                        <h4 className="text-xs font-bold text-zinc-500 mb-4 uppercase tracking-wider">Инспектор Пакетов</h4>
                        <div className="space-y-3">
                            {messages.slice().reverse().map((msg) => (
                                <div key={msg.id} className="bg-zinc-900 border border-zinc-800 rounded p-3 text-xs font-mono">
                                    <div className="flex justify-between mb-1">
                                        <span className={msg.sender === 'Alice' ? 'text-emerald-400' : 'text-blue-400'}>{msg.sender}</span>
                                        <span className="text-zinc-600">{new Date(msg.id).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="text-zinc-500 mb-1">Нагрузка (Зашифр.):</div>
                                    <div className="break-all text-yellow-500/80 mb-2">{msg.encrypted}</div>
                                    <div className="h-px bg-zinc-800 my-2"></div>
                                    <div className="flex justify-between items-center text-zinc-400">
                                        <span>ID Ключа:</span>
                                        <span>{msg.keyUsed.substring(0,6)}</span>
                                    </div>
                                </div>
                            ))}
                             {messages.length === 0 && <span className="text-zinc-600 text-xs italic">Ожидание трафика...</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-components for CryptoLab
const KeyRow = ({ label, value, color, icon, isPlaceholder }: any) => (
    <div className="flex items-center justify-between bg-zinc-900/50 p-3 rounded border border-zinc-800">
        <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
            {icon} {label}
        </div>
        <div className={`font-mono text-xs ${color} truncate max-w-[150px] ${isPlaceholder ? 'italic opacity-50' : ''}`}>
            {value}
        </div>
    </div>
);

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);

const EyeOffIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
);

export default CryptoLab;