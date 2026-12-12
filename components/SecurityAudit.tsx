import React from 'react';
import { AlertTriangle, CheckCircle, Shield, Eye, Database, Globe, Lock } from 'lucide-react';

const SecurityAudit: React.FC = () => {
    return (
        <div className="h-full flex flex-col gap-6 max-w-6xl mx-auto p-2">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Отчет Аудита Red Team</h2>
                    <p className="text-zinc-400">Анализ безопасности выполнен командой "Ghost Team 6" (Симуляция).</p>
                </div>
                <div className="flex gap-2">
                     <div className="bg-red-900/30 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-2">
                         <AlertTriangle size={16} /> УРОВЕНЬ УГРОЗЫ: ВЫСОКИЙ
                     </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto pb-4">
                
                {/* VULNERABILITY 1: TRAFFIC ANALYSIS */}
                <div className="bg-zinc-900 border border-red-500/30 rounded-xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10"><Eye size={64} className="text-red-500" /></div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded bg-red-900/50 flex items-center justify-center text-red-400 font-bold border border-red-500/50">1</div>
                        <h3 className="text-lg font-bold text-white">Анализ Трафика (Side-Channel)</h3>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">
                        <strong className="text-red-400">Атака:</strong> Даже с TLS 1.3 провайдер может анализировать тайминги пакетов. Если вы отправляете сообщение и сразу получаете пакет похожего размера, это подтверждает сессию чата в реальном времени, отличая её от обычного веб-серфинга.
                    </p>
                    <div className="bg-black p-4 rounded-lg border border-zinc-800">
                        <h4 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-2">
                            <Shield size={12} /> СТРАТЕГИЯ ЗАЩИТЫ
                        </h4>
                        <ul className="text-xs text-zinc-300 space-y-2">
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Внедрить пэддинг с постоянной скоростью (отправка пустых пакетов при простое).</li>
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Добавить случайный джиттер (задержку) к ACK пакетам (50-200мс).</li>
                        </ul>
                    </div>
                </div>

                {/* VULNERABILITY 2: DHT SYBIL ATTACK */}
                <div className="bg-zinc-900 border border-red-500/30 rounded-xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10"><Globe size={64} className="text-red-500" /></div>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="w-8 h-8 rounded bg-red-900/50 flex items-center justify-center text-red-400 font-bold border border-red-500/50">2</div>
                        <h3 className="text-lg font-bold text-white">Атака Сивиллы на DHT / Eclipse</h3>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">
                         <strong className="text-red-400">Атака:</strong> Атакующий запускает 10,000 вредоносных узлов. Они окружают ваш ID Узла в таблице маршрутизации Kademlia. Когда кто-то ищет вас, он находит только узлы атакующего, эффективно изолируя вас.
                    </p>
                    <div className="bg-black p-4 rounded-lg border border-zinc-800">
                        <h4 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-2">
                            <Shield size={12} /> СТРАТЕГИЯ ЗАЩИТЫ
                        </h4>
                        <ul className="text-xs text-zinc-300 space-y-2">
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Требовать Proof-of-Work (Крипто Пазл) для входа в DHT.</li>
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Разнообразная маршрутизация: Запрашивать несколько независимых путей для поиска пира.</li>
                        </ul>
                    </div>
                </div>

                {/* VULNERABILITY 3: BOOTSTRAP BLOCKING */}
                <div className="bg-zinc-900 border border-red-500/30 rounded-xl p-6 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-4 opacity-10"><Database size={64} className="text-red-500" /></div>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="w-8 h-8 rounded bg-red-900/50 flex items-center justify-center text-red-400 font-bold border border-red-500/50">3</div>
                        <h3 className="text-lg font-bold text-white">Блокировка Статического Бутстрапа</h3>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">
                         <strong className="text-red-400">Атака:</strong> Цензор скачивает приложение, извлекает файл `bootstrap_nodes.txt` и добавляет эти IP-адреса в черный список национального фаервола. Новые пользователи не могут подключиться.
                    </p>
                    <div className="bg-black p-4 rounded-lg border border-zinc-800">
                        <h4 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-2">
                            <Shield size={12} /> СТРАТЕГИЯ ЗАЩИТЫ
                        </h4>
                        <ul className="text-xs text-zinc-300 space-y-2">
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Domain Fronting (получение списка через Google/AWS CDN).</li>
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> Стеганография: Спрятать список IP внутри безобидной картинки на Imgur.</li>
                        </ul>
                    </div>
                </div>

                {/* VULNERABILITY 4: DEVICE COMPROMISE */}
                <div className="bg-zinc-900 border border-yellow-500/30 rounded-xl p-6 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-4 opacity-10"><Lock size={64} className="text-yellow-500" /></div>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="w-8 h-8 rounded bg-yellow-900/50 flex items-center justify-center text-yellow-400 font-bold border border-yellow-500/50">4</div>
                        <h3 className="text-lg font-bold text-white">Физическое изъятие (Терморектальный криптоанализ)</h3>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">
                         <strong className="text-yellow-400">Атака:</strong> Власти изымают разблокированный телефон. Хотя E2EE защищает передачу, локальная база данных (SQLite) содержит историю чатов.
                    </p>
                    <div className="bg-black p-4 rounded-lg border border-zinc-800">
                        <h4 className="text-xs font-bold text-emerald-500 mb-2 flex items-center gap-2">
                            <Shield size={12} /> СТРАТЕГИЯ ЗАЩИТЫ
                        </h4>
                        <ul className="text-xs text-zinc-300 space-y-2">
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> <b>Ложный Пароль:</b> Ввод специального фейкового PIN-кода мгновенно стирает БД.</li>
                            <li className="flex gap-2"><CheckCircle size={14} className="text-zinc-600" /> <b>Эфемерные Сообщения:</b> Авто-удаление сообщений старше 24 часов по умолчанию.</li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SecurityAudit;