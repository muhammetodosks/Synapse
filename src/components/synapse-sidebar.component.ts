
import { Component, input, output, ElementRef, viewChild, effect } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiMessage } from '../services/synapse-ai.service';
import { MarkdownModule, provideMarkdown } from 'ngx-markdown'; // Not available, using raw text
// We will stick to basic rendering since we can't install new packages easily.

@Component({
  selector: 'app-synapse-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, NgOptimizedImage],
  template: `
    <div class="h-full flex flex-col bg-[#252526] border-l border-[#3e3e42]">
      <!-- Header -->
      <div class="h-10 flex items-center px-4 border-b border-[#3e3e42] bg-[#2d2d2d]">
        <span class="text-xs font-semibold uppercase tracking-wider text-gray-400">Synapse Intelligence</span>
        @if (isProcessing()) {
            <span class="ml-auto flex h-2 w-2 relative">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
        }
      </div>

      <!-- Messages Area -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4" #scrollContainer>
        @if (messages().length === 0) {
            <div class="text-center text-gray-500 mt-10 text-sm">
                <p>AI Copilot Ready.</p>
                <p class="text-xs mt-2">Ask questions, analyze code, or generate assets.</p>
            </div>
        }

        @for (msg of messages(); track $index) {
          <div [class]="msg.role === 'user' ? 'ml-8' : 'mr-2'" class="text-sm group">
            
            <!-- Label -->
            <div class="flex items-center gap-2 mb-1">
                <span [class]="msg.role === 'user' ? 'text-blue-400' : 'text-purple-400'" class="text-xs font-bold uppercase">
                    {{ msg.role === 'ai' ? 'Synapse' : 'You' }}
                </span>
                <span class="text-[10px] text-gray-600">{{ msg.type }}</span>
            </div>

            <!-- Content Bubble -->
            <div [class]="getBubbleClass(msg.role)">
              
              @if (msg.type === 'image') {
                <div class="relative overflow-hidden rounded border border-gray-600 bg-black">
                   <img [src]="msg.content" class="w-full h-auto" alt="Generated Asset">
                   <div class="absolute bottom-0 left-0 right-0 bg-black/70 p-2 text-[10px] text-gray-300 truncate">
                      {{ msg.metadata?.prompt }}
                   </div>
                </div>
              } 
              @else if (msg.type === 'analysis') {
                 <div class="whitespace-pre-wrap font-mono text-xs leading-relaxed text-green-300">{{ msg.content }}</div>
              }
              @else {
                 <div class="whitespace-pre-wrap leading-relaxed">{{ msg.content }}</div>
              }
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="p-3 border-t border-[#3e3e42] bg-[#1e1e1e]">
        <div class="relative">
          <textarea
            [(ngModel)]="userInput"
            (keydown.enter.prevent)="sendMessage()"
            placeholder="Ask Synapse..."
            class="w-full bg-[#3c3c3c] text-gray-200 text-sm rounded p-2 pr-10 min-h-[40px] max-h-[120px] resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 border border-transparent placeholder-gray-500"
            rows="1"
          ></textarea>
          <button 
            (click)="sendMessage()"
            [disabled]="isProcessing() || !userInput.trim()"
            class="absolute right-2 top-2 text-blue-400 hover:text-blue-300 disabled:opacity-30">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class SynapseSidebarComponent {
  messages = input.required<AiMessage[]>();
  isProcessing = input.required<boolean>();
  chatRequest = output<string>();

  userInput = '';
  scrollContainer = viewChild<ElementRef>('scrollContainer');

  constructor() {
    effect(() => {
        const len = this.messages().length;
        setTimeout(() => {
            if(this.scrollContainer()?.nativeElement) {
                this.scrollContainer()!.nativeElement.scrollTop = this.scrollContainer()!.nativeElement.scrollHeight;
            }
        }, 100);
    });
  }

  sendMessage() {
    if (!this.userInput.trim()) return;
    this.chatRequest.emit(this.userInput);
    this.userInput = '';
  }

  getBubbleClass(role: AiMessage['role']) {
    if (role === 'user') return 'bg-[#094771] text-white p-3 rounded-l-lg rounded-br-lg';
    if (role === 'system') return 'text-gray-500 italic text-xs py-1';
    return 'bg-[#2d2d2d] text-gray-200 p-3 rounded-r-lg rounded-bl-lg border border-[#3e3e42] shadow-sm';
  }
}
