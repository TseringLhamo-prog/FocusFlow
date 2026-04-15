import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, finalize } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

export type JenMessage = {
  id: string;
  sender: 'jen' | 'user';
  text: string;
  timestamp: string;
};

const INITIAL_MESSAGE =
  "Hi, I'm Jen. I can help you plan a study block, explain a concept, build a mini quiz, or get you unstuck when focus drops.";

const QUICK_PROMPTS = [
  'Help me plan my next Pomodoro',
  'Turn this topic into a study checklist',
  'Quiz me on what I am learning',
  'Give me a short focus reset'
] as const;

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private readonly http = inject(HttpClient);
  private readonly messagesSubject = new BehaviorSubject<JenMessage[]>([
    this.createMessage('jen', INITIAL_MESSAGE)
  ]);
  private readonly isSendingSubject = new BehaviorSubject(false);
  private readonly errorSubject = new BehaviorSubject('');

  readonly messages$ = this.messagesSubject.asObservable();
  readonly isSending$ = this.isSendingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  readonly quickPrompts = [...QUICK_PROMPTS];

  resetConversation(): void {
    this.messagesSubject.next([this.createMessage('jen', INITIAL_MESSAGE)]);
    this.errorSubject.next('');
  }

  sendMessage(message: string): void {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || this.isSendingSubject.value) {
      return;
    }

    const userMessage = this.createMessage('user', trimmedMessage);
    const conversation = [...this.messagesSubject.value, userMessage];

    this.messagesSubject.next(conversation);
    this.errorSubject.next('');
    this.isSendingSubject.next(true);

    this.http
      .post(buildBackendUrl('/api/gemini/ask'), this.buildPrompt(conversation), {
        headers: new HttpHeaders({
          'Content-Type': 'text/plain'
        }),
        responseType: 'text',
        withCredentials: true
      })
      .pipe(finalize(() => this.isSendingSubject.next(false)))
      .subscribe({
        next: (response) => {
          const reply = response.trim() || 'Try asking that in a different way and I will take another pass.';

          this.messagesSubject.next([...this.messagesSubject.value, this.createMessage('jen', reply)]);
        },
        error: () => {
          this.errorSubject.next('Jen could not reply right now. Try again in a moment.');
          this.messagesSubject.next([
            ...this.messagesSubject.value,
            this.createMessage(
              'jen',
              'I hit a connection snag just now. Send that again and I will jump back in.'
            )
          ]);
        }
      });
  }

  private buildPrompt(messages: JenMessage[]): string {
    const recentMessages = messages
      .slice(-8)
      .map((message) => `${message.sender === 'jen' ? 'Jen' : 'User'}: ${message.text}`)
      .join('\n');

    return [
      'You are Jen, the built-in FocusFlow study helper.',
      'Be warm, practical, and concise.',
      'Help with Pomodoro planning, study strategies, quick explanations, checklists, motivation, and quiz prompts.',
      'Keep most answers to 2-5 sentences or a very short list.',
      'If the user asks for a plan, make it actionable and time-boxed.',
      'Do not mention model names or that you are an AI assistant unless directly asked.',
      'Conversation:',
      recentMessages,
      'Reply as Jen.'
    ].join('\n');
  }

  private createMessage(sender: JenMessage['sender'], text: string): JenMessage {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      sender,
      text,
      timestamp: new Intl.DateTimeFormat([], {
        hour: 'numeric',
        minute: '2-digit'
      }).format(new Date())
    };
  }
}
