import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import GhostPeer from './ghostPeer';

export const MyQrCode: React.FC<{ id: string; onBack: () => void }> = ({ id, onBack }) => {
    return (
        <div className="absolute inset-0 z-50 bg-[#121b22] flex flex-col items-center justify-center p-8">
            <button onClick={onBack} className="absolute top-4 left-4 p-2 rounded-full bg-[#1f2c34] text-[#e9edef] hover:bg-[#2a3942]">
                <ArrowLeft size={22} />
            </button>
            <h2 className="text-xl font-bold text-[#e9edef] mb-2">Мой Ghost ID</h2>
            <p className="text-[#8696a0] text-sm mb-6 text-center">Покажите этот QR собеседнику — он отсканирует его и напишет вам.</p>
            <div className="bg-white p-4 rounded-2xl">
                <QRCodeCanvas value={id} size={220} includeMargin />
            </div>
            <p className="mt-6 font-mono text-[#00a884] text-lg tracking-widest">{id}</p>
            <p className="text-[#8696a0] text-xs mt-2">Передавайте только проверенным людям</p>
        </div>
    );
};

export const QrScanner: React.FC<{ onScanned: (peerId: string) => void; onBack: () => void }> = ({ onScanned, onBack }) => {
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const handledRef = useRef(false);
    const startedRef = useRef(false);
    const [manualId, setManualId] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const safeStop = (s: Html5Qrcode | null) => {
            if (!s || !startedRef.current) return;
            startedRef.current = false;
            try {
                s.stop().catch(() => {});
            } catch (e) {
                // сканер уже остановлен — это нормально
            }
        };

        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;
        scanner.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 220, height: 220 } },
            (decodedText: string) => {
                if (handledRef.current) return;
                handledRef.current = true;
                const id = decodedText.trim().replace(/^ghostlink:\/\//, '');
                safeStop(scanner);
                onScanned(id);
            },
            () => { /* пропускаем кадры без кодов */ }
        ).then(() => {
            startedRef.current = true;
        }).catch(() => {
            // камера недоступна — не страшно, останется ручной ввод
        });

        return () => {
            safeStop(scannerRef.current);
        };
    }, []);

    const cleanId = (raw: string): string => raw.trim().replace(/^ghostlink:\/\//, '');

    const submitManual = () => {
        const id = cleanId(manualId);
        if (id.length < 4) {
            setError('Слишком короткий ID');
            return;
        }
        if (id === GhostPeer.getMyId()) {
            setError('Это ваш собственный ID. Введите ID СОБЕСЕДНИКА — его показывает «Мой QR» на его устройстве.');
            return;
        }
        setError('');
        onScanned(id);
    };

    return (
        <div className="absolute inset-0 z-50 bg-[#121b22] flex flex-col items-center justify-center">
            <button onClick={onBack} className="absolute top-4 left-4 z-10 p-2 rounded-full bg-[#1f2c34] text-[#e9edef] hover:bg-[#2a3942]">
                <ArrowLeft size={22} />
            </button>
            <h2 className="text-xl font-bold text-[#e9edef] mb-2">Сканирование QR</h2>
            <div id="qr-reader" className="w-64 h-64 rounded-2xl overflow-hidden border-2 border-[#00a884]" />
            <p className="text-[#8696a0] text-xs mt-4">Наведите камеру на QR-код Ghost ID</p>
            <p className="text-[#8696a0] text-xs mt-6 mb-2">— или введите ID вручную —</p>
            <div className="flex gap-2">
                <input
                    value={manualId}
                    onChange={(e) => { setManualId(e.target.value); setError(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') submitManual(); }}
                    placeholder="glk-xxxxxx"
                    className="bg-[#1f2c34] text-[#e9edef] rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00a884] w-44"
                />
                <button
                    onClick={submitManual}
                    className="bg-[#00a884] text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-[#008f72]"
                >
                    Открыть чат
                </button>
            </div>
            {error && (
                <p className="text-[#f15c6d] text-xs mt-3 text-center max-w-xs">{error}</p>
            )}
        </div>
    );
};
