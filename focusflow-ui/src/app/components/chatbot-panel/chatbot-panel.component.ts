import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, DestroyRef, ElementRef, EventEmitter, Input, Output, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../../services/chatbot.service';

@Component({
  selector: 'app-chatbot-panel',
  standalone: true,
  imports: [AsyncPipe, FormsModule],
  templateUrl: './chatbot-panel.component.html',
  styleUrl: './chatbot-panel.component.css'
})
export class ChatbotPanelComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly chatbotService = inject(ChatbotService);

  @Input() isOpen = false;
  @Output() readonly close = new EventEmitter<void>();

  @ViewChild('messageViewport')
  private messageViewport?: ElementRef<HTMLDivElement>;

  protected readonly messages$ = this.chatbotService.messages$;
  protected readonly isSending$ = this.chatbotService.isSending$;
  protected readonly error$ = this.chatbotService.error$;
  protected readonly quickPrompts = this.chatbotService.quickPrompts;

  protected draft = '';

  constructor() {
    this.messages$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      queueMicrotask(() => this.scrollToBottom());
    });
  }

  protected submitDraft(): void {
    const trimmedDraft = this.draft.trim();

    if (!trimmedDraft) {
      return;
    }

    this.chatbotService.sendMessage(trimmedDraft);
    this.draft = '';
  }

  protected useQuickPrompt(prompt: string): void {
    this.draft = prompt;
    this.submitDraft();
  }

  protected startFresh(): void {
    this.chatbotService.resetConversation();
    this.draft = '';
  }

  protected handleComposerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) {
      return;
    }

    event.preventDefault();
    this.submitDraft();
  }

  private scrollToBottom(): void {
    this.messageViewport?.nativeElement.scrollTo({
      top: this.messageViewport.nativeElement.scrollHeight,
      behavior: 'smooth'
    });
  }
}
