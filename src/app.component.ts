
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SynapseAiService } from './services/synapse-ai.service';
import { SynapseSidebarComponent } from './components/synapse-sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, SynapseSidebarComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private aiService = inject(SynapseAiService);

  // Editor State
  content = signal<string>(`// Welcome to Synapse AI Editor
// Open a file or start typing to begin.
// Use the "Fix Code" button to automatically repair syntax and logic errors.

function example(x) {
  return x * 2
}
`);

  // AI Service Exposure
  messages = this.aiService.messageHistory;
  isProcessing = this.aiService.isProcessing;

  // File Handling
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    
    const file = input.files[0];
    const reader = new FileReader();
    
    reader.onload = () => {
      const text = reader.result as string;
      this.content.set(text);
      // Reset input value so same file can be selected again if needed
      input.value = '';
    };
    
    reader.readAsText(file);
  }

  // AI Actions
  async onSmartContinue() {
    const addition = await this.aiService.smartContinue(this.content());
    if (addition) {
      this.content.update(c => c + addition);
    }
  }

  async onFixCode() {
    const fixed = await this.aiService.fixCode(this.content());
    if (fixed) {
      this.content.set(fixed);
    }
  }

  onAnalyze() {
    this.aiService.analyzeContent(this.content());
  }

  onGenerateImage() {
    this.aiService.generateVisualAsset(this.content());
  }

  onChatRequest(query: string) {
    this.aiService.chatWithContext(query, this.content());
  }

  // Formatting helpers
  getLineCount(): number {
    return this.content().split('\n').length;
  }
}
