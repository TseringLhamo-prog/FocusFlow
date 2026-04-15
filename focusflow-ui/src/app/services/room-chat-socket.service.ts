import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { buildWebSocketUrl } from '../core/config/auth.config';
import { RoomChatMessage } from './shared-study-room.service';

export type RoomChatOutgoingMessage = {
  senderId: number;
  content: string;
};

export type RoomSocketStatus = 'disconnected' | 'connecting' | 'connected';

@Injectable({
  providedIn: 'root'
})
export class RoomChatSocketService {
  private socket?: WebSocket;
  private activeRoomId: number | null = null;
  private frameBuffer = '';
  private isIntentionalDisconnect = false;

  private readonly messagesSubject = new Subject<RoomChatMessage>();
  private readonly statusSubject = new BehaviorSubject<RoomSocketStatus>('disconnected');
  private readonly errorSubject = new BehaviorSubject('');

  readonly messages$ = this.messagesSubject.asObservable();
  readonly status$ = this.statusSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  connect(roomId: number): void {
    if (this.activeRoomId === roomId && this.statusSubject.value !== 'disconnected') {
      return;
    }

    this.disconnect();
    this.activeRoomId = roomId;
    this.frameBuffer = '';
    this.isIntentionalDisconnect = false;
    this.errorSubject.next('');
    this.statusSubject.next('connecting');

    const socketUrl = buildWebSocketUrl('/ws');

    this.socket = new WebSocket(socketUrl);
    this.socket.onopen = () => {
      this.sendFrame(
        this.createFrame('CONNECT', {
          'accept-version': '1.2',
          'heart-beat': '0,0',
          host: new URL(socketUrl).host
        })
      );
    };

    this.socket.onmessage = (event) => {
      if (typeof event.data === 'string') {
        this.processIncomingFrames(event.data);
      }
    };

    this.socket.onerror = () => {
      this.errorSubject.next('The room chat connection ran into a problem.');
    };

    this.socket.onclose = () => {
      const shouldReportError = !this.isIntentionalDisconnect && this.activeRoomId !== null;

      this.socket = undefined;
      this.statusSubject.next('disconnected');
      this.isIntentionalDisconnect = false;

      if (shouldReportError) {
        this.errorSubject.next('The room chat disconnected. Reopen the room to reconnect.');
      }

      this.activeRoomId = null;
    };
  }

  disconnect(): void {
    if (!this.socket) {
      this.activeRoomId = null;
      this.statusSubject.next('disconnected');
      return;
    }

    this.isIntentionalDisconnect = true;

    if (this.socket.readyState === WebSocket.OPEN) {
      this.sendFrame(this.createFrame('DISCONNECT'));
    }

    this.socket.close();
    this.socket = undefined;
    this.activeRoomId = null;
    this.statusSubject.next('disconnected');
  }

  sendMessage(roomId: number, message: RoomChatOutgoingMessage): boolean {
    if (!this.socket || this.statusSubject.value !== 'connected' || this.activeRoomId !== roomId) {
      this.errorSubject.next('Join a room and wait for chat to connect before sending messages.');
      return false;
    }

    const body = JSON.stringify(message);
    this.errorSubject.next('');

    this.sendFrame(
      this.createFrame(
        'SEND',
        {
          destination: `/app/rooms/${roomId}/chat`,
          'content-type': 'application/json'
        },
        body
      )
    );

    return true;
  }

  clearError(): void {
    this.errorSubject.next('');
  }

  private processIncomingFrames(chunk: string): void {
    this.frameBuffer += chunk;

    let delimiterIndex = this.frameBuffer.indexOf('\0');

    while (delimiterIndex !== -1) {
      const rawFrame = this.frameBuffer.slice(0, delimiterIndex);
      this.frameBuffer = this.frameBuffer.slice(delimiterIndex + 1);

      if (rawFrame.trim()) {
        this.handleFrame(rawFrame);
      }

      delimiterIndex = this.frameBuffer.indexOf('\0');
    }
  }

  private handleFrame(frame: string): void {
    const separatorIndex = frame.indexOf('\n\n');
    const headerSection = separatorIndex >= 0 ? frame.slice(0, separatorIndex) : frame;
    const body = separatorIndex >= 0 ? frame.slice(separatorIndex + 2) : '';
    const headerLines = headerSection.split('\n').filter((line) => line.length > 0);

    if (!headerLines.length) {
      return;
    }

    const command = headerLines[0];
    const headers = headerLines.slice(1).reduce<Record<string, string>>((accumulator, line) => {
      const separator = line.indexOf(':');

      if (separator === -1) {
        return accumulator;
      }

      const key = line.slice(0, separator);
      const value = line.slice(separator + 1);
      accumulator[key] = value;
      return accumulator;
    }, {});

    if (command === 'CONNECTED') {
      this.statusSubject.next('connected');

      if (this.activeRoomId !== null) {
        this.sendFrame(
          this.createFrame('SUBSCRIBE', {
            id: `room-${this.activeRoomId}`,
            destination: `/topic/room/${this.activeRoomId}`
          })
        );
      }

      return;
    }

    if (command === 'MESSAGE') {
      try {
        this.messagesSubject.next(JSON.parse(body) as RoomChatMessage);
      } catch {
        this.errorSubject.next('Received a room message in an unexpected format.');
      }

      return;
    }

    if (command === 'ERROR') {
      this.errorSubject.next(body.trim() || headers['message'] || 'The room chat rejected that message.');
    }
  }

  private createFrame(command: string, headers: Record<string, string> = {}, body = ''): string {
    const headerLines = Object.entries(headers).map(([key, value]) => `${key}:${value}`);
    const headerBlock = headerLines.length ? `${headerLines.join('\n')}\n` : '';

    return `${command}\n${headerBlock}\n${body}\0`;
  }

  private sendFrame(frame: string): void {
    this.socket?.send(frame);
  }
}
