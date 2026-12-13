import React, { useState, useEffect, useRef } from 'react';
import { 
    Signal, Wifi, Battery, Search, MoreVertical, Send, Mic, 
    ArrowLeft, ShieldAlert, Fingerprint, QrCode, Lock, 
    MessageSquare, Settings as SettingsIcon, Eye, EyeOff, Trash2,
    Check, CheckCheck, Plus, User, AlertTriangle, Video, Phone, PhoneOff, MicOff, Camera,
    CircleDashed, PlusCircle, X, Image as ImageIcon, Type, Palette, Play, Pause, StopCircle,
    Bell, Clock, Shield, ChevronRight, Ban, Flag, MapPin, Navigation, Crosshair, Layers
} from 'lucide-react';

type Screen = 'LOGIN' | 'HOME' | 'CHAT_DETAIL' | 'SETTINGS' | 'PANIC' | 'VIDEO_CALL' | 'CREATE_STATUS' | 'VIEW_STATUS' | 'CONTACT_INFO' | 'LOCATION_VIEW';
type HomeTab = 'CHATS' | 'STATUS' | 'CALLS';

interface Message {
    id: number;
    text?: string;
    type: 'text' | 'audio' | 'video';
    duration?: string;
    sender: 'me' | 'them';
    time: string;
    status: 'sent' | 'delivered' | 'read';
    isPlaying?: boolean; // For simulation
}

interface Chat {
    id: number;
    name: string;
    lastMsg: string;
    time: string;
    unread: number;
    avatar: string;
}

interface StatusItem {
    id: number;
    author: string;
    text: string;
    time: string;
    color: string;
    viewed: boolean;
    isMe: boolean;
}

const MobileDemo: React.FC = () => {
    const [screen, setScreen] = useState<Screen>('LOGIN');
    const [activeTab, setActiveTab] = useState<HomeTab>('CHATS');
    const [wiped, setWiped] = useState(false);
    const [identity, setIdentity] = useState<string | null>(null);
    const [stealthMode, setStealthMode] = useState(false);
    
    // Chat State
    const [inputText, setInputText] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Привет, связь безопасна?", type: 'text', sender: 'them', time: '10:00', status: 'read' },
        { id: 2, text: "Да, ключи double ratchet обновлены.", type: 'text', sender: 'me', time: '10:02', status: 'read' },
        { id: 3, text: "Отлично. Интернет здесь отключен.", type: 'text', sender: 'them', time: '10:05', status: 'read' }
    ]);
    const chatBodyRef = useRef<HTMLDivElement>(null);

    // Call State
    const [callDuration, setCallDuration] = useState(0);
    const [callStatus, setCallStatus] = useState<'CONNECTING' | 'SECURE_HANDSHAKE' | 'CONNECTED'>('CONNECTING');

    // Status State
    const [statusText, setStatusText] = useState('');
    const [viewingStatus, setViewingStatus] = useState<StatusItem | null>(null);
    const [statuses, setStatuses] = useState<StatusItem[]>([
        { id: 1, author: 'Alice (Журналист)', text: 'Связь в секторе 4 нестабильна. Используем mesh-реле.', time: '10 мин назад', color: 'bg-purple-900', viewed: false, isMe: false },
        { id: 2, author: 'Mesh Группа', text: 'Обновление ключей в 12:00. Всем быть онлайн.', time: '1 ч назад', color: 'bg-blue-900', viewed: true, isMe: false },
    ]);

    const chats: Chat[] = [
        { id: 1, name: 'Alice (Журналист)', lastMsg: 'Отлично. Интернет здесь отключен.', time: '10:05', unread: 0, avatar: 'A' },
        { id: 2, name: 'Mesh Группа Альфа', lastMsg: 'Реле узел #4 активен.', time: '09:42', unread: 3, avatar: 'M' },
        { id: 3, name: 'Ghost ID #9921', lastMsg: 'Требуется подтверждение ключа.', time: 'Вчера', unread: 0, avatar: 'G' },
    ];

    useEffect(() => {
        if(chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, screen, isRecording]);

    // Call Timer Logic
    useEffect(() => {
        let interval: any;
        if (screen === 'VIDEO_CALL') {
            setCallStatus('CONNECTING');
            setCallDuration(0);
            
            // Simulate Connection Steps
            setTimeout(() => setCallStatus('SECURE_HANDSHAKE'), 1500);
            setTimeout(() => {
                setCallStatus('CONNECTED');
                interval = setInterval(() => {
                    setCallDuration(prev => prev + 1);
                }, 1000);
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [screen]);

    // Recording Timer Logic
    useEffect(() => {
        let interval: any;
        if (isRecording) {
            interval = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } else {
            setRecordingTime(0);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    // Status View Timer
    useEffect(() => {
        let timer: any;
        if (screen === 'VIEW_STATUS' && viewingStatus) {
            timer = setTimeout(() => {
                setScreen('HOME');
                setViewingStatus(null);
                // Mark as viewed
                setStatuses(prev => prev.map(s => s.id === viewingStatus.id ? {...s, viewed: true} : s));
            }, 3000); // 3 seconds per status
        }
        return () => clearTimeout(timer);
    }, [screen, viewingStatus]);

    const formatDuration = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleLogin = () => {
        // Simulate Key Generation
        setTimeout(() => {
            setIdentity("0x7f...3a9");
            setScreen('HOME');
        }, 1500);
    };

    const handleSendText = () => {
        if(!inputText.trim()) return;
        const newMsg: Message = {
            id: Date.now(),
            text: inputText,
            type: 'text',
            sender: 'me',
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            status: 'sent'
        };
        addMessage(newMsg);
        setInputText('');
    };

    const handleSendAudio = () => {
        const newMsg: Message = {
            id: Date.now(),
            type: 'audio',
            duration: formatDuration(recordingTime),
            sender: 'me',
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            status: 'sent',
            isPlaying: false
        };
        addMessage(newMsg);
        setIsRecording(false);
    };

    const addMessage = (msg: Message) => {
        setMessages(prev => [...prev, msg]);
        // Simulate delivery/read status updates
        setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === msg.id ? {...m, status: 'delivered'} : m));
        }, 1000);
        setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === msg.id ? {...m, status: 'read'} : m));
        }, 2500);
    };

    const togglePlayAudio = (id: number) => {
        setMessages(prev => prev.map(m => 
            m.id === id ? { ...m, isPlaying: !m.isPlaying } : { ...m, isPlaying: false }
        ));
    };

    const postStatus = () => {
        if(!statusText.trim()) return;
        const newStatus: StatusItem = {
            id: Date.now(),
            author: 'Вы',
            text: statusText,
            time: 'Только что',
            color: 'bg-emerald-900',
            viewed: false,
            isMe: true
        };
        setStatuses([newStatus, ...statuses]);
        setStatusText('');
        setScreen('HOME');
        setActiveTab('STATUS');
    };

    const triggerPanic = () => {
        setScreen('PANIC');
        setTimeout(() => {
            setWiped(true);
            setScreen('LOGIN');
            setIdentity(null);
            setMessages([]);
            setStatuses([]);
        }, 3000);
    };

    if (wiped) {
        return (
            <div className="h-full flex items-center justify-center p-4">
                <div className="w-[360px] h-[720px] bg-black border-4 border-zinc-800 rounded-[3rem] flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden shadow-2xl">
                     <AlertTriangle size={64} className="mb-4 opacity-50" />
                     <h2 className="text-xl font-mono">НЕТ ДАННЫХ</h2>
                     <p className="text-xs text-center px-8 mt-2">Раздел памяти отформатирован. Слоты ключей перезаписаны 7 раз.</p>
                     <button 
                        onClick={() => setWiped(false)}
                        className="mt-12 text-zinc-800 hover:text-zinc-600 text-xs uppercase"
                     >
                         (Система: Восстановить прошивку)
                     </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex gap-8 p-4 justify-center items-center bg-zinc-950/50">
            
            {/* PHONE FRAME */}
            <div className="w-[360px] h-[720px] bg-black border-8 border-zinc-900 rounded-[3rem] relative shadow-2xl flex flex-col overflow-hidden ring-1 ring-zinc-800 select-none">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-zinc-900 rounded-b-xl z-50"></div>
                
                {/* Status Bar */}
                <div className="h-10 bg-[#121b22] flex justify-between items-center px-6 pt-2 text-xs text-white z-40">
                    <span>12:42</span>
                    <div className="flex gap-1.5">
                        <Signal size={14} />
                        <Wifi size={14} />
                        <Battery size={14} />
                    </div>
                </div>

                {/* APP CONTENT */}
                <div className="flex-1 bg-[#121b22] text-[#e9edef] overflow-hidden flex flex-col relative">
                    
                    {/* === LOGIN SCREEN === */}
                    {screen === 'LOGIN' && (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#121b22]">
                            <div className="w-24 h-24 bg-[#00a884] rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,168,132,0.3)]">
                                <Lock size={48} className="text-[#121b22]" />
                            </div>
                            <h1 className="text-2xl font-bold mb-2">GhostLink</h1>
                            <p className="text-zinc-400 text-sm mb-12">
                                Децентрализовано. Анонимно.<br/>Без номера телефона.
                            </p>

                            <button 
                                onClick={handleLogin}
                                className="w-full bg-[#00a884] hover:bg-[#008f6f] text-[#121b22] font-bold py-4 rounded-full flex items-center justify-center gap-3 transition-transform active:scale-95 mb-4"
                            >
                                <Fingerprint size={20} />
                                Создать Новую Личность
                            </button>

                            <button 
                                onClick={handleLogin}
                                className="w-full bg-transparent border border-[#00a884] text-[#00a884] font-bold py-4 rounded-full flex items-center justify-center gap-3 transition-colors hover:bg-[#00a884]/10"
                            >
                                <QrCode size={20} />
                                Войти через QR
                            </button>
                        </div>
                    )}

                    {/* === HOME (CHATS / STATUS / CALLS) === */}
                    {screen === 'HOME' && (
                        <>
                            {/* Header */}
                            <div className="bg-[#1f2c34] shadow-md z-10 flex flex-col">
                                <div className="px-4 py-3 flex justify-between items-center">
                                    <span className="font-bold text-xl text-zinc-300">GhostLink</span>
                                    <div className="flex gap-5 text-zinc-400">
                                        {activeTab === 'STATUS' ? (
                                             <button onClick={() => setScreen('CREATE_STATUS')}><Camera size={20} /></button>
                                        ) : (
                                            <Search size={20} />
                                        )}
                                        <button onClick={() => setScreen('SETTINGS')}><MoreVertical size={20} /></button>
                                    </div>
                                </div>
                                {/* Tabs */}
                                <div className="flex text-zinc-400 font-bold text-sm uppercase">
                                    <button 
                                        onClick={() => setActiveTab('CHATS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'CHATS' ? 'text-[#00a884] border-[#00a884]' : 'border-transparent hover:bg-[#202c33]'}`}
                                    >
                                        Чаты
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('STATUS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'STATUS' ? 'text-[#00a884] border-[#00a884]' : 'border-transparent hover:bg-[#202c33]'}`}
                                    >
                                        Статус
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('CALLS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'CALLS' ? 'text-[#00a884] border-[#00a884]' : 'border-transparent hover:bg-[#202c33]'}`}
                                    >
                                        Звонки
                                    </button>
                                </div>
                            </div>
                            
                            {/* --- CHATS TAB --- */}
                            {activeTab === 'CHATS' && (
                                <div className="flex-1 overflow-y-auto relative">
                                    {chats.map((chat) => (
                                        <div key={chat.id} onClick={() => setScreen('CHAT_DETAIL')} className="flex gap-3 px-4 py-3 hover:bg-[#202c33] cursor-pointer transition-colors active:bg-[#202c33]/50">
                                            <div className="w-12 h-12 bg-zinc-600 rounded-full flex items-center justify-center text-zinc-300 font-bold text-lg relative">
                                                {chat.avatar}
                                                {chat.id === 2 && <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#121b22]"></div>}
                                            </div>
                                            <div className="flex-1 border-b border-zinc-800 pb-3">
                                                <div className="flex justify-between mb-1">
                                                    <span className="font-bold text-zinc-200">{chat.name}</span>
                                                    <span className={`text-xs ${chat.unread > 0 ? 'text-[#00a884]' : 'text-zinc-500'}`}>{chat.time}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-zinc-400 truncate w-48">
                                                        {chat.lastMsg}
                                                    </span>
                                                    {chat.unread > 0 && (
                                                        <div className="w-5 h-5 bg-[#00a884] rounded-full flex items-center justify-center text-[10px] text-[#121b22] font-bold">
                                                            {chat.unread}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="p-4 text-center text-xs text-zinc-600 mt-4 flex items-center justify-center gap-2">
                                        <Lock size={10} /> Сквозное шифрование
                                    </div>
                                    
                                    {/* FAB: New Chat */}
                                    <div className="absolute bottom-6 right-6">
                                        <div className="w-14 h-14 bg-[#00a884] rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:bg-[#008f6f] transition-colors">
                                            <MessageSquare className="text-[#121b22]" size={24} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* --- STATUS TAB --- */}
                            {activeTab === 'STATUS' && (
                                <div className="flex-1 overflow-y-auto relative">
                                    {/* My Status */}
                                    <div className="flex gap-3 px-4 py-4 cursor-pointer hover:bg-[#202c33]" onClick={() => setScreen('CREATE_STATUS')}>
                                        <div className="relative">
                                            <div className="w-12 h-12 bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400">
                                                <User size={24} />
                                            </div>
                                            <div className="absolute bottom-0 right-0 bg-[#00a884] rounded-full border-2 border-[#121b22] p-0.5">
                                                <Plus size={12} className="text-white" />
                                            </div>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center">
                                            <span className="font-bold text-zinc-200">Мой статус</span>
                                            <span className="text-sm text-zinc-500">Нажмите, чтобы обновить</span>
                                        </div>
                                    </div>

                                    <div className="px-4 py-2 text-xs font-bold text-zinc-500 uppercase">Недавние обновления</div>

                                    {/* Other Statuses */}
                                    {statuses.map(status => (
                                        <div 
                                            key={status.id} 
                                            onClick={() => { setViewingStatus(status); setScreen('VIEW_STATUS'); }}
                                            className="flex gap-3 px-4 py-3 cursor-pointer hover:bg-[#202c33]"
                                        >
                                            <div className={`w-12 h-12 rounded-full p-[2px] ${status.viewed ? 'bg-zinc-600' : 'bg-[#00a884]'}`}>
                                                <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center border-2 border-[#121b22]">
                                                    <span className="font-bold text-zinc-400">{status.author[0]}</span>
                                                </div>
                                            </div>
                                            <div className="flex-1 border-b border-zinc-800 pb-3 flex flex-col justify-center">
                                                <span className="font-bold text-zinc-200">{status.author} {status.isMe && '(Вы)'}</span>
                                                <span className="text-sm text-zinc-500">{status.time}</span>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="p-8 text-center text-xs text-zinc-600">
                                        <div className="flex justify-center mb-2"><Lock size={12}/></div>
                                        Ваши обновления статуса защищены сквозным шифрованием. Они исчезнут через 24 часа.
                                    </div>

                                    {/* FAB: New Status (Text) */}
                                    <div className="absolute bottom-6 right-6 flex flex-col gap-4">
                                        <div onClick={() => setScreen('CREATE_STATUS')} className="w-10 h-10 bg-zinc-700 rounded-xl flex items-center justify-center shadow-lg cursor-pointer hover:bg-zinc-600 transition-colors">
                                            <Type className="text-white" size={20} />
                                        </div>
                                        <div onClick={() => setScreen('CREATE_STATUS')} className="w-14 h-14 bg-[#00a884] rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:bg-[#008f6f] transition-colors">
                                            <Camera className="text-[#121b22]" size={24} />
                                        </div>
                                    </div>
                                </div>
                            )}

                             {/* --- CALLS TAB (Placeholder) --- */}
                             {activeTab === 'CALLS' && (
                                <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
                                    <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                                        <PhoneOff size={32} />
                                    </div>
                                    <h3 className="text-lg font-bold text-zinc-300 mb-2">Нет недавних звонков</h3>
                                    <p className="text-sm">Звонки в GhostLink используют P2P соединение без метаданных сервера.</p>
                                </div>
                             )}
                        </>
                    )}

                    {/* === CREATE STATUS SCREEN === */}
                    {screen === 'CREATE_STATUS' && (
                        <div className="absolute inset-0 z-50 bg-[#2e1a47] flex flex-col">
                            <div className="flex-1 flex items-center justify-center p-8">
                                <textarea
                                    autoFocus
                                    maxLength={200}
                                    placeholder="Введите статус..."
                                    value={statusText}
                                    onChange={(e) => setStatusText(e.target.value)}
                                    className="w-full bg-transparent text-center text-white text-2xl placeholder-white/50 focus:outline-none resize-none font-medium"
                                    rows={5}
                                />
                            </div>
                            <div className="bg-black/20 p-4 flex justify-between items-center">
                                <div className="flex gap-4">
                                    <div className="p-2 rounded-full hover:bg-white/10 cursor-pointer"><SettingsIcon size={24} /></div>
                                    <div className="p-2 rounded-full hover:bg-white/10 cursor-pointer"><Type size={24} /></div>
                                    <div className="p-2 rounded-full hover:bg-white/10 cursor-pointer"><Palette size={24} /></div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs font-mono opacity-70">{statusText.length}/200</span>
                                    <button 
                                        onClick={postStatus}
                                        className="w-12 h-12 bg-[#00a884] rounded-full flex items-center justify-center shadow-lg"
                                    >
                                        <Send size={24} className="text-white ml-1" />
                                    </button>
                                </div>
                            </div>
                            <button 
                                onClick={() => setScreen('HOME')}
                                className="absolute top-4 left-4 p-2 bg-black/20 rounded-full text-white"
                            >
                                <X size={24} />
                            </button>
                        </div>
                    )}

                    {/* === VIEW STATUS SCREEN === */}
                    {screen === 'VIEW_STATUS' && viewingStatus && (
                        <div className={`absolute inset-0 z-50 ${viewingStatus.color} flex flex-col`}>
                            {/* Progress Bar */}
                            <div className="h-1 bg-white/20 mt-2 mx-2 rounded-full overflow-hidden">
                                <div className="h-full bg-white animate-[width_3s_linear_forwards] w-0"></div>
                            </div>
                            
                            {/* Header */}
                            <div className="flex items-center gap-3 p-4 mt-2">
                                <button onClick={() => setScreen('HOME')}><ArrowLeft className="text-white" size={24}/></button>
                                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/20 flex items-center justify-center font-bold text-white">
                                    {viewingStatus.author[0]}
                                </div>
                                <div>
                                    <div className="text-white font-bold text-sm">{viewingStatus.author}</div>
                                    <div className="text-white/60 text-xs">{viewingStatus.time}</div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 flex items-center justify-center p-8 text-center">
                                <span className="text-2xl text-white font-medium leading-relaxed">
                                    {viewingStatus.text}
                                </span>
                            </div>

                            {/* Reply Input */}
                            <div className="p-4 flex flex-col items-center gap-2 mb-4">
                                <div className="text-white/50 text-xs flex items-center gap-1 mb-2">
                                    <Lock size={10} />
                                    Защищено сквозным шифрованием
                                </div>
                                <div className="w-full flex gap-2">
                                    <div className="flex-1 bg-black/20 rounded-full h-10 border border-white/20 flex items-center px-4">
                                        <span className="text-white/50 text-sm">Ответить...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === CHAT DETAIL SCREEN === */}
                    {screen === 'CHAT_DETAIL' && (
                        <>
                            {/* Header */}
                             <div className="bg-[#1f2c34] p-2 flex items-center gap-2 shadow-sm z-10">
                                <button onClick={() => setScreen('HOME')} className="p-1 rounded-full hover:bg-zinc-700/50">
                                    <ArrowLeft size={22} className="text-zinc-300" />
                                </button>
                                <div onClick={() => setScreen('CONTACT_INFO')} className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors">
                                    <div className="w-9 h-9 bg-zinc-600 rounded-full flex items-center justify-center text-sm font-bold">A</div>
                                    <div>
                                        <h4 className="font-bold text-base leading-tight">Alice (Журналист)</h4>
                                        <p className="text-[11px] text-zinc-400">Онлайн через Mesh Реле</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 text-zinc-400 pr-2 items-center">
                                    <button 
                                        onClick={() => setScreen('VIDEO_CALL')}
                                        className="hover:text-emerald-400 transition-colors"
                                    >
                                        <Video size={22} />
                                    </button>
                                    <button className="hover:text-emerald-400 transition-colors">
                                        <Phone size={20} />
                                    </button>
                                    <MoreVertical size={20} />
                                </div>
                            </div>
                            
                            {/* Messages Area */}
                            <div 
                                className="flex-1 p-3 space-y-2 overflow-y-auto bg-[#0b141a]" 
                                ref={chatBodyRef}
                                style={{backgroundImage: 'radial-gradient(#ffffff08 1px, transparent 1px)', backgroundSize: '20px 20px'}}
                            >
                                 <div className="bg-[#1f2c34]/80 p-2 rounded-lg text-xs text-center text-yellow-500/80 mb-4 border border-yellow-500/20 mx-4">
                                     <Lock size={10} className="inline mr-1" />
                                     Сообщения зашифрованы. Никто, даже GhostLink, не может их прочитать.
                                 </div>

                                 {messages.map(msg => (
                                     <div key={msg.id} className={`flex flex-col max-w-[80%] ${msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'} mb-1`}>
                                         <div className={`px-3 py-1.5 rounded-lg text-sm shadow-sm relative min-w-[100px] ${
                                             msg.sender === 'me' 
                                             ? 'bg-[#005c4b] text-white rounded-tr-none' 
                                             : 'bg-[#202c33] text-zinc-200 rounded-tl-none'
                                         }`}>
                                             {msg.type === 'text' && msg.text}
                                             
                                             {/* Audio Message UI */}
                                             {msg.type === 'audio' && (
                                                 <div className="flex items-center gap-3 pr-2 py-1">
                                                     <div className="relative">
                                                         <button 
                                                             onClick={() => togglePlayAudio(msg.id)}
                                                             className="w-10 h-10 rounded-full bg-zinc-800/20 flex items-center justify-center hover:bg-zinc-800/40 transition-colors"
                                                         >
                                                             {msg.isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                                                         </button>
                                                         {msg.sender === 'me' && <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#00a884] flex items-center justify-center border-2 border-[#005c4b]"><Mic size={8} /></div>}
                                                     </div>
                                                     <div className="flex flex-col gap-1 min-w-[120px]">
                                                         <div className="h-6 flex items-center gap-0.5 opacity-60">
                                                             {/* Fake Waveform */}
                                                             {Array.from({length: 20}).map((_, i) => (
                                                                 <div 
                                                                    key={i} 
                                                                    className={`w-1 rounded-full transition-all duration-300 ${msg.isPlaying ? 'animate-pulse bg-emerald-400' : 'bg-white/50'}`}
                                                                    style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
                                                                 ></div>
                                                             ))}
                                                         </div>
                                                         <span className="text-xs opacity-70 font-mono">{msg.duration}</span>
                                                     </div>
                                                 </div>
                                             )}

                                             <div className="flex justify-end items-center gap-1 mt-1 opacity-70">
                                                <span className="text-[10px]">{msg.time}</span>
                                                {msg.sender === 'me' && (
                                                    msg.status === 'read' ? <CheckCheck size={12} className="text-[#53bdeb]" /> :
                                                    msg.status === 'delivered' ? <CheckCheck size={12} className="text-zinc-400" /> :
                                                    <Check size={12} className="text-zinc-400" />
                                                )}
                                             </div>
                                         </div>
                                     </div>
                                 ))}
                            </div>

                            {/* Input Area */}
                            <div className="bg-[#1f2c34] p-2 flex items-end gap-2 relative">
                                {isRecording ? (
                                    // RECORDING UI
                                    <div className="flex-1 flex items-center justify-between px-2 animate-in slide-in-from-bottom-2 duration-300">
                                        <div className="flex items-center gap-4">
                                            <div className="animate-pulse text-red-500 flex items-center gap-2 font-mono text-sm">
                                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                                {formatDuration(recordingTime)}
                                            </div>
                                            <span className="text-zinc-500 text-xs uppercase tracking-wider">Запись...</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                onClick={() => setIsRecording(false)} 
                                                className="p-3 text-zinc-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={24} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    // STANDARD INPUT UI
                                    <>
                                        <div className="p-2 text-zinc-400 cursor-pointer hover:text-white"><Plus size={24} /></div>
                                        <div className="flex-1 bg-[#2a3942] rounded-2xl flex items-center px-4 py-2 min-h-[40px]">
                                            <input 
                                                className="bg-transparent w-full text-white text-sm focus:outline-none placeholder-zinc-500"
                                                placeholder="Сообщение"
                                                value={inputText}
                                                onChange={(e) => setInputText(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                                            />
                                        </div>
                                    </>
                                )}

                                {/* MIC / SEND BUTTON */}
                                <button 
                                    onClick={() => {
                                        if (isRecording) handleSendAudio();
                                        else if (inputText) handleSendText();
                                        else setIsRecording(true);
                                    }}
                                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                                        isRecording 
                                        ? 'bg-red-500 hover:bg-red-600' 
                                        : inputText 
                                            ? 'bg-[#00a884] hover:bg-[#008f6f]' 
                                            : 'bg-[#00a884] hover:bg-[#008f6f]'
                                    }`}
                                >
                                    {isRecording ? (
                                        <Send size={24} className="text-white ml-1" />
                                    ) : inputText ? (
                                        <Send size={24} className="text-[#121b22] ml-0.5" />
                                    ) : (
                                        <Mic size={24} className="text-[#121b22]" />
                                    )}
                                </button>
                            </div>
                        </>
                    )}

                    {/* === CONTACT INFO SCREEN === */}
                    {screen === 'CONTACT_INFO' && (
                        <div className="absolute inset-0 bg-[#0b141a] z-50 flex flex-col overflow-y-auto">
                            {/* Animated Header */}
                            <div className="bg-[#1f2c34] p-2 flex items-center gap-2 shadow sticky top-0 z-10">
                                <button onClick={() => setScreen('CHAT_DETAIL')} className="p-2 rounded-full hover:bg-zinc-700/50">
                                    <ArrowLeft size={22} className="text-zinc-300" />
                                </button>
                                <span className="font-bold text-lg text-white">Инфо о контакте</span>
                            </div>

                            <div className="p-4 flex flex-col items-center border-b-[10px] border-[#0b141a] bg-[#1f2c34] pb-8">
                                <div className="w-32 h-32 rounded-full bg-zinc-700 flex items-center justify-center mb-4 relative shadow-2xl">
                                    <User size={64} className="text-zinc-400" />
                                    <div className="absolute bottom-2 right-2 w-8 h-8 bg-[#00a884] rounded-full border-4 border-[#1f2c34] flex items-center justify-center">
                                        <Shield size={14} className="text-[#121b22]" fill="currentColor" />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-1">Alice (Журналист)</h2>
                                <p onClick={() => setScreen('LOCATION_VIEW')} className="text-zinc-400 text-sm mb-4 active:text-white cursor-pointer">+7 999 ••• •• 42</p>
                                
                                <div className="flex gap-8 w-full justify-center px-4">
                                    <div className="flex flex-col items-center gap-2 text-[#00a884] cursor-pointer">
                                        <div className="w-10 h-10 rounded-xl border border-[#00a884]/30 flex items-center justify-center">
                                            <Phone size={20} />
                                        </div>
                                        <span className="text-xs font-bold">Аудио</span>
                                    </div>
                                    <div className="flex flex-col items-center gap-2 text-[#00a884] cursor-pointer">
                                        <div className="w-10 h-10 rounded-xl border border-[#00a884]/30 flex items-center justify-center">
                                            <Video size={20} />
                                        </div>
                                        <span className="text-xs font-bold">Видео</span>
                                    </div>
                                    <div onClick={() => setScreen('LOCATION_VIEW')} className="flex flex-col items-center gap-2 text-[#00a884] cursor-pointer">
                                        <div className="w-10 h-10 rounded-xl border border-[#00a884]/30 flex items-center justify-center">
                                            <MapPin size={20} />
                                        </div>
                                        <span className="text-xs font-bold">Локация</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#1f2c34] mb-3">
                                <div className="p-4">
                                    <p className="text-zinc-400 text-sm mb-1">О себе</p>
                                    <p className="text-white text-base">Журналист. Использую только P2P связь.</p>
                                    <p className="text-zinc-500 text-xs mt-1">~Alice</p>
                                </div>
                            </div>

                            <div className="bg-[#1f2c34] mb-3">
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5">
                                    <Bell size={20} className="text-zinc-400" />
                                    <div className="flex-1">
                                        <p className="text-white">Уведомления</p>
                                    </div>
                                </div>
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5">
                                    <ImageIcon size={20} className="text-zinc-400" />
                                    <div className="flex-1">
                                        <p className="text-white">Видимость медиа</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#1f2c34] mb-3">
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5">
                                    <Lock size={20} className="text-zinc-400" />
                                    <div className="flex-1">
                                        <p className="text-white">Шифрование</p>
                                        <p className="text-xs text-zinc-500">Сообщения защищены сквозным шифрованием.</p>
                                    </div>
                                    <CheckCheck size={16} className="text-[#00a884]" />
                                </div>
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-white/5">
                                    <Clock size={20} className="text-zinc-400" />
                                    <div className="flex-1">
                                        <p className="text-white">Исчезающие сообщения</p>
                                        <p className="text-xs text-zinc-500">24 часа</p>
                                    </div>
                                    <ChevronRight size={16} className="text-zinc-500" />
                                </div>
                            </div>

                            <div className="bg-[#1f2c34] mb-8">
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-red-500/10 transition-colors">
                                    <Ban size={20} className="text-red-400" />
                                    <p className="text-red-400 font-bold">Заблокировать Alice</p>
                                </div>
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-red-500/10 transition-colors">
                                    <Flag size={20} className="text-red-400" />
                                    <p className="text-red-400 font-bold">Пожаловаться на контакт</p>
                                </div>
                            </div>

                            <div className="pb-8 text-center text-xs text-zinc-500 font-mono">
                                GhostLink ID: {identity?.substring(0,12)}...
                            </div>
                        </div>
                    )}

                    {/* === LOCATION MAP SCREEN === */}
                    {screen === 'LOCATION_VIEW' && (
                        <div className="absolute inset-0 bg-[#091014] z-50 flex flex-col relative overflow-hidden">
                            {/* Map UI Layers */}
                            <div className="absolute inset-0 opacity-20" style={{
                                backgroundImage: 'linear-gradient(#00a884 1px, transparent 1px), linear-gradient(90deg, #00a884 1px, transparent 1px)',
                                backgroundSize: '40px 40px'
                            }}></div>
                            
                            {/* Header */}
                            <div className="absolute top-0 left-0 right-0 p-4 flex items-center gap-4 z-20 bg-gradient-to-b from-black/80 to-transparent">
                                <button onClick={() => setScreen('CONTACT_INFO')} className="p-2 bg-black/50 rounded-full text-white backdrop-blur-md">
                                    <ArrowLeft size={24} />
                                </button>
                                <div>
                                    <h3 className="text-white font-bold text-lg drop-shadow-md">Alice (Live)</h3>
                                    <p className="text-emerald-400 text-xs font-mono drop-shadow-md flex items-center gap-1">
                                        <Signal size={12} /> MESH TRIANGULATION
                                    </p>
                                </div>
                            </div>

                            {/* Map Content */}
                            <div className="flex-1 relative flex items-center justify-center">
                                {/* Pulse Effect */}
                                <div className="absolute w-64 h-64 rounded-full border border-emerald-500/30 animate-ping"></div>
                                <div className="absolute w-48 h-48 rounded-full border border-emerald-500/50"></div>
                                
                                {/* Target Pin */}
                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center animate-pulse">
                                        <div className="w-12 h-12 bg-zinc-800 rounded-full border-2 border-emerald-500 flex items-center justify-center overflow-hidden">
                                            <User size={32} className="text-zinc-400" />
                                        </div>
                                    </div>
                                    <div className="bg-black/80 backdrop-blur px-3 py-1 rounded-full mt-2 border border-emerald-500/50">
                                        <span className="text-emerald-400 text-xs font-bold font-mono">~350m</span>
                                    </div>
                                </div>

                                {/* You Pin (Offset) */}
                                <div className="absolute bottom-32 right-12 flex flex-col items-center opacity-80">
                                     <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg"></div>
                                     <span className="text-[10px] text-zinc-400 font-bold mt-1 bg-black/50 px-1 rounded">ВЫ</span>
                                </div>
                            </div>

                            {/* Bottom Sheet */}
                            <div className="absolute bottom-0 left-0 right-0 bg-[#1f2c34] rounded-t-3xl p-6 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                                <div className="w-12 h-1 bg-zinc-600 rounded-full mx-auto mb-6"></div>
                                
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h4 className="text-zinc-200 font-bold">Геопозиция (Mesh)</h4>
                                        <p className="text-xs text-zinc-500">Обновлено: только что</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="p-3 bg-zinc-700 rounded-full text-zinc-300 hover:text-white">
                                            <Navigation size={20} />
                                        </button>
                                        <button className="p-3 bg-emerald-600 rounded-full text-white shadow-lg shadow-emerald-500/20">
                                            <Crosshair size={20} />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 p-3 bg-[#111b21] rounded-xl border border-zinc-800">
                                        <Layers size={20} className="text-purple-400" />
                                        <div className="flex-1">
                                            <div className="text-sm text-zinc-300 font-bold">Relay Node #842</div>
                                            <div className="text-xs text-zinc-500">Прямая видимость</div>
                                        </div>
                                        <div className="text-emerald-500 text-xs font-bold">98% Sig</div>
                                    </div>
                                    
                                    <button className="w-full py-3 text-center text-red-400 text-sm font-bold hover:bg-red-500/10 rounded-lg transition-colors">
                                        Остановить трансляцию геопозиции
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === VIDEO CALL SCREEN === */}
                    {screen === 'VIDEO_CALL' && (
                        <div className="absolute inset-0 bg-[#121b22] z-50 flex flex-col relative">
                            {/* Top info */}
                            <div className="pt-12 flex flex-col items-center">
                                <div className="flex items-center gap-2 text-zinc-400 text-xs mb-4 bg-black/30 px-3 py-1 rounded-full">
                                    <Lock size={10} className="text-emerald-500" />
                                    E2E Зашифровано
                                </div>
                                <h2 className="text-2xl font-bold mb-1">Alice (Журналист)</h2>
                                <p className="text-emerald-400 text-sm animate-pulse">
                                    {callStatus === 'CONNECTING' && "Поиск маршрута..."}
                                    {callStatus === 'SECURE_HANDSHAKE' && "Обмен ключами SRTP..."}
                                    {callStatus === 'CONNECTED' && formatDuration(callDuration)}
                                </p>
                            </div>

                            {/* Main Video Area (Simulated) */}
                            <div className="flex-1 flex items-center justify-center relative my-6 mx-4 rounded-3xl overflow-hidden bg-black border border-zinc-800">
                                {callStatus === 'CONNECTED' ? (
                                    <>
                                        {/* Fake Camera Feed */}
                                        <div className="absolute inset-0 bg-zinc-800 flex items-center justify-center">
                                            <div className="text-zinc-600 text-6xl opacity-20">
                                                <User size={120} />
                                            </div>
                                            <div className="absolute top-4 right-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white font-mono">
                                                P2P: DIRECT
                                                <br/>
                                                720p / 30fps
                                            </div>
                                        </div>
                                        {/* Self View */}
                                        <div className="absolute bottom-4 right-4 w-24 h-32 bg-zinc-700 rounded-xl border-2 border-zinc-900 shadow-xl overflow-hidden">
                                            <div className="w-full h-full bg-zinc-600 flex items-center justify-center">
                                                <User size={32} className="text-zinc-400" />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-32 h-32 rounded-full bg-zinc-800 flex items-center justify-center animate-pulse">
                                        <span className="text-4xl font-bold text-zinc-500">A</span>
                                    </div>
                                )}
                            </div>

                            {/* Controls */}
                            <div className="pb-12 px-8">
                                <div className="bg-[#1f2c34] rounded-2xl p-4 flex justify-between items-center shadow-lg">
                                    <button className="p-3 rounded-full bg-zinc-700/50 text-white hover:bg-zinc-600 transition-colors">
                                        <Camera size={24} />
                                    </button>
                                    <button className="p-3 rounded-full bg-zinc-700/50 text-white hover:bg-zinc-600 transition-colors">
                                        <MicOff size={24} />
                                    </button>
                                    <button 
                                        onClick={() => setScreen('CHAT_DETAIL')}
                                        className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg active:scale-95"
                                    >
                                        <PhoneOff size={32} fill="currentColor" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === SETTINGS SCREEN === */}
                    {screen === 'SETTINGS' && (
                         <>
                            <div className="bg-[#1f2c34] px-4 py-3 flex items-center gap-4 shadow-sm z-10">
                                <button onClick={() => setScreen('HOME')}><ArrowLeft size={20} /></button>
                                <span className="font-bold text-xl">Настройки</span>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto">
                                {/* Profile */}
                                <div className="flex items-center gap-4 p-4 border-b border-zinc-800 hover:bg-[#202c33] cursor-pointer">
                                    <div className="w-16 h-16 bg-zinc-700 rounded-full flex items-center justify-center">
                                        <User size={32} className="text-zinc-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Моя Личность</h3>
                                        <p className="text-sm text-zinc-500 font-mono">ID: {identity?.substring(0, 12)}...</p>
                                    </div>
                                </div>

                                <div className="p-4 space-y-6">
                                    
                                    {/* Privacy Section */}
                                    <div>
                                        <h4 className="text-[#00a884] text-sm font-bold mb-3 uppercase">Приватность и Безопасность</h4>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-3 items-center">
                                                    <EyeOff size={20} className="text-zinc-400" />
                                                    <div>
                                                        <div className="text-sm">Стелс Режим</div>
                                                        <div className="text-xs text-zinc-500">Маскировать трафик под HTTPS</div>
                                                    </div>
                                                </div>
                                                <div 
                                                    onClick={() => setStealthMode(!stealthMode)}
                                                    className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${stealthMode ? 'bg-[#00a884]' : 'bg-zinc-600'}`}
                                                >
                                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${stealthMode ? 'left-5' : 'left-1'}`}></div>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-between items-center opacity-50">
                                                <div className="flex gap-3 items-center">
                                                    <Lock size={20} className="text-zinc-400" />
                                                    <div>
                                                        <div className="text-sm">Блокировка Приложения</div>
                                                        <div className="text-xs text-zinc-500">Биометрический вход</div>
                                                    </div>
                                                </div>
                                                <div className="w-10 h-6 rounded-full bg-zinc-600 relative"><div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full"></div></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Danger Zone */}
                                    <div>
                                        <h4 className="text-red-500 text-sm font-bold mb-3 uppercase">Опасная Зона</h4>
                                        <div 
                                            onClick={triggerPanic}
                                            className="bg-red-900/20 border border-red-900/50 p-4 rounded-xl active:scale-95 transition-transform cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3 mb-2">
                                                <ShieldAlert size={20} className="text-red-500" />
                                                <span className="text-red-400 font-bold">Уничтожить Все Данные</span>
                                            </div>
                                            <p className="text-xs text-red-200/60">
                                                Необратимо. Стирает локальную БД и перезаписывает ключи хранения.
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </>
                    )}

                    {/* === PANIC OVERLAY === */}
                    {screen === 'PANIC' && (
                        <div className="absolute inset-0 bg-red-600 z-[100] flex flex-col items-center justify-center animate-pulse">
                            <ShieldAlert size={80} className="text-black mb-4" />
                            <h1 className="text-4xl font-black text-black tracking-tighter">СТИРАНИЕ</h1>
                            <div className="font-mono text-black text-sm mt-2">ПЕРЕЗАПИСЬ СЕКТОРОВ...</div>
                        </div>
                    )}
                </div>
                
                {/* Home Indicator */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-700 rounded-full z-50"></div>
            </div>

            {/* Description Panel */}
            <div className="hidden lg:block w-80 space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-2">Визуальная Айдентика</h3>
                    <p className="text-sm text-zinc-400">
                        Дизайн повторяет популярные мессенджеры (WhatsApp/Telegram). Этот "Камуфляжный UI" помогает приложению не выделяться при визуальном осмотре.
                    </p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-2">Авторизация без знаний</h3>
                    <p className="text-sm text-zinc-400 mb-2">
                        Без телефонов. Без email.
                    </p>
                    <ul className="space-y-1 text-xs text-zinc-500 list-disc pl-4">
                        <li><b>Личность:</b> Ed25519 KeyPair</li>
                        <li><b>Вход:</b> Локальное хранилище или QR</li>
                        <li><b>Обнаружение:</b> Поиск в DHT по хешу ключа</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default MobileDemo;