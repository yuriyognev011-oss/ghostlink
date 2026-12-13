// patch2.cjs — авто-редактор App.tsx для GhostLink (вариант с файлами в корне проекта)
const fs = require('fs');
const path = require('path');

const root = __dirname;
const candidates = [
    path.join(root, 'App.tsx'),
    path.join(root, 'src', 'App.tsx')
];
const appPath = candidates.find(p => fs.existsSync(p));
if (!appPath) {
    console.log('[FAIL] App.tsx не найден ни в корне, ни в src/. Запусти скрипт из папки проекта.');
    process.exit(1);
}
console.log('[INFO] Найден файл: ' + appPath);

let code = fs.readFileSync(appPath, 'utf8');
fs.writeFileSync(appPath + '.bak', code);
console.log('[INFO] Резервная копия: ' + appPath + '.bak');

const ok = [];
const fail = [];

function tryPatch(name, fn) {
    try {
        const r = fn();
        if (r) { ok.push(name); console.log('[OK]   ' + name); }
        else   { fail.push(name); console.log('[FAIL] ' + name); }
    } catch (e) {
        fail.push(name);
        console.log('[FAIL] ' + name + ' :: ' + e.message);
    }
}

function replaceBlock(src, startMarker, endMarker, replacement) {
    const s = src.indexOf(startMarker);
    if (s === -1) return null;
    const e = src.indexOf(endMarker, s + startMarker.length);
    if (e === -1) return null;
    return src.slice(0, s) + replacement + src.slice(e + endMarker.length);
}

// --- 1. Импорт GhostPeer ---
tryPatch('import GhostPeer', () => {
    if (code.includes("from './ghostPeer'")) return true;
    const needle = "} from 'lucide-react';";
    if (!code.includes(needle)) return false;
    code = code.replace(needle, needle + "\nimport { GhostPeer } from './ghostPeer';");
    return true;
});

// --- 2. Состояние сети ---
tryPatch('network state', () => {
    if (code.includes('peerRef')) return true;
    const anchor = 'const recognitionRef = useRef<any>(null);';
    if (!code.includes(anchor)) return false;
    const insert = anchor + `
    const peerRef = useRef<any>(null);
    const [myId, setMyId] = useState<string>('');
    const [connStatus, setConnStatus] = useState<string>('подключение...');`;
    code = code.replace(anchor, insert);
    return true;
});

// --- 3. Новый handleLogin ---
tryPatch('handleLogin', () => {
    if (code.includes('peer.onReady')) return true;
    const newFn = `    const handleLogin = () => {
        try {
            const peer = new GhostPeer();
            peerRef.current = peer;
            peer.onReady = (id: string) => {
                setMyId(id);
                setConnStatus('в сети');
                setIdentity(id.slice(0, 14));
            };
            peer.onMessage = (fromId: string, text: string) => {
                const msg: Message = {
                    id: Date.now(),
                    text,
                    type: 'text',
                    sender: 'them',
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    status: 'read'
                };
                setChats(prev => {
                    const target = prev.find(c => c.name === 'Ghost ' + fromId);
                    if (target) {
                        setMessages(m => ({ ...m, [target.id]: [...(m[target.id] || []), msg] }));
                        return prev.map(c => c.name === 'Ghost ' + fromId ? { ...c, lastMsg: text, time: msg.time, unread: c.unread + 1 } : c);
                    }
                    const newChat: Chat = { id: Date.now(), name: 'Ghost ' + fromId, lastMsg: text, time: msg.time, unread: 1, avatar: 'G', isGroup: false };
                    setMessages(m => ({ ...m, [newChat.id]: [...(m[newChat.id] || []), msg] }));
                    return [newChat, ...prev];
                });
            };
            peer.onStatus = (s: string) => { console.log('[GhostPeer]', s); };
            setScreen('HOME');
        } catch (e) {
            console.error('GhostPeer init failed', e);
        }
    };`;
    const res = replaceBlock(code, 'const handleLogin = () => {', '\n    };', newFn);
    if (!res) return false;
    code = res;
    return true;
});

// --- 4. Новый handleSendText ---
tryPatch('handleSendText', () => {
    if (code.includes('peerRef.current.send(')) return true;
    const newFn = `    const handleSendText = () => {
        if (!inputText.trim() || !activeChatId) return;
        const chat = chats.find(c => c.id === activeChatId);
        const newMsg: Message = {
            id: Date.now(),
            text: inputText,
            type: 'text',
            sender: 'me',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'sent'
        };
        let delivered = false;
        if (chat && chat.name.startsWith('Ghost ') && peerRef.current) {
            delivered = peerRef.current.send(chat.name.replace('Ghost ', ''), inputText);
            if (delivered) newMsg.status = 'delivered';
        }
        addMessage(activeChatId, newMsg);
        setInputText('');
        setShowEmojiPicker(false);
    };`;
    const res = replaceBlock(code, 'const handleSendText = () => {', '\n    };', newFn);
    if (!res) return false;
    code = res;
    return true;
});

// --- 4b. Честные статусы для Ghost-чатов (без фейковых таймеров) ---
tryPatch('honest statuses', () => {
    if (code.includes('isGhostChat')) return true;
    const anchor = '        // Simulate delivery/read status updates';
    if (!code.includes(anchor)) return false;
    code = code.replace(anchor, anchor + `
        const isGhostChat = (chats.find(c => c.id === chatId)?.name || '').startsWith('Ghost ');`);

    const t1 = `        setTimeout(() => {
            setMessages(prev => ({
                ...prev,
                [chatId]: prev[chatId].map(m => m.id === msg.id ? {...m, status: 'delivered'} : m)
            }));
        }, 1000);`;
    if (!code.includes(t1)) return false;
    code = code.replace(t1, t1.replace('        setTimeout(', '        if (!isGhostChat) setTimeout('));

    const t2 = `        setTimeout(() => {
             setMessages(prev => ({
                ...prev,
                [chatId]: prev[chatId].map(m => m.id === msg.id ? {...m, status: 'read'} : m)
            }));
        }, 2500);`;
    if (!code.includes(t2)) return false;
    code = code.replace(t2, t2.replace('        setTimeout(', '        if (!isGhostChat) setTimeout('));
    return true;
});

// --- 5. copyMyId + startNewChat ---
tryPatch('new chat functions', () => {
    if (code.includes('startNewChat')) return true;
    const anchor = '    if (wiped) {';
    if (!code.includes(anchor)) return false;
    const insert = `    const copyMyId = () => {
        if (!myId) return;
        navigator.clipboard.writeText(myId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const startNewChat = () => {
        const raw = prompt('Вставь ID собеседника (glk-...):', '');
        if (!raw || !raw.trim()) return;
        const clean = raw.trim();
        const existing = chats.find(c => c.name === 'Ghost ' + clean);
        if (existing) { handleOpenChat(existing.id); return; }
        const newChat: Chat = {
            id: Date.now(),
            name: 'Ghost ' + clean,
            lastMsg: 'Подключение...',
            time: 'сейчас',
            unread: 0,
            avatar: 'G',
            isGroup: false
        };
        setChats(prev => [newChat, ...prev]);
        handleOpenChat(newChat.id);
        if (peerRef.current) {
            peerRef.current.connect(clean)
                .then(() => setChats(prev => prev.map(c => c.id === newChat.id ? { ...c, lastMsg: 'Подключено' } : c)))
                .catch((e: any) => setChats(prev => prev.map(c => c.id === newChat.id ? { ...c, lastMsg: 'Не подключилось: ' + ((e && e.message) || 'проверь ID') } : c)));
        }
    };

` + anchor;
    code = code.replace(anchor, insert);
    return true;
});

// --- 5b. Клик на зелёной кнопке (FAB) ---
tryPatch('FAB onClick', () => {
    if (code.includes('} onClick={startNewChat}')) return true;
    const fabNeedle = '<MessageSquare className={t.fabIcon} size={24} />';
    const idx = code.indexOf(fabNeedle);
    if (idx === -1) return false;
    const divNeedle = 'cursor-pointer hover:opacity-90 transition-colors`}>';
    const dIdx = code.lastIndexOf(divNeedle, idx);
    if (dIdx === -1) return false;
    code = code.slice(0, dIdx) + 'cursor-pointer hover:opacity-90 transition-colors`} onClick={startNewChat}>' + code.slice(dIdx + divNeedle.length);
    return true;
});

// --- 6. ID в шапке ---
tryPatch('header ID', () => {
    if (code.includes('copyMyId')) {
        const needle = `<span className={\`font-bold text-xl \${t.headerText}\`}>GhostLink</span>`;
        if (!code.includes(needle)) return false;
        const replacement = `<div className="flex flex-col">
                                        <span className={\`font-bold text-xl \${t.headerText}\`}>GhostLink</span>
                                        <span onClick={copyMyId} className={\`text-[10px] cursor-pointer \${t.subText}\`} title="Нажми, чтобы скопировать ID">
                                            {myId ? \`\${myId} · \${connStatus}\` : 'сеть...'}
                                        </span>
                                    </div>`;
        code = code.replace(needle, replacement);
        return true;
    }
    return false;
});

fs.writeFileSync(appPath, code);

// --- 7. Проверка peerjs в package.json ---
let needInstall = false;
try {
    const pkgPath = path.join(root, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.dependencies = pkg.dependencies || {};
    if (!pkg.dependencies['peerjs']) {
        pkg.dependencies['peerjs'] = '^1.5.4';
        fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
        needInstall = true;
    }
} catch (e) {
    console.log('[WARN] Не удалось проверить package.json: ' + e.message);
}

console.log('');
if (needInstall) {
    console.log('[WARN] peerjs не установлен. Выполни:  npm install peerjs');
}
if (fail.length === 0) {
    console.log('=== ГОТОВО: все правки применены (' + ok.length + ') ===');
} else {
    console.log('=== ВНИМАНИЕ: есть сбои (' + fail.length + '): ' + fail.join(', ') + ' ===');
}
