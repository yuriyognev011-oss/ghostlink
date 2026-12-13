/* ghostPeer.ts — сетевой модуль GhostLink.
 * Сигнальный сервер: ЛОКАЛЬНЫЙ PeerServer (npx peer --port 9000).
 */
import Peer from 'peerjs';
import type { DataConnection } from 'peerjs';

export type GhostStatus = 'offline' | 'connecting' | 'online' | 'error';

export interface GhostMessage { from: string; text: string; ts: number; }

let peer: Peer | null = null;
let myId = '';
let status: GhostStatus = 'offline';
const conns = new Map<string, DataConnection>();
const opening = new Set<string>();
const outbox = new Map<string, Array<{ type: string; text: string; ts: number; from: string }>>();
const waitTimers = new Map<string, number>();
const statusSubs: Array<(s: GhostStatus) => void> = [];
const messageSubs: Array<(m: GhostMessage) => void> = [];
const openSubs: Array<(id: string) => void> = [];
const closeSubs: Array<(id: string) => void> = [];

function setStatus(s: GhostStatus): void {
  status = s;
  for (const fn of statusSubs) {
    try { fn(s); } catch (e) { console.error(e); }
  }
}

export function getStatus(): GhostStatus { return status; }

export function getMyId(): string { return myId; }

export function onStatus(fn: (s: GhostStatus) => void): () => void {
  statusSubs.push(fn);
  try { fn(status); } catch (e) { console.error(e); }
  return () => {
    const i = statusSubs.indexOf(fn);
    if (i >= 0) statusSubs.splice(i, 1);
  };
}

export function onMessage(fn: (m: GhostMessage) => void): () => void {
  messageSubs.push(fn);
  return () => {
    const i = messageSubs.indexOf(fn);
    if (i >= 0) messageSubs.splice(i, 1);
  };
}

export function onPeerOpen(fn: (id: string) => void): () => void {
  openSubs.push(fn);
  return () => {
    const i = openSubs.indexOf(fn);
    if (i >= 0) openSubs.splice(i, 1);
  };
}

export function onPeerClose(fn: (id: string) => void): () => void {
  closeSubs.push(fn);
  return () => {
    const i = closeSubs.indexOf(fn);
    if (i >= 0) closeSubs.splice(i, 1);
  };
}

const SIGNAL_PORT = 9000;

function peerOptions(): Peer.Options {
  return {
    host: window.location.hostname,
    port: SIGNAL_PORT,
    path: '/',
    secure: window.location.protocol === 'https:',
    debug: 1,
  };
}

function clearWait(to: string): void {
  const t = waitTimers.get(to);
  if (t !== undefined) {
    window.clearTimeout(t);
    waitTimers.delete(to);
  }
}

function flushOutbox(conn: DataConnection): void {
  const q = outbox.get(conn.peer);
  if (!q || q.length === 0) return;
  outbox.delete(conn.peer);
  for (const msg of q) {
    try { conn.send(msg); } catch (e) { console.error('[GhostPeer] send из очереди:', e); }
  }
}

// Правило от glare (встречных соединений):
// инициатором всегда выступает сторона с «меньшим» ID.
function iShouldInitiate(to: string): boolean {
  return myId < to;
}

function tryConnect(to: string): void {
  if (!peer || opening.has(to)) return;
  const c = conns.get(to);
  if (c && c.open) return;
  opening.add(to);
  try {
    const conn = peer.connect(to, { reliable: true });
    wire(conn);
  } catch (e) {
    console.error('[GhostPeer] connect:', e);
    opening.delete(to);
  }
}

function wire(conn: DataConnection): void {
  conn.on('open', () => {
    conns.set(conn.peer, conn);
    opening.delete(conn.peer);
    clearWait(conn.peer);
    flushOutbox(conn);
    for (const fn of openSubs) {
      try { fn(conn.peer); } catch (e) { console.error(e); }
    }
  });
  conn.on('data', (raw: unknown) => {
    try {
      const d = (typeof raw === 'string') ? JSON.parse(raw) : raw;
      const m = d as { type?: string; text?: string; ts?: number; from?: string };
      if (m && m.type === 'text' && typeof m.text === 'string') {
        const msg: GhostMessage = {
          from: m.from || conn.peer,
          text: m.text,
          ts: m.ts || Date.now(),
        };
        for (const fn of messageSubs) {
          try { fn(msg); } catch (e) { console.error(e); }
        }
        try { conn.send({ type: 'ack', ts: m.ts }); } catch (e) { console.error(e); }
      }
    } catch (e) {
      console.error('[GhostPeer] битый пакет', e);
    }
  });
  conn.on('close', () => {
    conns.delete(conn.peer);
    opening.delete(conn.peer);
    clearWait(conn.peer);
    for (const fn of closeSubs) {
      try { fn(conn.peer); } catch (e) { console.error(e); }
    }
  });
  conn.on('error', (err: unknown) => {
    console.error('[GhostPeer] соединение:', err);
    conns.delete(conn.peer);
    opening.delete(conn.peer);
    clearWait(conn.peer);
  });
}

export function start(id: string): void {
  myId = id;
  if (peer) {
    try { peer.destroy(); } catch (e) { console.error(e); }
    peer = null;
  }
  conns.clear();
  opening.clear();
  outbox.clear();
  for (const t of waitTimers.values()) window.clearTimeout(t);
  waitTimers.clear();
  setStatus('connecting');
  peer = new Peer(id, peerOptions());

  peer.on('open', (realId: string) => {
    myId = realId;
    setStatus('online');
    for (const fn of openSubs) {
      try { fn(realId); } catch (e) { console.error(e); }
    }
  });

  // Входящее соединение началось — гасим таймер ожидания:
  // собеседник уже позвонил, дублировать звонок не нужно.
  peer.on('connection', (conn: DataConnection) => {
    clearWait(conn.peer);
    wire(conn);
  });

  peer.on('disconnected', () => {
    setStatus('offline');
    try { if (peer) peer.reconnect(); } catch (e) { console.error(e); }
  });

  peer.on('error', (err: unknown) => {
    const t = (err as { type?: string }).type || '';
    console.error('[GhostPeer] ошибка:', err);
    if (t === 'unavailable-id') {
      const alt = id + '-' + Math.random().toString(36).slice(2, 6);
      console.warn('[GhostPeer] ID занят, пробую другой:', alt);
      start(alt);
    } else if (t === 'peer-unavailable') {
      // собеседник офлайн. Разблокируем соединение и попробуем позже,
      // если в очереди к нему что-то осталось.
      const m = (err as { message?: string }).message || '';
      const bad = m.split(' ').pop() || '';
      if (bad) {
        opening.delete(bad);
        window.setTimeout(() => {
          if (outbox.get(bad) && outbox.get(bad)!.length > 0) tryConnect(bad);
        }, 3000);
      }
    } else if (t === 'webrtc' || t === 'network') {
      // шум WebRTC-переговоров — статус не трогаем
    } else {
      setStatus('error');
    }
  });
}

export function stop(): void {
  if (peer) {
    try { peer.destroy(); } catch (e) { console.error(e); }
    peer = null;
  }
  conns.clear();
  opening.clear();
  outbox.clear();
  for (const t of waitTimers.values()) window.clearTimeout(t);
  waitTimers.clear();
  setStatus('offline');
}

export function send(to: string, text: string): boolean {
  if (!peer || !text) return false;

  // Предохранитель: отправка самому себе запрещена.
  if (to === myId) {
    console.warn('[GhostPeer] блокировка: адресат = собственный ID (' + to + '). В чате открыт свой ID вместо чужого.');
    return false;
  }

  const msg = { type: 'text', text: text, ts: Date.now(), from: myId };

  const conn = conns.get(to);
  if (conn && conn.open) {
    try {
      conn.send(msg);
      return true;
    } catch (e) {
      console.error('[GhostPeer] send:', e);
      conns.delete(to);
    }
  }

  // Канала нет — сообщение в очередь.
  const q = outbox.get(to) || [];
  q.push(msg);
  outbox.set(to, q);

  if (iShouldInitiate(to)) {
    // Мы «меньшие» — звоним сами, ровно одно соединение.
    tryConnect(to);
  } else {
    // Мы «большие» — ждём входящее соединение от собеседника.
    // Запасной вариант: через 4 секунды, если канал так и не открылся
    // и в очереди к собеседнику есть неотправленное — подключаемся сами.
    if (!waitTimers.has(to)) {
      const t = window.setTimeout(() => {
        waitTimers.delete(to);
        const c = conns.get(to);
        const qq = outbox.get(to);
        if ((!c || !c.open) && qq && qq.length > 0) tryConnect(to);
      }, 4000);
      waitTimers.set(to, t);
    }
  }
  return true;
}

// Собираем всё в один объект для удобства
const GhostPeer = {
  start, stop, send,
  getStatus, getMyId,
  onStatus, onMessage, onPeerOpen, onPeerClose,
};

// Единственный экспорт по умолчанию — объект, а не класс.
// Использование: GhostPeer.start(id) — БЕЗ "new".
export default GhostPeer;
