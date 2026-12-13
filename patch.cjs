// GhostLink patcher: sam vnosit vse pravki v src/App.tsx
const fs = require('fs');

const file = 'src/App.tsx';
if (!fs.existsSync(file)) {
    console.log('[FAIL] Ne naiden src/App.tsx. Zapusti skript iz kornya proekta (tam, gde package.json).');
    process.exit(1);
}

let code = fs.readFileSync(file, 'utf8');
fs.writeFileSync('src/App.tsx.bak', code);   // rezervnaya kopiya
code = code.replace(/^\uFEFF/, '');
code = code.replace(/\r\n/g, '\n');

const results = [];
const R = {"new_login": "    const handleLogin = async () => {\n        const saved = localStorage.getItem('ghostlink_identity');\n        let id = saved;\n        if (!id) {\n            const seed = crypto.getRandomValues(new Uint8Array(32));\n            const hash = await crypto.subtle.digest('SHA-256', seed);\n            id = 'ghost:' + Array.from(new Uint8Array(hash)).slice(0, 6)\n                .map((b: number) => b.toString(16).padStart(2, '0')).join('');\n            localStorage.setItem('ghostlink_identity', id);\n        }\n        setIdentity(id);\n        setScreen('HOME');\n\n        // Podnimaem nastoyashchiy setevoy uzel\n        if (!peerRef.current) {\n            peerRef.current = new GhostPeer();\n            peerRef.current.start(\n                (text: string) => addMessage(99, {\n                    id: Date.now(), text, type: 'text', sender: 'them',\n                    time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),\n                    status: 'read'\n                }),\n                (s: string) => setConnStatus(s)\n            ).then((my: string) => setMyId(my));\n        }\n    };", "new_send": "    const handleSendText = () => {\n        if(!inputText.trim() || !activeChatId) return;\n        const newMsg: Message = {\n            id: Date.now(),\n            text: inputText,\n            type: 'text',\n            sender: 'me',\n            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),\n            status: 'sent'\n        };\n        addMessage(activeChatId, newMsg);\n        // Realnaya otpravka sobesedniku\n        if (activeChatId === 99 && peerRef.current) peerRef.current.send(inputText);\n        setInputText('');\n        setShowEmojiPicker(false);\n    };\n\n    const connectToPeer = () => {\n        const id = prompt('Vvedi Ghost ID sobesednika:');\n        if (!id || !peerRef.current) return;\n        peerRef.current.connect(id.trim());\n        setChats(prev => prev.some(c => c.id === 99) ? prev : [\n            ...prev,\n            { id: 99, name: 'Ghost ' + id.trim().slice(0, 8), lastMsg: 'Podklyuchenie...', time: 'seychas', unread: 0, avatar: 'G', isGroup: false }\n        ]);\n        setActiveChatId(99);\n        setScreen('CHAT_DETAIL');\n        setShowEmojiPicker(false);\n    };", "new_state": "const recognitionRef = useRef<any>(null);\n    const peerRef = useRef<GhostPeer | null>(null);\n    const [myId, setMyId] = useState('');\n    const [connStatus, setConnStatus] = useState('');", "header_find": "<span className={`font-bold text-xl ${t.headerText}`}>GhostLink</span>", "header_repl": "<div className=\"flex flex-col\">\n                                    <span className={`font-bold text-xl ${t.headerText}`}>GhostLink</span>\n                                    <span\n                                        className={`text-[10px] ${t.subText} cursor-pointer hover:opacity-80`}\n                                        onClick={() => { if (myId) navigator.clipboard.writeText(myId); }}\n                                    >\n                                        {myId ? `${myId.slice(0, 14)}... ${connStatus} (nazhmi - kopirovat ID)` : 'set: zapuskaetsya...'}\n                                    </span>\n                                </div>", "fab_re": "<div className=\\{`w-14 h-14 \\$\\{t\\.fab\\} rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-colors`\\}>(\\s*)<MessageSquare className=\\{t\\.fabIcon\\} size=\\{24\\} \\/>", "fab_repl": "<div onClick={connectToPeer} className={`w-14 h-14 ${t.fab} rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-colors`}>$1<MessageSquare className={t.fabIcon} size={24} />"};

// 1. Import
if (code.includes("from './ghostPeer'")) {
    results.push('[SKIP] import uzhe est');
} else if (code.includes("} from 'lucide-react';")) {
    code = code.replace("} from 'lucide-react';", "} from 'lucide-react';\nimport { GhostPeer } from './ghostPeer';");
    results.push('[OK] import');
} else {
    results.push('[FAIL] import - yakor ne naiden');
}

// 2. State
if (code.includes(R.new_state)) {
    results.push('[SKIP] state uzhe est');
} else if (code.includes('const recognitionRef = useRef<any>(null);')) {
    code = code.replace('const recognitionRef = useRef<any>(null);', R.new_state);
    results.push('[OK] state');
} else {
    results.push('[FAIL] state - yakor ne naiden');
}

// 3. handleLogin
const loginRe = /    const handleLogin = \(\) => \{[\s\S]*?\n    \};/;
if (loginRe.test(code)) {
    code = code.replace(loginRe, R.new_login);
    results.push('[OK] handleLogin');
} else {
    results.push('[FAIL] handleLogin - yakor ne naiden');
}

// 4. handleSendText + connectToPeer
const sendRe = /    const handleSendText = \(\) => \{[\s\S]*?\n    \};/;
if (sendRe.test(code)) {
    code = code.replace(sendRe, R.new_send);
    results.push('[OK] handleSendText + connectToPeer');
} else {
    results.push('[FAIL] handleSendText - yakor ne naiden');
}

// 5. FAB: onClick
const fabRe = new RegExp(R.fab_re);
if (fabRe.test(code)) {
    code = code.replace(fabRe, R.fab_repl);
    results.push('[OK] FAB onClick');
} else {
    results.push('[FAIL] FAB - yakor ne naiden');
}

// 6. Header s ID
if (code.includes(R.header_find)) {
    code = code.replace(R.header_find, R.header_repl);
    results.push('[OK] header ID');
} else {
    results.push('[FAIL] header - yakor ne naiden');
}

// Proverka peerjs
try {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    if (pkg.dependencies && pkg.dependencies.peerjs) {
        results.push('[OK] peerjs ustanovlen');
    } else {
        results.push('[WARN] peerjs NE ustanovlen - vypolni: npm install peerjs');
    }
} catch (e) {
    results.push('[WARN] package.json ne chitaetsya');
}

fs.writeFileSync(file, code);
console.log('=== REZULTAT ===');
results.forEach(r => console.log(r));
console.log('Rezervnaya kopiya: src/App.tsx.bak');
console.log('Esli est [FAIL] - skopiruy ves etot vyvod soobshcheniy Alise.');
