// 2인 협동 멀티플레이어 룸 전송 계층 (PeerJS WebRTC P2P + 동일 브라우저 BroadcastChannel 하이브리드)
// - 6자리 숫자 방번호(예: 482913)로 별도 백엔드 없이 인터넷(다른 PC·모바일) 및 같은 브라우저 탭 간 실시간 연결 지원
// - 메시지 시퀀스 중복 제거 및 자동 연결 상태·하트비트 관리

import Peer, { type DataConnection } from 'peerjs';
import type { CharacterGender, GameDifficulty, InventoryItem } from '../../01-domain/entities/PlayerCharacter';
import type { CharacterOutfit } from '../../01-domain/entities/CharacterOutfit';
import type { GlitchMonsterState } from '../../02-application/use-cases/GlitchMonsterAI';

export type CoopRole = 'NONE' | 'HOST' | 'GUEST';
export type CoopStatus = 'IDLE' | 'CREATING' | 'WAITING' | 'CONNECTING' | 'CONNECTED' | 'ERROR';
export type CoopTransportKind = 'P2P' | 'LOCAL' | null;

export interface CoopPlayerProfile {
  name: string;
  gender: CharacterGender;
  outfit: CharacterOutfit;
  difficulty: GameDifficulty;
}

export interface RemotePartnerState {
  name: string;
  gender: CharacterGender;
  outfit: CharacterOutfit;
  x: number;
  y: number;
  yaw: number;
  facing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  motionState: 'IDLE' | 'WALK' | 'SPRINT' | 'CROUCH' | 'JUMP' | 'DASH';
  isCrouching: boolean;
  jumpOffsetZ: number;
  hidingWardrobeId: string | null;
  currentRoomName: string;
  hp: number;
  maxHp: number;
  isDead: boolean;
  isHoldingLantern: boolean;
  lastPickaxeSwingAt: number;
  lastSeenAt: number;
}

export interface CoopWorldSnapshot {
  layoutSeed?: number;
  collectedObjectIds: string[];
  blockHpByObjectId: Record<string, number>;
  litBrazierIds: string[];
  isExitRoomUnlocked: boolean;
  isSecretRoom26Unlocked: boolean;
  isRecipeDiscovered: boolean;
  inventory: InventoryItem[];
  altarSlotObjectIds: (string | null)[];
  oreShards: number;
  stageCleared?: boolean;
}

export interface CoopPingData {
  id: number;
  senderName: string;
  label: string;
  x: number;
  y: number;
  roomName: string;
  at: number;
}

export type CoopPacket =
  | { type: 'JOIN_PROBE'; profile: CoopPlayerProfile }
  | { type: 'HELLO'; role: 'HOST' | 'GUEST'; profile: CoopPlayerProfile; inGame: boolean }
  | {
      type: 'START_GAME';
      difficulty: GameDifficulty;
      layoutSeed?: number;
      worldSnapshot?: CoopWorldSnapshot;
    }
  | {
      type: 'PLAYER_STATE';
      state: Omit<RemotePartnerState, 'lastSeenAt'>;
    }
  | {
      type: 'WORLD_SYNC';
      snapshot: CoopWorldSnapshot;
      reason?: string;
    }
  | {
      type: 'MONSTER_SYNC';
      monster: GlitchMonsterState | null;
    }
  | {
      type: 'PING';
      ping: CoopPingData;
    }
  | { type: 'HEARTBEAT'; at: number }
  | { type: 'LEAVE'; senderName: string };

interface TransportEnvelope {
  senderId: string;
  seq: number;
  packet: CoopPacket;
}

export interface CoopTransportCallbacks {
  onStatusChange: (
    status: CoopStatus,
    info?: {
      roomCode?: string | null;
      transportKind?: CoopTransportKind;
      error?: string | null;
    }
  ) => void;
  onPacket: (packet: CoopPacket, via: 'P2P' | 'LOCAL') => void;
  onPartnerDisconnected: (reason: string) => void;
}

const PEER_PREFIX = 'kinghistory-coop-v1-';
const CHANNEL_PREFIX = 'kinghistory-coop-bc-v1-';

export function generateSixDigitRoomCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

export function normalizeRoomCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

/**
 * 6자리 방번호로부터 2인 협동 전용 결정론적 맵 시드 생성 (FNV-1a 32-bit)
 * — 방장과 게스트가 같은 방번호를 공유하면 어느 경로로 입장해도 15개 방·가구·문·유물 배치가 100% 동일하게 생성됨
 */
export function deriveLayoutSeedFromRoomCode(roomCode: string): number {
  const clean = normalizeRoomCode(roomCode) || '000000';
  let hash = 0x811c9dc5;
  const input = `kinghistory-room-${clean}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const seed = hash >>> 0;
  return seed === 0 ? 0x6d2b79f5 : seed;
}

function makeSenderId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

export class CoopRoomTransport {
  private readonly senderId = makeSenderId();
  private seq = 0;
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private channel: BroadcastChannel | null = null;
  private role: CoopRole = 'NONE';
  private roomCode: string | null = null;
  private transportKind: CoopTransportKind = null;
  private connected = false;
  private localPeerPresent = false;
  private callbacks: CoopTransportCallbacks | null = null;
  private seenSeqBySender = new Map<string, number>();
  private joinTimeoutId: number | null = null;
  private heartbeatIntervalId: number | null = null;
  private lastRemoteActivityAt = 0;
  private destroyed = false;

  public bindCallbacks(callbacks: CoopTransportCallbacks): void {
    this.callbacks = callbacks;
  }

  public getRoomCode(): string | null {
    return this.roomCode;
  }

  public getRole(): CoopRole {
    return this.role;
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public createRoom(
    hostProfile: CoopPlayerProfile,
    requestedCode?: string,
    retryCount = 0
  ): string {
    this.disconnect(false);
    this.destroyed = false;
    this.role = 'HOST';

    const code =
      requestedCode && normalizeRoomCode(requestedCode).length === 6
        ? normalizeRoomCode(requestedCode)
        : generateSixDigitRoomCode();
    this.roomCode = code;

    this.callbacks?.onStatusChange('CREATING', {
      roomCode: code,
      transportKind: null,
      error: null,
    });

    // 1. 동일 브라우저 탭 간 즉시 연결용 BroadcastChannel 개설
    this.openBroadcastChannel(code, hostProfile);

    // 2. 원격 인터넷/다른 기기 연결용 PeerJS 호스트 개설
    try {
      const peer = new Peer(`${PEER_PREFIX}${code}`, {
        debug: 0,
        config: { iceServers: ICE_SERVERS },
      });
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed || this.peer !== peer) return;
        if (!this.connected) {
          this.callbacks?.onStatusChange('WAITING', {
            roomCode: code,
            transportKind: this.transportKind,
            error: null,
          });
        }
      });

      peer.on('connection', (incomingConn) => {
        if (this.destroyed || this.peer !== peer) {
          incomingConn.close();
          return;
        }
        // 이미 다른 P2P 게스트가 접속 중이면 새 연결 거절 (2인 전용)
        if (this.conn && this.conn.open) {
          incomingConn.on('open', () => {
            incomingConn.close();
          });
          return;
        }
        this.attachDataConnection(incomingConn, hostProfile);
      });

      peer.on('error', (err) => {
        if (this.destroyed || this.peer !== peer) return;
        const errType = (err as { type?: string } | null)?.type ?? '';
        if (errType === 'unavailable-id' && retryCount < 3) {
          // 동일 방번호가 이미 사용 중이면 자동으로 새 6자리 번호 발급
          this.createRoom(hostProfile, undefined, retryCount + 1);
          return;
        }
        // P2P 시그널링 실패 시에도 같은 브라우저 탭 협동(LOCAL)은 대기 유지
        if (!this.connected) {
          this.callbacks?.onStatusChange('WAITING', {
            roomCode: code,
            transportKind: 'LOCAL',
            error:
              '원격 P2P 서버 연결이 지연되어 로컬 탭 대기 상태로 전환되었습니다. 같은 브라우저 새 탭에서 이 방번호로 바로 입장할 수 있습니다.',
          });
        }
      });
    } catch {
      this.callbacks?.onStatusChange('WAITING', {
        roomCode: code,
        transportKind: 'LOCAL',
        error: null,
      });
    }

    // 시그널링 지연 시에도 1.2초 안에 방번호를 즉시 표시하여 대기 가능하도록 처리
    window.setTimeout(() => {
      if (!this.destroyed && this.role === 'HOST' && this.roomCode === code && !this.connected) {
        this.callbacks?.onStatusChange('WAITING', {
          roomCode: code,
          transportKind: this.transportKind,
          error: null,
        });
      }
    }, 1200);

    return code;
  }

  public joinRoom(rawCode: string, guestProfile: CoopPlayerProfile): boolean {
    const code = normalizeRoomCode(rawCode);
    if (code.length !== 6) {
      this.callbacks?.onStatusChange('ERROR', {
        roomCode: null,
        transportKind: null,
        error: '방번호는 6자리 숫자여야 합니다. (예: 482913)',
      });
      return false;
    }

    this.disconnect(false);
    this.destroyed = false;
    this.role = 'GUEST';
    this.roomCode = code;

    this.callbacks?.onStatusChange('CONNECTING', {
      roomCode: code,
      transportKind: null,
      error: null,
    });

    // 1. 동일 브라우저 탭 호스트 탐색 (즉시 응답)
    this.openBroadcastChannel(code, guestProfile);
    this.postViaBroadcast({ type: 'JOIN_PROBE', profile: guestProfile });

    // 2. 원격 기기 호스트로 PeerJS WebRTC 연결 시도
    let peerUnavailable = false;
    try {
      const guestPeerId = `${PEER_PREFIX}${code}-g-${Math.random().toString(36).slice(2, 7)}`;
      const peer = new Peer(guestPeerId, {
        debug: 0,
        config: { iceServers: ICE_SERVERS },
      });
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed || this.peer !== peer) return;
        const conn = peer.connect(`${PEER_PREFIX}${code}`, { reliable: true });
        this.attachDataConnection(conn, guestProfile);
      });

      peer.on('error', (err) => {
        if (this.destroyed || this.peer !== peer) return;
        const errType = (err as { type?: string } | null)?.type ?? '';
        if (errType === 'peer-unavailable') {
          peerUnavailable = true;
          // BroadcastChannel 로컬 호스트 응답 여유(1.6초) 후에도 미연결이면 방 없음 안내
          window.setTimeout(() => {
            if (!this.destroyed && !this.connected && this.role === 'GUEST' && this.roomCode === code) {
              this.callbacks?.onStatusChange('ERROR', {
                roomCode: code,
                transportKind: null,
                error: `방번호 [${code}] 방을 찾을 수 없습니다. 방장이 먼저 방을 만들었는지 확인하세요.`,
              });
            }
          }, 1600);
        }
      });
    } catch {
      // PeerJS 초기화 예외 시 BroadcastChannel 대기
    }

    // 전체 접속 타임아웃 (10초)
    this.joinTimeoutId = window.setTimeout(() => {
      if (!this.destroyed && !this.connected && this.role === 'GUEST' && this.roomCode === code) {
        this.callbacks?.onStatusChange('ERROR', {
          roomCode: code,
          transportKind: null,
          error: peerUnavailable
            ? `방번호 [${code}] 방을 찾을 수 없습니다. 방번호를 다시 확인해 주세요.`
            : `방번호 [${code}] 연결 시간이 초과되었습니다. 방장이 대기 중인지 확인 후 다시 시도하세요.`,
        });
      }
    }, 10000);

    return true;
  }

  public send(packet: CoopPacket): void {
    if (this.destroyed || !this.roomCode) return;
    const envelope: TransportEnvelope = {
      senderId: this.senderId,
      seq: ++this.seq,
      packet,
    };

    if (this.conn && this.conn.open) {
      try {
        this.conn.send(envelope);
      } catch {
        // P2P 전송 일시 오류 무시
      }
    }

    if (this.channel) {
      try {
        this.channel.postMessage(envelope);
      } catch {
        // BroadcastChannel 닫힘 오류 무시
      }
    }
  }

  public disconnect(notifyPeer = true, senderName = '동료'): void {
    if (notifyPeer && this.connected) {
      this.send({ type: 'LEAVE', senderName });
    }
    this.destroyed = true;
    this.connected = false;
    this.localPeerPresent = false;
    this.role = 'NONE';
    this.roomCode = null;
    this.transportKind = null;
    this.seenSeqBySender.clear();

    if (this.joinTimeoutId !== null) {
      window.clearTimeout(this.joinTimeoutId);
      this.joinTimeoutId = null;
    }
    if (this.heartbeatIntervalId !== null) {
      window.clearInterval(this.heartbeatIntervalId);
      this.heartbeatIntervalId = null;
    }

    if (this.conn) {
      try {
        this.conn.close();
      } catch {
        // ignore
      }
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    if (this.channel) {
      try {
        this.channel.close();
      } catch {
        // ignore
      }
      this.channel = null;
    }
  }

  private openBroadcastChannel(code: string, myProfile: CoopPlayerProfile): void {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const ch = new BroadcastChannel(`${CHANNEL_PREFIX}${code}`);
      this.channel = ch;
      ch.onmessage = (event: MessageEvent) => {
        if (this.destroyed || this.channel !== ch) return;
        const env = event.data as TransportEnvelope | null;
        if (!env || typeof env !== 'object' || env.senderId === this.senderId) return;
        this.handleIncomingEnvelope(env, 'LOCAL', myProfile);
      };
    } catch {
      this.channel = null;
    }
  }

  private postViaBroadcast(packet: CoopPacket): void {
    if (!this.channel) return;
    const envelope: TransportEnvelope = {
      senderId: this.senderId,
      seq: ++this.seq,
      packet,
    };
    try {
      this.channel.postMessage(envelope);
    } catch {
      // ignore
    }
  }

  private attachDataConnection(conn: DataConnection, myProfile: CoopPlayerProfile): void {
    this.conn = conn;

    conn.on('open', () => {
      if (this.destroyed || this.conn !== conn) return;
      this.markConnected('P2P');
      this.send({
        type: 'HELLO',
        role: this.role === 'HOST' ? 'HOST' : 'GUEST',
        profile: myProfile,
        inGame: false,
      });
    });

    conn.on('data', (raw) => {
      if (this.destroyed || this.conn !== conn) return;
      const env = raw as TransportEnvelope | null;
      if (!env || typeof env !== 'object' || env.senderId === this.senderId) return;
      this.handleIncomingEnvelope(env, 'P2P', myProfile);
    });

    conn.on('close', () => {
      if (this.destroyed || this.conn !== conn) return;
      this.conn = null;
      if (this.connected && !this.localPeerPresent) {
        this.handleRemoteLost('동료 탐험가와의 P2P 연결이 종료되었습니다.');
      }
    });

    conn.on('error', () => {
      if (this.destroyed || this.conn !== conn) return;
      if (this.connected && !this.localPeerPresent) {
        this.handleRemoteLost('동료 탐험가와의 연결이 불안정하여 끊어졌습니다.');
      }
    });
  }

  private handleIncomingEnvelope(
    env: TransportEnvelope,
    via: 'P2P' | 'LOCAL',
    myProfile: CoopPlayerProfile
  ): void {
    const prevSeq = this.seenSeqBySender.get(env.senderId) ?? 0;
    if (env.seq <= prevSeq) return;
    this.seenSeqBySender.set(env.senderId, env.seq);

    this.lastRemoteActivityAt = Date.now();
    if (via === 'LOCAL') {
      this.localPeerPresent = true;
    }

    const pkt = env.packet;

    if (pkt.type === 'JOIN_PROBE' && this.role === 'HOST') {
      this.markConnected(via);
      this.send({
        type: 'HELLO',
        role: 'HOST',
        profile: myProfile,
        inGame: false,
      });
      this.callbacks?.onPacket(pkt, via);
      return;
    }

    if (pkt.type === 'HELLO') {
      this.markConnected(via);
      // 게스트가 호스트 HELLO를 받으면 본인 HELLO도 회신
      if (this.role === 'GUEST' && via === 'LOCAL') {
        this.send({
          type: 'HELLO',
          role: 'GUEST',
          profile: myProfile,
          inGame: false,
        });
      }
      this.callbacks?.onPacket(pkt, via);
      return;
    }

    if (pkt.type === 'LEAVE') {
      this.handleRemoteLost(`[${pkt.senderName}] 동료가 방에서 나갔습니다.`);
      return;
    }

    if (pkt.type === 'HEARTBEAT') {
      return;
    }

    if (!this.connected) {
      this.markConnected(via);
    }
    this.callbacks?.onPacket(pkt, via);
  }

  private markConnected(via: 'P2P' | 'LOCAL'): void {
    const wasConnected = this.connected;
    this.connected = true;
    this.lastRemoteActivityAt = Date.now();
    if (via === 'P2P' || !this.transportKind) {
      this.transportKind = via;
    }
    if (this.joinTimeoutId !== null) {
      window.clearTimeout(this.joinTimeoutId);
      this.joinTimeoutId = null;
    }

    if (!wasConnected) {
      this.startHeartbeat();
    }

    this.callbacks?.onStatusChange('CONNECTED', {
      roomCode: this.roomCode,
      transportKind: this.transportKind,
      error: null,
    });
  }

  private startHeartbeat(): void {
    if (this.heartbeatIntervalId !== null) {
      window.clearInterval(this.heartbeatIntervalId);
    }
    this.heartbeatIntervalId = window.setInterval(() => {
      if (this.destroyed || !this.connected) return;
      this.send({ type: 'HEARTBEAT', at: Date.now() });
      // 모바일 백그라운드 전환·스크롤 지연에도 쉽게 끊기지 않도록 16초 유예
      if (Date.now() - this.lastRemoteActivityAt > 16000) {
        this.handleRemoteLost('동료 탐험가로부터 응답이 없어 연결이 종료되었습니다.');
      }
    }, 2500);
  }

  private handleRemoteLost(reason: string): void {
    this.connected = false;
    this.localPeerPresent = false;
    if (this.heartbeatIntervalId !== null) {
      window.clearInterval(this.heartbeatIntervalId);
      this.heartbeatIntervalId = null;
    }
    this.callbacks?.onPartnerDisconnected(reason);
    if (this.role === 'HOST' && this.roomCode) {
      this.callbacks?.onStatusChange('WAITING', {
        roomCode: this.roomCode,
        transportKind: null,
        error: null,
      });
    } else {
      this.callbacks?.onStatusChange('ERROR', {
        roomCode: this.roomCode,
        transportKind: null,
        error: reason,
      });
    }
  }
}

export const coopTransport = new CoopRoomTransport();
