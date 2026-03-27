import {
  Component,
  inject,
  signal,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  OnDestroy,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { ChatService } from './services/chat.service';
import { ChatMessage } from './models/chat.model';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements AfterViewChecked, OnDestroy {
  @ViewChild('messagesContainer')
  private messagesContainer!: ElementRef<HTMLDivElement>;

  private readonly chatService = inject(ChatService);
  private subscription?: Subscription;
  private shouldScrollToBottom = false;
  private messageIdCounter = 0;

  readonly messages = signal<ChatMessage[]>([]);
  readonly isLoading = signal(false);
  readonly messageControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(2000)],
  });

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  sendMessage(): void {
    if (this.messageControl.invalid || this.isLoading()) return;

    const userInput = this.messageControl.value.trim();
    if (!userInput) return;

    this.addMessage('user', userInput);
    this.messageControl.reset();
    this.isLoading.set(true);

    this.subscription?.unsubscribe();
    this.subscription = this.chatService.sendMessage(userInput).subscribe({
      next: (response) => {
        this.addMessage('assistant', response);
        this.isLoading.set(false);
      },
      error: (error: Error) => {
        this.addMessage('error', error.message);
        this.isLoading.set(false);
      },
    });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private addMessage(role: ChatMessage['role'], content: string): void {
    this.messages.update((msgs) => [
      ...msgs,
      { id: ++this.messageIdCounter, role, content, timestamp: new Date() },
    ]);
    this.shouldScrollToBottom = true;
  }

  private scrollToBottom(): void {
    const el = this.messagesContainer?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}
