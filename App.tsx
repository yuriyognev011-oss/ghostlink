import React, { useState, useEffect, useRef } from 'react';
import { 
    Signal, Wifi, Battery, Search, MoreVertical, Send, Mic, 
    ArrowLeft, ShieldAlert, Fingerprint, QrCode, Lock, 
    MessageSquare, Settings as SettingsIcon, Eye, EyeOff, Trash2,
    Check, CheckCheck, Plus, User, AlertTriangle, Video, Phone, PhoneOff, MicOff, Camera,
    CircleDashed, PlusCircle, X, Image as ImageIcon, Type, Palette, Play, Pause, StopCircle,
    Bell, Clock, Shield, ChevronRight, Ban, Flag, MapPin, Navigation, Crosshair, Layers,
    Smile, Users, Copy, Trash, Moon, Sun, Mic2, Music, Film, Headphones, Globe, Terminal, Share2, Server
} from 'lucide-react';
import GhostPeer from './ghostPeer';
import { MyQrCode, QrScanner } from './QrTools';
// --- TYPES ---
type Screen = 'LOGIN' | 'HOME' | 'CHAT_DETAIL' | 'SETTINGS' | 'PANIC' | 'VIDEO_CALL' | 'CREATE_STATUS' | 'VIEW_STATUS' | 'CONTACT_INFO' | 'LOCATION_VIEW' | 'SHARE_GUIDE';
type HomeTab = 'CHATS' | 'STATUS' | 'CALLS';
type Theme = 'dark' | 'light';

interface Message {
    id: number;
    text?: string;
    type: 'text' | 'audio' | 'video';
    duration?: string;
    sender: 'me' | 'them' | 'other_peer'; // 'other_peer' for groups
    senderName?: string; // For groups
    time: string;
    status: 'sent' | 'delivered' | 'read';
    isPlaying?: boolean;
}

interface Chat {
    id: number;
    name: string;
    lastMsg: string;
    time: string;
    unread: number;
    avatar: string;
    isGroup: boolean;
    color?: string;
    peerId?: string;
}

interface StatusItem {
    id: number;
    author: string;
    text: string;
    time: string;
    color: string;
    viewed: boolean;
    isMe: boolean;
    mediaType?: 'image' | 'video' | 'audio';
    mediaUrl?: string;
    fileName?: string;
}

const COMMON_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥", "🤝", "✅", "👀", "👻", "💀", "🤖", "👋", "🙏", "🤐", "🛡️"];

const App: React.FC = () => {
    const [screen, setScreen] = useState<Screen>('LOGIN');
    const [activeTab, setActiveTab] = useState<HomeTab>('CHATS');
    const [wiped, setWiped] = useState(false);
    const [identity, setIdentity] = useState<string | null>(null);
    const [stealthMode, setStealthMode] = useState(false);
    const [theme, setTheme] = useState<Theme>('dark');
    const [copied, setCopied] = useState(false);
    const [tunnelMethod, setTunnelMethod] = useState<'pinggy' | 'serveo'>('pinggy');

    // --- GHOSTLINK NETWORK STATE ---
    const [myId, setMyId] = useState<string | null>(null);
    const [peerStatus, setPeerStatus] = useState<'offline' | 'connecting' | 'online' | 'error'>('offline');
    const peerChatIds = useRef<Record<string, number>>({});
    
    // Chat Selection & State
    const [activeChatId, setActiveChatId] = useState<number | null>(null);
    const [chats, setChats] = useState<Chat[]>([
        { id: 1, name: 'Alice (Журналист)', lastMsg: 'Отлично. Интернет здесь отключен.', time: '10:05', unread: 2, avatar: 'A', isGroup: false },
        { id: 2, name: 'Mesh Группа Альфа', lastMsg: 'Bob: Реле узел #4 активен.', time: '09:42', unread: 5, avatar: 'M', isGroup: true, color: 'bg-blue-600' },
        { id: 3, name: 'Ghost ID #9921', lastMsg: 'Требуется подтверждение ключа.', time: 'Вчера', unread: 0, avatar: 'G', isGroup: false },
    ]);

    // Messages State
      const [inputText, setInputText] = useState('');
    const [isRecording, setIsRecording] = useState(false); // Voice Note (Audio File)
    const [isDictating, setIsDictating] = useState(false); // Voice to Text
    const [recordingTime, setRecordingTime] = useState(0);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedMessageId, setSelectedMessageId] = useState<number | null>(null); // For context menu
    const [qrScreen, setQrScreen] = useState<'none' | 'my' | 'scan'>('none');
    const recognitionRef = useRef<any>(null);

    // Mock Messages Database
    const [messages, setMessages] = useState<Record<number, Message[]>>({
        1: [ // Alice
            { id: 1, text: "Привет, связь безопасна?", type: 'text', sender: 'them', time: '10:00', status: 'read' },
            { id: 2, text: "Да, ключи double ratchet обновлены.", type: 'text', sender: 'me', time: '10:02', status: 'read' },
            { id: 3, text: "Отлично. Интернет здесь отключен.", type: 'text', sender: 'them', time: '10:05', status: 'read' }
        ],
        2: [ // Group
            { id: 10, text: "Всем привет. Проверка связи.", type: 'text', sender: 'them', senderName: 'Alice', time: '09:30', status: 'read' },
            { id: 11, text: "Слышу чисто.", type: 'text', sender: 'other_peer', senderName: 'Bob', time: '09:31', status: 'read' },
            { id: 12, text: "Реле узел #4 активен.", type: 'text', sender: 'other_peer', senderName: 'Bob', time: '09:42', status: 'read' }
        ],
        3: [
            { id: 20, text: "Требуется подтверждение ключа.", type: 'text', sender: 'them', time: 'Вчера', status: 'delivered' }
        ]
    });

    const chatBodyRef = useRef<HTMLDivElement>(null);

    // Call State
    const [callDuration, setCallDuration] = useState(0);
    const [callStatus, setCallStatus] = useState<'CONNECTING' | 'SECURE_HANDSHAKE' | 'CONNECTED'>('CONNECTING');

    // Status State
    const [statusText, setStatusText] = useState('');
    const [statusMedia, setStatusMedia] = useState<{ type: 'image' | 'video' | 'audio', url: string, name?: string } | null>(null);
    const [viewingStatus, setViewingStatus] = useState<StatusItem | null>(null);
    const [statuses, setStatuses] = useState<StatusItem[]>([
        { id: 1, author: 'Alice (Журналист)', text: 'Связь в секторе 4 нестабильна. Используем mesh-реле.', time: '10 мин назад', color: 'bg-purple-900', viewed: false, isMe: false },
        { id: 2, author: 'Mesh Группа', text: 'Обновление ключей в 12:00. Всем быть онлайн.', time: '1 ч назад', color: 'bg-blue-900', viewed: true, isMe: false },
    ]);

    // File Input Refs
    const imgInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);

    // --- THEME CONFIGURATION ---
    const themeStyles = {
        dark: {
            appBg: 'bg-[#121b22]',
            headerBg: 'bg-[#1f2c34]',
            headerText: 'text-[#e9edef]',
            subText: 'text-[#8696a0]',
            textMain: 'text-[#e9edef]',
            chatBg: 'bg-[#0b141a]',
            chatPattern: 'radial-gradient(#ffffff08 1px, transparent 1px)',
            inputBg: 'bg-[#2a3942]',
            incomingBubble: 'bg-[#202c33]',
            incomingText: 'text-[#e9edef]',
            outgoingBubble: 'bg-[#005c4b]',
            outgoingText: 'text-[#e9edef]',
            itemHover: 'hover:bg-[#202c33]',
            activeTab: 'text-[#00a884] border-[#00a884]',
            inactiveTab: 'text-[#8696a0] border-transparent hover:bg-[#202c33]',
            icon: 'text-[#aebac1]',
            divider: 'border-zinc-800',
            fab: 'bg-[#00a884]',
            fabIcon: 'text-[#121b22]',
            unreadBadge: 'bg-[#00a884] text-[#121b22]',
            systemMsg: 'bg-[#1f2c34]/80 text-yellow-500/80',
        },
        light: {
            appBg: 'bg-[#ffffff]',
            headerBg: 'bg-[#008069]', // Green header
            headerText: 'text-white',
            subText: 'text-[#667781]',
            textMain: 'text-[#111b21]', // Black text
            chatBg: 'bg-[#efeae2]', // Beige
            chatPattern: 'radial-gradient(#00000008 1px, transparent 1px)',
            inputBg: 'bg-white',
            incomingBubble: 'bg-white shadow-sm',
            incomingText: 'text-[#111b21]',
            outgoingBubble: 'bg-[#d9fdd3] shadow-sm', // Light green
            outgoingText: 'text-[#111b21]',
            itemHover: 'hover:bg-[#f5f6f6]',
            activeTab: 'text-white border-white',
            inactiveTab: 'text-[#b4d9d2] border-transparent hover:bg-[#006c59]',
            icon: 'text-[#54656f]',
            divider: 'border-[#e9edef]',
            fab: 'bg-[#008069]',
            fabIcon: 'text-white',
            unreadBadge: 'bg-[#25d366] text-white',
            systemMsg: 'bg-[#fff5c4] text-[#54656f] border border-[#ffeebc]',
        }
    };

    const t = themeStyles[theme];    // Загрузка истории чатов при старте
    useEffect(() => {
        try {
            const savedChats = localStorage.getItem('ghostlink_chats');
            const savedMessages = localStorage.getItem('ghostlink_messages');
            if (savedChats) setChats(JSON.parse(savedChats));
            if (savedMessages) setMessages(JSON.parse(savedMessages));
        } catch (e) {
            console.error('[GhostLink] восстановление истории не удалось', e);
        }
    }, []);

    // Сохранение истории при каждом изменении
    useEffect(() => {
        localStorage.setItem('ghostlink_chats', JSON.stringify(chats));
    }, [chats]);

    useEffect(() => {
        localStorage.setItem('ghostlink_messages', JSON.stringify(messages));
    }, [messages]);


    useEffect(() => {
        if(chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, screen, isRecording, showEmojiPicker, activeChatId]);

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
            // Media statuses last longer
            const duration = viewingStatus.mediaType === 'video' ? 10000 : 5000;
            timer = setTimeout(() => {
                setScreen('HOME');
                setViewingStatus(null);
                // Mark as viewed
                setStatuses(prev => prev.map(s => s.id === viewingStatus.id ? {...s, viewed: true} : s));
            }, duration);
        }
        return () => clearTimeout(timer);
    }, [screen, viewingStatus]);

    // Cleanup dictation on unmount
    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    // --- GHOSTLINK NETWORK EFFECTS ---
    useEffect(() => {
        GhostPeer.onStatus((s: any) => {
            console.log('[GhostLink] status:', s);
            setPeerStatus(s);
        });

        GhostPeer.onMessage((m: any) => {
            console.log('[GhostLink] incoming from', m.from, m.text);
            const peerId = m.from as string;
            const chatId = getOrCreatePeerChat(peerId);
            const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            addMessage(chatId, { id: Date.now(), text: m.text, type: 'text', sender: 'them', time: now, status: 'delivered' });
        });

        GhostPeer.onPeerOpen((id: string) => {
            console.log('[GhostLink] peer open:', id);
            getOrCreatePeerChat(id);
        });

        GhostPeer.onPeerClose((id: string) => {
            console.log('[GhostLink] peer close:', id);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);  const handleScannedId = (peerId: string) => {
        if (!peerId) return;
        const chatId = getOrCreatePeerChat(peerId);
        setChats(prev => prev.map(c => c.id === chatId ? { ...c, unread: 0 } : c));
        setActiveChatId(chatId);
        setScreen('CHAT_DETAIL');
        setQrScreen('none');
    };

    const getOrCreatePeerChat = (peerId: string): number => {
        if (peerChatIds.current[peerId]) return peerChatIds.current[peerId];
        const newId = Date.now();
        peerChatIds.current[peerId] = newId;
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setChats(prev => [{
            id: newId,
            name: 'Ghost ' + peerId.slice(-4),
            lastMsg: 'Соединение установлено',
            time: now,
            unread: 0,
            avatar: 'G',
            isGroup: false,
            peerId
        }, ...prev]);
        return newId;
    };

    const formatDuration = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleLogin = () => {
        // Generate Ghost ID and connect to the network
        setTimeout(() => {
            const id = 'glk-' + Math.random().toString(36).slice(2, 8);
            setMyId(id);
            setIdentity(id);
            try {
                GhostPeer.start(id);
                console.log('[GhostLink] starting as', id);
            } catch (e) {
                console.error('[GhostLink] start failed', e);
            }
            setScreen('HOME');
        }, 1500);
    };

    const handleConnectPeer = () => {
        const raw = window.prompt('Введите glk- ID собеседника (например glk-a1b2c3):');
        if (!raw) return;
        const peerId = raw.trim();
        if (!peerId) return;
        if (peerId === GhostPeer.getMyId()) {
            alert('Это ваш собственный ID. Введите ID СОБЕСЕДНИКА — его показывает «Мой QR» на его устройстве.');
            return;
        }
        const chatId = getOrCreatePeerChat(peerId);
        setChats(prev => prev.map(c => c.id === chatId ? { ...c, unread: 0 } : c));
        setActiveChatId(chatId);
        setScreen('CHAT_DETAIL');
        setShowEmojiPicker(false);
    };

    const handleOpenChat = (chatId: number) => {
        setActiveChatId(chatId);
        // Mark as read
        setChats(prev => prev.map(c => c.id === chatId ? {...c, unread: 0} : c));
        setScreen('CHAT_DETAIL');
        setShowEmojiPicker(false);
    };

    const handleSendText = () => {
        if(!inputText.trim() || !activeChatId) return;
        const newMsg: Message = {
            id: Date.now(),
            text: inputText,
            type: 'text',
            sender: 'me',
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            status: 'sent'
        };
        addMessage(activeChatId, newMsg);
        const peerChat = chats.find(c => c.id === activeChatId);
        if (peerChat?.peerId) {
            const ok = GhostPeer.send(peerChat.peerId, inputText);
            console.log('[GhostLink] send ->', peerChat.peerId, ok ? 'OK' : 'FAILED');
        }
        setInputText('');
        setShowEmojiPicker(false);
    };

    const handleSendAudio = () => {
        if (!activeChatId) return;
        const newMsg: Message = {
            id: Date.now(),
            type: 'audio',
            duration: formatDuration(recordingTime),
            sender: 'me',
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            status: 'sent',
            isPlaying: false
        };
        addMessage(activeChatId, newMsg);
        setIsRecording(false);
    };

    const toggleDictation = () => {
        if (isDictating) {
            recognitionRef.current?.stop();
            setIsDictating(false);
            return;
        }

        // @ts-ignore - SpeechRecognition is not in default TS types
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Ваш браузер не поддерживает голосовой ввод (Web Speech API).");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'ru-RU';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event: any) => {
            const lastResult = event.results[event.results.length - 1];
            if (lastResult.isFinal) {
                const text = lastResult[0].transcript;
                setInputText(prev => (prev + ' ' + text).trim());
            }
        };

        recognition.onend = () => {
            setIsDictating(false);
        };

        try {
            recognition.start();
            setIsDictating(true);
            recognitionRef.current = recognition;
        } catch (e) {
            console.error("Dictation error", e);
            setIsDictating(false);
        }
    };

    const addMessage = (chatId: number, msg: Message) => {
        setMessages(prev => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), msg]
        }));
        
        // Update last message in chat list
        setChats(prev => prev.map(c => c.id === chatId ? {
            ...c, 
            lastMsg: msg.type === 'audio' ? '🎤 Голосовое сообщение' : (msg.text || ''),
            time: msg.time
        } : c));

        // Simulate delivery/read status updates
        setTimeout(() => {
            setMessages(prev => ({
                ...prev,
                [chatId]: prev[chatId].map(m => m.id === msg.id ? {...m, status: 'delivered'} : m)
            }));
        }, 1000);
        setTimeout(() => {
             setMessages(prev => ({
                ...prev,
                [chatId]: prev[chatId].map(m => m.id === msg.id ? {...m, status: 'read'} : m)
            }));
        }, 2500);
    };

    const deleteMessage = (chatId: number, msgId: number) => {
        setMessages(prev => ({
            ...prev,
            [chatId]: prev[chatId].filter(m => m.id !== msgId)
        }));
        setSelectedMessageId(null);
    };

    const togglePlayAudio = (chatId: number, msgId: number) => {
        setMessages(prev => ({
            ...prev,
            [chatId]: prev[chatId].map(m => 
                m.id === msgId ? { ...m, isPlaying: !m.isPlaying } : { ...m, isPlaying: false }
            )
        }));
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'audio') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = URL.createObjectURL(file);
            setStatusMedia({ type, url, name: file.name });
        }
    };

    const postStatus = () => {
        if(!statusText.trim() && !statusMedia) return;
        const newStatus: StatusItem = {
            id: Date.now(),
            author: 'Вы',
            text: statusText,
            time: 'Только что',
            color: statusMedia ? 'bg-black' : 'bg-emerald-900',
            viewed: false,
            isMe: true,
            mediaType: statusMedia?.type,
            mediaUrl: statusMedia?.url,
            fileName: statusMedia?.name
        };
        setStatuses([newStatus, ...statuses]);
        setStatusText('');
        setStatusMedia(null);
        setScreen('HOME');
        setActiveTab('STATUS');
    };

    const triggerPanic = () => {
        setScreen('PANIC');
        setTimeout(() => {
            setWiped(true);
            setScreen('LOGIN');
            setIdentity(null);
            setMessages({});
            setChats([]);
            setStatuses([]);
            setPeerStatus('offline');
            setMyId(null);
        }, 3000);
    };

    const addEmoji = (emoji: string) => {
        setInputText(prev => prev + emoji);
    };

    const copyCommand = () => {
        const cmd = tunnelMethod === 'pinggy' 
            ? "ssh -p 443 -R0:localhost:3000 a.pinggy.io"
            : "ssh -R 80:localhost:3000 serveo.net";
        navigator.clipboard.writeText(cmd);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (wiped) {
        return (
            <div className="h-full flex items-center justify-center p-4 bg-[#09090b]">
                <div className="w-[360px] h-[720px] bg-black border-4 border-zinc-800 rounded-[3rem] flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden shadow-2xl">
                     <AlertTriangle size={64} className="mb-4 opacity-50" />
                     <h2 className="text-xl font-mono">НЕТ ДАННЫХ</h2>
                     <p className="text-xs text-center px-8 mt-2">Раздел памяти отформатирован. Слоты ключей перезаписаны 7 раз.</p>
                     <button 
                        onClick={() => { setWiped(false); window.location.reload(); }}
                        className="mt-12 text-zinc-800 hover:text-zinc-600 text-xs uppercase"
                     >
                         (Система: Восстановить прошивку)
                     </button>
                </div>
            </div>
        );
    }

    const currentChat = activeChatId ? chats.find(c => c.id === activeChatId) : null;
    const currentMessages = activeChatId ? (messages[activeChatId] || []) : [];

    return (
        <div className="min-h-screen flex gap-8 p-4 justify-center items-center bg-[#09090b]">
            
            {/* PHONE FRAME */}
            <div className="w-[360px] h-[720px] bg-black border-8 border-zinc-900 rounded-[3rem] relative shadow-2xl flex flex-col overflow-hidden ring-1 ring-zinc-800 select-none">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-zinc-900 rounded-b-xl z-50"></div>
                
                {/* Status Bar */}
                <div className={`h-10 flex justify-between items-center px-6 pt-2 text-xs z-40 ${theme === 'light' ? 'bg-[#005e4d] text-white/80' : 'bg-[#121b22] text-white'}`}>
                    <span>12:42</span>
                    <div className="flex gap-1.5">
                        <Signal size={14} />
                        <Wifi size={14} />
                        <Battery size={14} />
                    </div>
                </div>

                {/* APP CONTENT */}
                <div className={`flex-1 overflow-hidden flex flex-col relative ${t.appBg} ${t.textMain}`}>
                    
                    {/* === LOGIN SCREEN === */}
                    {screen === 'LOGIN' && (
                        <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center ${t.appBg}`}>
                            <div className="w-24 h-24 bg-[#00a884] rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,168,132,0.3)]">
                                <Lock size={48} className="text-[#121b22]" />
                            </div>
                            <h1 className={`text-2xl font-bold mb-2 ${t.textMain}`}>GhostLink</h1>
                            <p className={`${t.subText} text-sm mb-12`}>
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
                            <div className={`${t.headerBg} shadow-md z-10 flex flex-col transition-colors duration-300`}>
                                <div className="px-4 py-3 flex justify-between items-center">
                                    <span className={`font-bold text-xl ${t.headerText}`}>GhostLink</span>
                                    {peerStatus === 'online' && myId ? (
                                        <span className={`text-xs font-mono ml-2 ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-400'}`}>{myId}</span>
                                    ) : peerStatus === 'connecting' ? (
                                        <span className={`text-xs ml-2 ${t.subText}`}>подключение…</span>
                                    ) : peerStatus === 'error' ? (
                                        <span className="text-xs text-red-400 ml-2">нет сети</span>
                                    ) : null}
                                   <div className={`flex gap-5 ${theme === 'light' ? 'text-white' : t.icon}`}>
                                        {activeTab === 'STATUS' ? (
                                            <button onClick={() => setScreen('CREATE_STATUS')}><Camera size={20} /></button>
                                        ) : (
                                            <button onClick={handleConnectPeer} title="Подключиться по glk- ID" className="hover:text-emerald-400 transition-colors">
                                                <Search size={20} />
                                            </button>
                                        )}
                                        <button onClick={() => setQrScreen('my')} title="Мой QR-код" className="text-xs hover:text-emerald-400 transition-colors">Мой QR</button>
                                        <button onClick={() => setQrScreen('scan')} title="Сканировать QR" className="text-xs hover:text-emerald-400 transition-colors">📷 Сканировать</button>
                                    </div>
                                </div>
                                {/* Tabs */}
                                <div className="flex font-bold text-sm uppercase">
                                    <button 
                                        onClick={() => setActiveTab('CHATS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'CHATS' ? t.activeTab : t.inactiveTab}`}
                                    >
                                        Чаты
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('STATUS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'STATUS' ? t.activeTab : t.inactiveTab}`}
                                    >
                                        Статус
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('CALLS')}
                                        className={`flex-1 py-3 text-center border-b-[3px] transition-colors ${activeTab === 'CALLS' ? t.activeTab : t.inactiveTab}`}
                                    >
                                        Звонки
                                    </button>
                                </div>
                            </div>
                            
                            {/* --- CHATS TAB --- */}
                            {activeTab === 'CHATS' && (
                                <div className={`flex-1 overflow-y-auto relative ${t.appBg}`}>
                                    {chats.map((chat) => (
                                        <div key={chat.id} onClick={() => handleOpenChat(chat.id)} className={`flex gap-3 px-4 py-3 ${t.itemHover} cursor-pointer transition-colors active:opacity-80`}>
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-zinc-300 font-bold text-lg relative ${chat.color || 'bg-zinc-600'}`}>
                                                {chat.isGroup ? <Users size={20} /> : chat.avatar}
                                                {/* Online Dot (Simulated for one user) */}
                                                {chat.id === 2 && <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#121b22]"></div>}
                                            </div>
                                            <div className={`flex-1 border-b ${t.divider} pb-3`}>
                                                <div className="flex justify-between mb-1">
                                                    <span className={`font-bold ${t.textMain}`}>{chat.name}</span>
                                                    <span className={`text-xs ${chat.unread > 0 ? 'text-[#00a884] font-bold' : t.subText}`}>{chat.time}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className={`text-sm ${t.subText} truncate w-48`}>
                                                        {chat.lastMsg}
                                                    </span>
                                                    {chat.unread > 0 && (
                                                        <div className={`w-5 h-5 ${t.unreadBadge} rounded-full flex items-center justify-center text-[10px] font-bold animate-pulse`}>
                                                            {chat.unread}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                                                      
                                    <div className="absolute bottom-6 right-6">
                                        <div onClick={handleConnectPeer} className={`w-14 h-14 ${t.fab} rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-colors`}>
                                            <MessageSquare className={t.fabIcon} size={24} />
                                        </div>
                                    </div>
                                    {qrScreen === 'my' && myId && (
                                        <MyQrCode id={myId} onBack={() => setQrScreen('none')} />
                                    )}
                                    {qrScreen === 'scan' && (
                                        <QrScanner onScanned={handleScannedId} onBack={() => setQrScreen('none')} />
                                    )}
                                
                                    
                                

                                    
                                </div>
                            )}

                            {/* --- STATUS TAB --- */}
                            {activeTab === 'STATUS' && (
                                <div className={`flex-1 overflow-y-auto relative ${t.appBg}`}>
                                    {/* My Status */}
                                    <div className={`flex gap-3 px-4 py-4 cursor-pointer ${t.itemHover}`} onClick={() => setScreen('CREATE_STATUS')}>
                                        <div className="relative">
                                            <div className="w-12 h-12 bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 overflow-hidden">
                                                {statuses.find(s => s.isMe)?.mediaType === 'image' ? (
                                                     <img src={statuses.find(s => s.isMe)?.mediaUrl} className="w-full h-full object-cover opacity-50" />
                                                ) : <User size={24} />}
                                            </div>
                                            <div className="absolute bottom-0 right-0 bg-[#00a884] rounded-full border-2 border-[#121b22] p-0.5">
                                                <Plus size={12} className="text-white" />
                                            </div>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center">
                                            <span className={`font-bold ${t.textMain}`}>Мой статус</span>
                                            <span className={`text-sm ${t.subText}`}>Нажмите, чтобы обновить</span>
                                        </div>
                                    </div>

                                    <div className={`px-4 py-2 text-xs font-bold ${t.subText} uppercase`}>Недавние обновления</div>

                                    {/* Other Statuses */}
                                    {statuses.map(status => (
                                        <div 
                                            key={status.id} 
                                            onClick={() => { setViewingStatus(status); setScreen('VIEW_STATUS'); }}
                                            className={`flex gap-3 px-4 py-3 cursor-pointer ${t.itemHover}`}
                                        >
                                            <div className={`w-12 h-12 rounded-full p-[2px] ${status.viewed ? 'bg-zinc-600' : 'bg-[#00a884]'}`}>
                                                <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center border-2 border-[#121b22] overflow-hidden">
                                                    {status.mediaType === 'image' ? (
                                                        <img src={status.mediaUrl} className="w-full h-full object-cover" />
                                                    ) : status.mediaType === 'video' ? (
                                                        <Film size={20} className="text-zinc-400" />
                                                    ) : status.mediaType === 'audio' ? (
                                                        <Headphones size={20} className="text-zinc-400" />
                                                    ) : (
                                                        <span className="font-bold text-zinc-400">{status.author[0]}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className={`flex-1 border-b ${t.divider} pb-3 flex flex-col justify-center`}>
                                                <span className={`font-bold ${t.textMain}`}>{status.author} {status.isMe && '(Вы)'}</span>
                                                <span className={`text-sm ${t.subText}`}>
                                                    {status.time} • {status.mediaType ? (status.mediaType === 'image' ? 'Фото' : status.mediaType === 'video' ? 'Видео' : 'Аудио') : 'Текст'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                    <div className={`p-8 text-center text-xs ${t.subText}`}>
                                        <div className="flex justify-center mb-2"><Lock size={12}/></div>
                                        Ваши обновления статуса защищены сквозным шифрованием. Они исчезнут через 24 часа.
                                    </div>

                                    {/* FAB: New Status (Text) */}
                                    <div className="absolute bottom-6 right-6 flex flex-col gap-4">
                                        <div onClick={() => setScreen('CREATE_STATUS')} className={`w-10 h-10 ${theme === 'light' ? 'bg-[#f0f2f5]' : 'bg-zinc-700'} rounded-xl flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-colors`}>
                                            <Type className={theme === 'light' ? 'text-[#54656f]' : 'text-white'} size={20} />
                                        </div>
                                        <div onClick={() => setScreen('CREATE_STATUS')} className={`w-14 h-14 ${t.fab} rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-colors`}>
                                            <Camera className={t.fabIcon} size={24} />
                                        </div>
                                    </div>
                                </div>
                            )}

                             {/* --- CALLS TAB (Placeholder) --- */}
                             {activeTab === 'CALLS' && (
                                <div className={`flex-1 flex flex-col items-center justify-center ${t.subText} p-8 text-center`}>
                                    <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                                        <PhoneOff size={32} />
                                    </div>
                                    <h3 className={`text-lg font-bold ${t.textMain} mb-2`}>Нет недавних звонков</h3>
                                    <p className="text-sm">Звонки в GhostLink используют P2P соединение без метаданных сервера.</p>
                                </div>
                             )}
                        </>
                    )}

                    {/* === SHARE GUIDE SCREEN (NEW) === */}
                    {screen === 'SHARE_GUIDE' && (
                        <>
                             <div className={`${t.headerBg} px-4 py-3 flex items-center gap-4 shadow-sm z-10`}>
                                <button onClick={() => setScreen('SETTINGS')} className="text-white"><ArrowLeft size={20} /></button>
                                <span className={`font-bold text-xl ${t.headerText}`}>Поделиться</span>
                            </div>
                            
                            <div className={`flex-1 flex flex-col items-center justify-center p-6 text-center ${t.appBg}`}>
                                <Globe size={64} className="text-[#00a884] mb-4" />
                                <h2 className={`text-2xl font-bold ${t.textMain} mb-2`}>Глобальный Доступ</h2>
                                <p className={`text-sm ${t.subText} mb-6`}>
                                    Чтобы друг увидел приложение через интернет, выберите способ туннелирования:
                                </p>

                                {/* Toggle Method */}
                                <div className="flex bg-zinc-800 p-1 rounded-lg mb-6 w-full max-w-xs">
                                    <button 
                                        onClick={() => setTunnelMethod('pinggy')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${tunnelMethod === 'pinggy' ? 'bg-[#00a884] text-white shadow' : 'text-zinc-400 hover:text-white'}`}
                                    >
                                        Способ 1 (Pinggy)
                                    </button>
                                    <button 
                                        onClick={() => setTunnelMethod('serveo')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-colors ${tunnelMethod === 'serveo' ? 'bg-[#00a884] text-white shadow' : 'text-zinc-400 hover:text-white'}`}
                                    >
                                        Способ 2 (Serveo)
                                    </button>
                                </div>

                                <div className="w-full bg-black border border-zinc-800 rounded-lg p-4 mb-4 relative group">
                                    <code className="text-emerald-400 font-mono text-sm break-all">
                                        {tunnelMethod === 'pinggy' 
                                            ? "ssh -p 443 -R0:localhost:3000 a.pinggy.io"
                                            : "ssh -R 80:localhost:3000 serveo.net"
                                        }
                                    </code>
                                    <button 
                                        onClick={copyCommand}
                                        className="absolute top-2 right-2 p-2 bg-zinc-800 rounded hover:bg-zinc-700 transition-colors"
                                        title="Копировать команду"
                                    >
                                        {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} className="text-zinc-400" />}
                                    </button>
                                </div>

                                <div className="mt-4 text-left w-full max-w-md">
                                    <p className="text-xs text-zinc-500 mb-2 font-bold uppercase text-center">Что искать в терминале:</p>
                                    <div className="bg-black border border-zinc-800 p-3 rounded text-xs font-mono text-zinc-400">
                                        {tunnelMethod === 'pinggy' ? (
                                            <>
                                                <div className="mb-1">Allocated Tunnels:</div>
                                                <div className="opacity-50">[http] http://ran-dom.a.pinggy.link</div>
                                                <div className="text-emerald-400 font-bold bg-emerald-900/20 p-1 rounded mt-1 border border-emerald-500/30">
                                                    [https] https://ran-dom.a.pinggy.link
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="mb-1">Forwarding HTTP traffic from:</div>
                                                <div className="text-emerald-400 font-bold bg-emerald-900/20 p-1 rounded mt-1 border border-emerald-500/30">
                                                    https://random-name.serveo.net
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* === CREATE STATUS SCREEN === */}
                    {screen === 'CREATE_STATUS' && (
                        <div className="absolute inset-0 z-50 bg-[#2e1a47] flex flex-col overflow-hidden">
                            {/* Hidden Inputs for File Selection */}
                            <input type="file" ref={imgInputRef} accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e, 'image')} />
                            <input type="file" ref={videoInputRef} accept="video/*" className="hidden" onChange={(e) => handleFileSelect(e, 'video')} />
                            <input type="file" ref={audioInputRef} accept="audio/*" className="hidden" onChange={(e) => handleFileSelect(e, 'audio')} />

                            <div className="flex-1 flex flex-col relative">
                                {/* Media Preview Layer */}
                                {statusMedia && (
                                    <div className="absolute inset-0 z-0 flex items-center justify-center bg-black">
                                        {statusMedia.type === 'image' && (
                                            <img src={statusMedia.url} className="w-full h-full object-contain" />
                                        )}
                                        {statusMedia.type === 'video' && (
                                            <video src={statusMedia.url} className="w-full h-full object-contain" autoPlay muted loop />
                                        )}
                                        {statusMedia.type === 'audio' && (
                                            <div className="flex flex-col items-center gap-4 p-8 bg-zinc-900 rounded-2xl border border-zinc-700">
                                                <div className="w-24 h-24 rounded-full bg-emerald-600 flex items-center justify-center animate-pulse">
                                                    <Music size={40} className="text-white" />
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-white font-bold max-w-[200px] truncate">{statusMedia.name || 'Audio Track'}</div>
                                                    <div className="text-zinc-400 text-xs">Аудио • P2P Mesh</div>
                                                </div>
                                                <audio controls src={statusMedia.url} className="w-64 mt-2" />
                                            </div>
                                        )}
                                        <button 
                                            onClick={() => setStatusMedia(null)}
                                            className="absolute top-16 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-red-500/50 transition-colors z-20"
                                        >
                                            <Trash2 size={24} />
                                        </button>
                                    </div>
                                )}

                                {/* Text Input Layer */}
                                <div className={`flex-1 flex items-center justify-center p-8 z-10 ${statusMedia ? 'bg-black/30' : ''}`}>
                                    <textarea
                                        autoFocus={!statusMedia}
                                        maxLength={200}
                                        placeholder={statusMedia ? "Добавить подпись..." : "Введите статус..."}
                                        value={statusText}
                                        onChange={(e) => setStatusText(e.target.value)}
                                        className={`w-full bg-transparent text-center text-white placeholder-white/70 focus:outline-none resize-none font-medium ${statusMedia ? 'text-lg mt-auto mb-20 drop-shadow-md' : 'text-2xl'}`}
                                        rows={statusMedia ? 2 : 5}
                                    />
                                </div>
                            </div>
                            
                            {/* Toolbar */}
                            <div className="bg-black/40 backdrop-blur-md p-4 flex flex-col gap-4 absolute bottom-0 w-full z-20">
                                {!statusMedia && (
                                    <div className="flex justify-around items-center pb-2">
                                        <button onClick={() => imgInputRef.current?.click()} className="flex flex-col items-center gap-1 text-white hover:text-emerald-400 transition-colors">
                                            <div className="p-3 bg-zinc-800 rounded-full"><ImageIcon size={24} /></div>
                                            <span className="text-[10px] font-bold uppercase">Фото</span>
                                        </button>
                                        <button onClick={() => videoInputRef.current?.click()} className="flex flex-col items-center gap-1 text-white hover:text-emerald-400 transition-colors">
                                            <div className="p-3 bg-zinc-800 rounded-full"><Film size={24} /></div>
                                            <span className="text-[10px] font-bold uppercase">Видео</span>
                                        </button>
                                        <button onClick={() => audioInputRef.current?.click()} className="flex flex-col items-center gap-1 text-white hover:text-emerald-400 transition-colors">
                                            <div className="p-3 bg-zinc-800 rounded-full"><Music size={24} /></div>
                                            <span className="text-[10px] font-bold uppercase">Музыка</span>
                                        </button>
                                    </div>
                                )}
                                
                                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                                    <div className="flex gap-4 opacity-50">
                                        <div className="p-2"><SettingsIcon size={24} className="text-white" /></div>
                                        <div className="p-2"><Palette size={24} className="text-white" /></div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-mono text-white/70">{statusText.length}/200</span>
                                        <button 
                                            onClick={postStatus}
                                            className="w-12 h-12 bg-[#00a884] rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                                        >
                                            <Send size={24} className="text-white ml-1" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <button 
                                onClick={() => { setScreen('HOME'); setStatusMedia(null); setStatusText(''); }}
                                className="absolute top-4 left-4 p-2 bg-black/20 rounded-full text-white z-30 hover:bg-white/10"
                            >
                                <X size={24} />
                            </button>
                        </div>
                    )}

                    {/* === VIEW STATUS SCREEN === */}
                    {screen === 'VIEW_STATUS' && viewingStatus && (
                        <div className={`absolute inset-0 z-50 ${viewingStatus.color || 'bg-black'} flex flex-col`}>
                            {/* Progress Bar */}
                            <div className="h-1 bg-white/20 mt-2 mx-2 rounded-full overflow-hidden z-20">
                                <div 
                                    className="h-full bg-white animate-[width_linear_forwards] w-0" 
                                    style={{ animationDuration: viewingStatus.mediaType === 'video' ? '10s' : '5s' }}
                                ></div>
                            </div>
                            
                            {/* Header */}
                            <div className="flex items-center gap-3 p-4 mt-2 z-20 relative">
                                <button onClick={() => setScreen('HOME')}><ArrowLeft className="text-white drop-shadow-md" size={24}/></button>
                                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/20 flex items-center justify-center font-bold text-white shadow-md">
                                    {viewingStatus.author[0]}
                                </div>
                                <div>
                                    <div className="text-white font-bold text-sm drop-shadow-md">{viewingStatus.author}</div>
                                    <div className="text-white/80 text-xs drop-shadow-md">{viewingStatus.time}</div>
                                </div>
                            </div>

                            {/* Content Layer */}
                            <div className="absolute inset-0 flex items-center justify-center z-0">
                                {viewingStatus.mediaType === 'image' && viewingStatus.mediaUrl && (
                                    <img src={viewingStatus.mediaUrl} className="w-full h-full object-contain bg-black" />
                                )}
                                {viewingStatus.mediaType === 'video' && viewingStatus.mediaUrl && (
                                    <video src={viewingStatus.mediaUrl} className="w-full h-full object-contain bg-black" autoPlay />
                                )}
                                {viewingStatus.mediaType === 'audio' && viewingStatus.mediaUrl && (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 to-purple-900">
                                        <div className="w-48 h-48 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-lg border border-white/20 animate-pulse">
                                             <Headphones size={80} className="text-white opacity-80" />
                                        </div>
                                        <div className="mt-8">
                                            <audio src={viewingStatus.mediaUrl} controls autoPlay className="scale-125" />
                                        </div>
                                        <div className="mt-4 text-white/50 text-xs font-mono uppercase tracking-widest">
                                            Now Playing via GhostLink
                                        </div>
                                    </div>
                                )}
                                {!viewingStatus.mediaType && (
                                    <div className="p-8 text-center">
                                         <span className="text-2xl text-white font-medium leading-relaxed">
                                            {viewingStatus.text}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Caption Overlay (if media) */}
                            {viewingStatus.mediaType && viewingStatus.text && (
                                <div className="absolute bottom-24 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-center z-10">
                                    <p className="text-white text-lg font-medium">{viewingStatus.text}</p>
                                </div>
                            )}

                            {/* Reply Input */}
                            <div className="absolute bottom-0 w-full p-4 flex flex-col items-center gap-2 mb-4 z-20">
                                <div className="text-white/50 text-xs flex items-center gap-1 mb-2 drop-shadow-md">
                                    <Lock size={10} />
                                    Защищено сквозным шифрованием
                                </div>
                                <div className="w-full flex gap-2">
                                    <div className="flex-1 bg-black/40 backdrop-blur-md rounded-full h-10 border border-white/20 flex items-center px-4 hover:bg-black/60 transition-colors cursor-pointer">
                                        <span className="text-white/70 text-sm">Ответить...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === CHAT DETAIL SCREEN === */}
                    {screen === 'CHAT_DETAIL' && currentChat && (
                        <>
                            {/* Header */}
                             <div className={`${t.headerBg} p-2 flex items-center gap-2 shadow-sm z-10 transition-colors`}>
                                <button onClick={() => setScreen('HOME')} className="p-1 rounded-full hover:bg-black/10 text-white">
                                    <ArrowLeft size={22} className={t.headerText} />
                                </button>
                                <div onClick={() => setScreen('CONTACT_INFO')} className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-black/10 p-1 rounded-lg transition-colors">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${currentChat.color || 'bg-zinc-600'} text-white`}>
                                        {currentChat.isGroup ? <Users size={16} /> : currentChat.avatar}
                                    </div>
                                    <div>
                                        <h4 className={`font-bold text-base leading-tight truncate w-40 ${t.headerText}`}>{currentChat.name}</h4>
                                        <p className={`text-[11px] ${theme === 'light' ? 'text-white/80' : 'text-zinc-400'}`}>
                                            {currentChat.isGroup ? 'Участники: Alice, Bob, Вы' : 'Онлайн через Mesh'}
                                        </p>
                                    </div>
                                </div>
                                <div className={`flex gap-4 pr-2 items-center ${theme === 'light' ? 'text-white' : 'text-zinc-400'}`}>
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
                                className={`flex-1 p-3 space-y-2 overflow-y-auto ${t.chatBg}`} 
                                ref={chatBodyRef}
                                style={{backgroundImage: t.chatPattern, backgroundSize: '20px 20px'}}
                            >
                                 <div className={`${t.systemMsg} p-2 rounded-lg text-xs text-center mb-4 mx-4 shadow-sm`}>
                                     <Lock size={10} className="inline mr-1" />
                                     Сообщения зашифрованы. Никто, даже GhostLink, не может их прочитать.
                                 </div>

                                 {currentMessages.map(msg => (
                                     <div 
                                        key={msg.id} 
                                        className={`flex flex-col max-w-[80%] ${msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'} mb-1 group`}
                                        onClick={() => setSelectedMessageId(selectedMessageId === msg.id ? null : msg.id)}
                                     >
                                         <div className={`relative px-3 py-1.5 rounded-lg text-sm shadow-sm min-w-[100px] cursor-pointer ${
                                             msg.sender === 'me' 
                                             ? `${t.outgoingBubble} ${t.outgoingText} rounded-tr-none` 
                                             : `${t.incomingBubble} ${t.incomingText} rounded-tl-none`
                                         }`}>
                                             {/* Sender Name in Group */}
                                             {currentChat.isGroup && msg.sender !== 'me' && (
                                                 <div className={`text-xs font-bold mb-1 ${
                                                     msg.senderName === 'Alice' ? 'text-purple-400' : 'text-orange-400'
                                                 }`}>
                                                     {msg.senderName || 'Unknown'}
                                                 </div>
                                             )}

                                             {msg.type === 'text' && msg.text}
                                             
                                             {/* Audio Message UI */}
                                             {msg.type === 'audio' && (
                                                 <div className="flex items-center gap-3 pr-2 py-1">
                                                     <div className="relative">
                                                         <button 
                                                             onClick={(e) => { e.stopPropagation(); togglePlayAudio(currentChat.id, msg.id); }}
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
                                                                    className={`w-1 rounded-full transition-all duration-300 ${msg.isPlaying ? 'animate-pulse bg-emerald-400' : theme === 'light' ? 'bg-zinc-400' : 'bg-white/50'}`}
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
                                                    msg.status === 'delivered' ? <CheckCheck size={12} className={theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'} /> :
                                                    <Check size={12} className={theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'} />
                                                )}
                                             </div>
                                         </div>
                                         
                                         {/* Context Menu for Deletion */}
                                         {selectedMessageId === msg.id && (
                                            <div className={`${t.inputBg} rounded-lg mt-1 p-1 flex shadow-lg animate-in slide-in-from-top-1 z-20 border ${t.divider}`}>
                                                <button className={`p-2 hover:bg-black/10 rounded`} title="Копировать">
                                                    <Copy size={16} className={t.icon} />
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); deleteMessage(currentChat.id, msg.id); }}
                                                    className="p-2 hover:bg-red-500/20 rounded" 
                                                    title="Удалить"
                                                >
                                                    <Trash size={16} className="text-red-400" />
                                                </button>
                                            </div>
                                         )}
                                     </div>
                                 ))}
                            </div>

                            {/* Input Area */}
                            <div className={`${t.headerBg === 'bg-[#008069]' ? 'bg-[#f0f2f5]' : t.headerBg} p-2 flex items-end gap-2 relative z-20`}>
                                {/* Emoji Picker Overlay */}
                                {showEmojiPicker && (
                                    <div className={`absolute bottom-full left-0 right-0 ${t.inputBg} border-t ${t.divider} p-2 grid grid-cols-8 gap-2 h-48 overflow-y-auto animate-in slide-in-from-bottom-5`}>
                                        {COMMON_EMOJIS.map(emoji => (
                                            <button 
                                                key={emoji}
                                                onClick={() => addEmoji(emoji)}
                                                className="text-2xl hover:bg-black/10 rounded p-1"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {isRecording ? (
                                    // RECORDING VOICE NOTE UI
                                    <div className="flex-1 flex items-center justify-between px-2 animate-in slide-in-from-bottom-2 duration-300">
                                        <div className="flex items-center gap-4">
                                            <div className="animate-pulse text-red-500 flex items-center gap-2 font-mono text-sm">
                                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                                {formatDuration(recordingTime)}
                                            </div>
                                            <span className={`${t.subText} text-xs uppercase tracking-wider`}>Запись...</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                onClick={() => setIsRecording(false)} 
                                                className={`p-3 ${t.icon} hover:text-red-500 transition-colors`}
                                            >
                                                <Trash2 size={24} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    // STANDARD INPUT UI with Voice Dictation
                                    <>
                                        <div 
                                            className={`p-2 cursor-pointer hover:opacity-80 transition-colors ${showEmojiPicker ? 'text-[#00a884]' : t.icon}`}
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                        >
                                            <Smile size={24} />
                                        </div>
                                        <div className={`flex-1 ${t.inputBg} rounded-2xl flex items-center px-4 py-2 min-h-[40px] shadow-sm relative`}>
                                            <input 
                                                className={`bg-transparent w-full ${t.textMain} text-sm focus:outline-none placeholder-zinc-500 pr-8`}
                                                placeholder={isDictating ? "Говорите..." : "Сообщение"}
                                                value={inputText}
                                                onChange={(e) => setInputText(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                                                onClick={() => setShowEmojiPicker(false)}
                                            />
                                            {/* Dictation Button */}
                                            <button 
                                                onClick={toggleDictation}
                                                className={`absolute right-2 p-1 rounded-full transition-all duration-300 ${
                                                    isDictating 
                                                    ? 'text-red-500 animate-pulse bg-red-500/10' 
                                                    : 'text-zinc-500 hover:text-[#00a884]'
                                                }`}
                                                title="Голосовой ввод текста"
                                            >
                                                {isDictating ? <Mic size={18} fill="currentColor" /> : <Mic2 size={18} />}
                                            </button>
                                        </div>
                                        <div className={`p-2 ${t.icon} cursor-pointer hover:opacity-80`}>
                                            <Plus size={24} />
                                        </div>
                                    </>
                                )}

                                {/* BIG MIC / SEND BUTTON */}
                                <button 
                                    onClick={() => {
                                        if (isRecording) handleSendAudio();
                                        else if (inputText) handleSendText();
                                        else setIsRecording(true);
                                    }}
                                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                                        isRecording 
                                        ? 'bg-red-500 hover:bg-red-600' 
                                        : `${t.fab} hover:opacity-90`
                                    }`}
                                >
                                    {isRecording ? (
                                        <Send size={24} className="text-white ml-1" />
                                    ) : inputText ? (
                                        <Send size={24} className={`${t.fabIcon} ml-0.5`} />
                                    ) : (
                                        <Mic size={24} className={t.fabIcon} />
                                    )}
                                </button>
                            </div>
                        </>
                    )}

                    {/* === CONTACT INFO SCREEN === */}
                    {screen === 'CONTACT_INFO' && currentChat && (
                        <div className={`absolute inset-0 z-50 flex flex-col overflow-y-auto ${t.chatBg}`}>
                            {/* Animated Header */}
                            <div className={`${t.headerBg} p-2 flex items-center gap-2 shadow sticky top-0 z-10`}>
                                <button onClick={() => setScreen('CHAT_DETAIL')} className="p-2 rounded-full hover:bg-black/10 text-white">
                                    <ArrowLeft size={22} />
                                </button>
                                <span className={`font-bold text-lg ${t.headerText}`}>Инфо</span>
                            </div>

                            <div className={`p-4 flex flex-col items-center border-b-[10px] border-[#0b141a]/10 ${t.inputBg} pb-8`}>
                                <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-4 relative shadow-2xl ${currentChat.color || 'bg-zinc-700'}`}>
                                    {currentChat.isGroup ? <Users size={64} className="text-zinc-300" /> : <User size={64} className="text-zinc-300" />}
                                    <div className="absolute bottom-2 right-2 w-8 h-8 bg-[#00a884] rounded-full border-4 border-white flex items-center justify-center">
                                        <Shield size={14} className="text-[#121b22]" fill="currentColor" />
                                    </div>
                                </div>
                                <h2 className={`text-2xl font-bold ${t.textMain} mb-1 text-center`}>{currentChat.name}</h2>
                                <p onClick={() => setScreen('LOCATION_VIEW')} className="text-zinc-400 text-sm mb-4 cursor-pointer">+7 999 ••• •• 42</p>
                                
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

                            <div className={`${t.inputBg} mb-3 shadow-sm`}>
                                <div className="p-4">
                                    <p className={`${t.subText} text-sm mb-1`}>О себе</p>
                                    <p className={`${t.textMain} text-base`}>{currentChat.isGroup ? 'Безопасный канал для координации Mesh сети.' : 'Журналист. Использую только P2P связь.'}</p>
                                </div>
                            </div>

                            <div className={`${t.inputBg} mb-3 shadow-sm`}>
                                <div className={`p-4 flex items-center gap-4 cursor-pointer ${t.itemHover}`}>
                                    <Bell size={20} className={t.subText} />
                                    <div className="flex-1">
                                        <p className={t.textMain}>Уведомления</p>
                                    </div>
                                </div>
                                <div className={`p-4 flex items-center gap-4 cursor-pointer ${t.itemHover}`}>
                                    <ImageIcon size={20} className={t.subText} />
                                    <div className="flex-1">
                                        <p className={t.textMain}>Видимость медиа</p>
                                    </div>
                                </div>
                            </div>

                            <div className={`${t.inputBg} mb-3 shadow-sm`}>
                                <div className={`p-4 flex items-center gap-4 cursor-pointer ${t.itemHover}`}>
                                    <Lock size={20} className={t.subText} />
                                    <div className="flex-1">
                                        <p className={t.textMain}>Шифрование</p>
                                        <p className={`text-xs ${t.subText}`}>Сообщения защищены сквозным шифрованием.</p>
                                    </div>
                                    <CheckCheck size={16} className="text-[#00a884]" />
                                </div>
                                <div className={`p-4 flex items-center gap-4 cursor-pointer ${t.itemHover}`}>
                                    <Clock size={20} className={t.subText} />
                                    <div className="flex-1">
                                        <p className={t.textMain}>Исчезающие сообщения</p>
                                        <p className={`text-xs ${t.subText}`}>24 часа</p>
                                    </div>
                                    <ChevronRight size={16} className={t.subText} />
                                </div>
                            </div>

                            <div className={`${t.inputBg} mb-8 shadow-sm`}>
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-red-500/10 transition-colors">
                                    <Ban size={20} className="text-red-400" />
                                    <p className="text-red-400 font-bold">Заблокировать</p>
                                </div>
                                <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-red-500/10 transition-colors">
                                    <Flag size={20} className="text-red-400" />
                                    <p className="text-red-400 font-bold">Пожаловаться</p>
                                </div>
                            </div>

                            <div className={`pb-8 text-center text-xs ${t.subText} font-mono`}>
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
                                <h2 className="text-2xl font-bold mb-1 text-white">Alice (Журналист)</h2>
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
                            <div className={`${t.headerBg} px-4 py-3 flex items-center gap-4 shadow-sm z-10`}>
                                <button onClick={() => setScreen('HOME')} className="text-white"><ArrowLeft size={20} /></button>
                                <span className={`font-bold text-xl ${t.headerText}`}>Настройки</span>
                            </div>
                            
                            <div className={`flex-1 overflow-y-auto ${t.appBg}`}>
                                {/* Profile */}
                                <div className={`flex items-center gap-4 p-4 border-b ${t.divider} ${t.itemHover} cursor-pointer`}>
                                    <div className="w-16 h-16 bg-zinc-700 rounded-full flex items-center justify-center">
                                        <User size={32} className="text-zinc-400" />
                                    </div>
                                    <div>
                                        <h3 className={`font-bold text-lg ${t.textMain}`}>Моя Личность</h3>
                                        <p className={`text-sm ${t.subText} font-mono`}>ID: {identity?.substring(0, 12)}...</p>
                                    </div>
                                </div>

                                <div className="p-4 space-y-6">
                                    
                                    {/* Appearance Section */}
                                    <div>
                                        <h4 className="text-[#00a884] text-sm font-bold mb-3 uppercase">Внешний Вид</h4>
                                        <div className="space-y-4">
                                             <div className="flex justify-between items-center">
                                                <div className="flex gap-3 items-center">
                                                    {theme === 'light' ? <Sun size={20} className={t.subText} /> : <Moon size={20} className={t.subText} />}
                                                    <div>
                                                        <div className={`text-sm ${t.textMain}`}>Тема оформления</div>
                                                        <div className={`text-xs ${t.subText}`}>{theme === 'light' ? 'Светлая (Day)' : 'Тёмная (Night)'}</div>
                                                    </div>
                                                </div>
                                                <div className="flex bg-zinc-700/20 p-1 rounded-lg">
                                                    <button 
                                                        onClick={() => setTheme('light')}
                                                        className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow text-black' : 'text-zinc-500'}`}
                                                    >
                                                        <Sun size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => setTheme('dark')}
                                                        className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-[#2a3942] shadow text-white' : 'text-zinc-500'}`}
                                                    >
                                                        <Moon size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Privacy Section */}
                                    <div>
                                        <h4 className="text-[#00a884] text-sm font-bold mb-3 uppercase">Приватность и Безопасность</h4>
                                        <div className="space-y-4">
                                            
                                            {/* Share Button (NEW) */}
                                            <div 
                                                onClick={() => setScreen('SHARE_GUIDE')}
                                                className={`flex justify-between items-center cursor-pointer p-3 rounded-lg border border-emerald-500/20 bg-emerald-900/10 hover:bg-emerald-900/20 transition-colors`}
                                            >
                                                <div className="flex gap-3 items-center">
                                                    <Share2 size={20} className="text-emerald-500" />
                                                    <div>
                                                        <div className={`text-sm font-bold ${t.textMain}`}>Глобальный Доступ (DEMO)</div>
                                                        <div className={`text-xs ${t.subText}`}>Как показать другу в другом городе?</div>
                                                    </div>
                                                </div>
                                                <ChevronRight size={16} className={t.subText} />
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-3 items-center">
                                                    <EyeOff size={20} className={t.subText} />
                                                    <div>
                                                        <div className={`text-sm ${t.textMain}`}>Стелс Режим</div>
                                                        <div className={`text-xs ${t.subText}`}>Маскировать трафик под HTTPS</div>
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
                                                    <Lock size={20} className={t.subText} />
                                                    <div>
                                                        <div className={`text-sm ${t.textMain}`}>Блокировка Приложения</div>
                                                        <div className={`text-xs ${t.subText}`}>Биометрический вход</div>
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
            <div className="hidden lg:block w-80 space-y-6 self-start mt-20">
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

export default App;