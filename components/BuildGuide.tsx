import React, { useState } from 'react';
import { Terminal, Download, PenTool, Package, ShieldCheck, Cpu, Settings, Key, RefreshCw, Copy, Check } from 'lucide-react';

const BuildGuide: React.FC = () => {
    const [generatedKeys, setGeneratedKeys] = useState<{aes: string, uuid: string, shortId: string} | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const generateCredentials = () => {
        // Generate cryptographically strong random values in the browser
        const array = new Uint8Array(32);
        window.crypto.getRandomValues(array);
        const aesKey = Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
        
        const uuid = crypto.randomUUID();
        const shortId = Math.floor(Math.random() * 0xffffffff).toString(16);

        setGeneratedKeys({ aes: aesKey, uuid, shortId });
    };

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    return (
        <div className="h-full flex flex-col gap-6 max-w-6xl mx-auto">
             {/* Header */}
             <div className="flex items-center justify-between mb-2">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Протокол Сборки GhostLink</h2>
                    <p className="text-zinc-400">Стандартная Операционная Процедура (SOP) для компиляции дистрибутива.</p>
                </div>
                <div className="flex gap-2">
                    <div className="bg-zinc-900 px-3 py-1 rounded text-xs font-mono text-zinc-500 border border-zinc-800">Target: Android (APK)</div>
                    <div className="bg-zinc-900 px-3 py-1 rounded text-xs font-mono text-zinc-500 border border-zinc-800">Arch: arm64-v8a</div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 overflow-y-auto pr-2 flex-1">
                 
                 {/* Step 0: Configuration (NEW) */}
                 <div className="md:col-span-2 bg-zinc-900 border border-yellow-500/30 rounded-xl p-6 hover:border-yellow-500/50 transition-colors">
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3 text-yellow-400">
                            <div className="p-2 bg-yellow-900/20 rounded-lg"><Settings size={24} /></div>
                            <h3 className="text-xl font-bold">Шаг 0: Конфигурация (КРИТИЧНО)</h3>
                        </div>
                        <button 
                            onClick={generateCredentials}
                            className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-black font-bold rounded-lg text-sm transition-colors"
                        >
                            <RefreshCw size={16} />
                            Сгенерировать Ключи
                        </button>
                     </div>
                     
                     <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
                         Я не могу предоставить рабочий сервер (у меня нет карты для оплаты). <br/>
                         Используйте генератор выше, чтобы создать уникальные ключи для вашей сборки, затем вставьте их в код.
                     </p>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {/* Backend Config */}
                         <div className="bg-black p-4 rounded-lg border border-zinc-800 flex flex-col">
                             <h4 className="text-xs font-bold text-zinc-500 mb-3 uppercase flex items-center gap-2">
                                 <Key size={12} /> В файле: backend/bootstrap.go
                             </h4>
                             
                             <div className="space-y-4">
                                 <div>
                                     <div className="flex justify-between text-xs mb-1">
                                        <span className="text-red-400 font-mono">BootstrapListURL</span>
                                        <span className="text-zinc-600 italic">Создайте Gist!</span>
                                     </div>
                                     <div className="bg-zinc-900 p-2 rounded border border-zinc-800 text-xs text-zinc-500 font-mono truncate">
                                         https://gist.githubusercontent.com/...
                                     </div>
                                 </div>

                                 <div>
                                     <div className="flex justify-between text-xs mb-1">
                                        <span className="text-red-400 font-mono">SHARED_APP_SECRET</span>
                                        {generatedKeys && (
                                            <button 
                                                onClick={() => copyToClipboard(generatedKeys.aes, 'aes')}
                                                className="text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
                                            >
                                                {copiedField === 'aes' ? <Check size={10} /> : <Copy size={10} />} Copy
                                            </button>
                                        )}
                                     </div>
                                     <div className="bg-zinc-900 p-2 rounded border border-zinc-800 text-xs text-emerald-400 font-mono break-all min-h-[40px]">
                                         {generatedKeys ? generatedKeys.aes : "Нажми 'Сгенерировать Ключи'..."}
                                     </div>
                                 </div>
                             </div>
                         </div>

                         {/* VLESS Config */}
                         <div className="bg-black p-4 rounded-lg border border-zinc-800 flex flex-col">
                             <h4 className="text-xs font-bold text-zinc-500 mb-3 uppercase flex items-center gap-2">
                                 <Key size={12} /> В файле: client/config/vless.json
                             </h4>
                             
                             <div className="space-y-4">
                                 <div>
                                     <div className="flex justify-between text-xs mb-1">
                                        <span className="text-red-400 font-mono">address (Ваш IP)</span>
                                        <span className="text-zinc-600 italic">Купите VPS ($5/мес)</span>
                                     </div>
                                     <div className="bg-zinc-900 p-2 rounded border border-zinc-800 text-xs text-zinc-500 font-mono">
                                         0.0.0.0
                                     </div>
                                 </div>

                                 <div>
                                     <div className="flex justify-between text-xs mb-1">
                                        <span className="text-red-400 font-mono">users[0].id (UUID)</span>
                                        {generatedKeys && (
                                            <button 
                                                onClick={() => copyToClipboard(generatedKeys.uuid, 'uuid')}
                                                className="text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
                                            >
                                                {copiedField === 'uuid' ? <Check size={10} /> : <Copy size={10} />} Copy
                                            </button>
                                        )}
                                     </div>
                                     <div className="bg-zinc-900 p-2 rounded border border-zinc-800 text-xs text-emerald-400 font-mono break-all">
                                         {generatedKeys ? generatedKeys.uuid : "ожидание..."}
                                     </div>
                                 </div>
                             </div>
                         </div>
                     </div>
                 </div>

                 {/* Step 1: Prerequisites */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-emerald-500/30 transition-colors">
                     <div className="flex items-center gap-3 mb-4 text-emerald-400">
                         <div className="p-2 bg-emerald-900/20 rounded-lg"><Download size={24} /></div>
                         <h3 className="text-xl font-bold">1. Настройка Среды</h3>
                     </div>
                     <ul className="space-y-3 text-sm text-zinc-300 mb-6">
                         <li className="flex gap-3 items-center">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                             <span className="font-mono text-zinc-400">Go 1.21+</span>
                             <span className="text-xs text-zinc-500 ml-auto">Логика Ядра</span>
                         </li>
                         <li className="flex gap-3 items-center">
                             <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                             <span className="font-mono text-zinc-400">Flutter SDK</span>
                             <span className="text-xs text-zinc-500 ml-auto">UI Фреймворк</span>
                         </li>
                         <li className="flex gap-3 items-center">
                             <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                             <span className="font-mono text-zinc-400">Android Studio</span>
                             <span className="text-xs text-zinc-500 ml-auto">SDK & NDK</span>
                         </li>
                     </ul>
                     <div className="bg-black p-4 rounded-lg border border-zinc-800 font-mono text-xs text-zinc-400">
                         <div className="text-zinc-600 mb-2"># Установка инструментов gomobile</div>
                         <span className="text-emerald-500">$</span> go install golang.org/x/mobile/cmd/gomobile@latest<br/>
                         <span className="text-emerald-500">$</span> gomobile init
                     </div>
                 </div>

                 {/* Step 2: Bridge Generation */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
                     <div className="flex items-center gap-3 mb-4 text-blue-400">
                         <div className="p-2 bg-blue-900/20 rounded-lg"><Cpu size={24} /></div>
                         <h3 className="text-xl font-bold">2. Компиляция Ядра (FFI)</h3>
                     </div>
                     <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
                         Нам нужно скомпилировать Go P2P бэкенд в <code>.aar</code> библиотеку, чтобы Flutter мог вызывать функции шифрованной сети.
                     </p>
                     <div className="bg-black p-4 rounded-lg border border-zinc-800 font-mono text-xs text-zinc-400">
                         <div className="text-zinc-600 mb-2"># Генерация Java биндингов</div>
                         <span className="text-blue-500">$</span> cd backend/mobile<br/>
                         <span className="text-blue-500">$</span> gomobile bind -target=android -o ../../mobile/android/libs/ghostcore.aar .
                         <div className="mt-2 text-zinc-600 italic">>> Создан ghostcore.aar (12MB)</div>
                     </div>
                 </div>

                 {/* Step 3: APK Build */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-purple-500/30 transition-colors">
                     <div className="flex items-center gap-3 mb-4 text-purple-400">
                         <div className="p-2 bg-purple-900/20 rounded-lg"><Package size={24} /></div>
                         <h3 className="text-xl font-bold">3. Сборка Релизного APK</h3>
                     </div>
                     <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
                         Сборка Flutter UI и Go Ядра в финальный установочный пакет.
                     </p>
                     <div className="bg-black p-4 rounded-lg border border-zinc-800 font-mono text-xs text-zinc-400">
                         <div className="text-zinc-600 mb-2"># Компиляция "толстого" APK</div>
                         <span className="text-purple-500">$</span> cd mobile<br/>
                         <span className="text-purple-500">$</span> flutter pub get<br/>
                         <span className="text-purple-500">$</span> flutter build apk --release --split-per-abi --no-shrink
                     </div>
                 </div>

                 {/* Step 4: Signing */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-rose-500/30 transition-colors">
                     <div className="flex items-center gap-3 mb-4 text-rose-400">
                         <div className="p-2 bg-rose-900/20 rounded-lg"><ShieldCheck size={24} /></div>
                         <h3 className="text-xl font-bold">4. Цифровая Подпись</h3>
                     </div>
                     <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
                         Android требует подписи приложений. Мы генерируем самоподписанный сертификат.
                     </p>
                     <div className="bg-black p-4 rounded-lg border border-zinc-800 font-mono text-xs text-zinc-400 overflow-x-auto whitespace-pre">
<span className="text-zinc-600"># 1. Генерация Keystore</span>
<span className="text-rose-500">$</span> keytool -genkey -v -keystore ghost.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ghost

<span className="text-zinc-600"># 2. Подпись APK</span>
<span className="text-rose-500">$</span> apksigner sign --ks ghost.jks --out ghost-signed.apk build/app/outputs/flutter-apk/app-release.apk
                     </div>
                 </div>

             </div>
        </div>
    );
};

export default BuildGuide;