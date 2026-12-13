export enum NodeType {
  LOCAL = 'LOCAL',
  PEER = 'PEER',
  RELAY = 'RELAY',
  TARGET = 'TARGET'
}

export interface Node {
  id: string;
  type: NodeType;
  x?: number;
  y?: number;
  status: 'active' | 'connecting' | 'dormant';
}

export interface Link {
  source: string | Node;
  target: string | Node;
  encrypted: boolean;
  type: 'direct' | 'relay';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'enc' | 'dht';
  message: string;
}

export enum TabView {
  SIMULATION = 'SIMULATION',
  STEALTH = 'STEALTH',
  IDENTITY = 'IDENTITY',
  MESH = 'MESH',
  INTERFACE = 'INTERFACE',
  ARCHITECTURE = 'ARCHITECTURE',
  BUILD = 'BUILD',
  SECURITY = 'SECURITY', // New: Red Team
  BRANDING = 'BRANDING', // New: Logo & Names
  CODE = 'CODE'
}

// New Types for Crypto Lab
export interface ChatMessage {
    id: number;
    sender: 'Alice' | 'Bob';
    text: string;
    keyUsed: string;
    encrypted: string;
}

export interface RatchetState {
    rootKey: string;
    chainKey: string;
    nextHeaderKey: string;
}