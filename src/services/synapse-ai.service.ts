
import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';

export interface AiMessage {
  role: 'user' | 'ai' | 'system';
  content: string;
  type: 'text' | 'image' | 'analysis' | 'code-fix';
  metadata?: any;
}

@Injectable({
  providedIn: 'root'
})
export class SynapseAiService {
  private ai: GoogleGenAI;
  private readonly MODEL_TEXT = 'gemini-2.5-flash';
  private readonly MODEL_IMAGE = 'imagen-4.0-generate-001';

  // State Signals
  isProcessing = signal<boolean>(false);
  messageHistory = signal<AiMessage[]>([]);

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY']! });
  }

  // Operation: Fix Code
  // Analyzes and rewrites code to be bug-free
  async fixCode(currentCode: string): Promise<string> {
    if (!currentCode.trim()) return currentCode;
    this.isProcessing.set(true);
    this.addToHistory('system', 'Analyzing code structure and attempting automated repairs...', 'text');

    try {
      const response = await this.ai.models.generateContent({
        model: this.MODEL_TEXT,
        contents: `
          You are a strict Senior Software Engineer.
          Task: Refactor and Fix the following code.
          1. Fix any syntax errors.
          2. Fix logical bugs.
          3. Improve formatting.
          4. Add necessary types if it is TypeScript.
          
          IMPORTANT: Output ONLY the raw code. Do NOT wrap in markdown backticks. Do NOT include conversational filler like "Here is the fixed code".
          
          Code to Fix:
          ${currentCode}
        `,
        config: {
          temperature: 0.1 // Very low creativity for precision
        }
      });

      const fixedCode = response.text.trim();
      this.addToHistory('ai', 'Code refactoring complete. Applied fixes to the editor.', 'code-fix');
      return fixedCode;
    } catch (error) {
      this.addToHistory('system', 'Auto-fix failed. Please check the API connection.', 'text');
      throw error;
    } finally {
      this.isProcessing.set(false);
    }
  }

  // Operation: Smart Continue
  async smartContinue(currentText: string) {
    if (!currentText.trim()) return;
    this.isProcessing.set(true);

    try {
      const response = await this.ai.models.generateContent({
        model: this.MODEL_TEXT,
        contents: `
          You are an intelligent code completion engine (like Copilot).
          Context: The user is writing code or technical documentation.
          Task: Complete the code logic or sentence naturally.
          Constraints: 
          - Do not repeat the last few lines.
          - If inside a function, finish the function.
          - If inside a comment, finish the thought.
          - Output ONLY the added text.
          
          Input Context:
          ${currentText.slice(-3000)}
        `,
        config: {
          maxOutputTokens: 300,
          temperature: 0.3
        }
      });

      return response.text;
    } catch (error) {
      console.error('Completion Error:', error);
      return ''; // Fail silently on autocomplete
    } finally {
      this.isProcessing.set(false);
    }
  }

  // Operation: Analyze & Critique
  async analyzeContent(currentText: string) {
    this.isProcessing.set(true);
    const prompt = `
      Role: Senior Code Reviewer.
      Task: Analyze the provided code/text.
      Output Format: A concise list of issues (Bugs, Security, Performance, Style).
      
      Content:
      ${currentText.slice(-4000)}
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: this.MODEL_TEXT,
        contents: prompt,
        config: {
            systemInstruction: "You are a helpful, professional coding assistant. Never talk about food or unrelated topics."
        }
      });
      
      this.addToHistory('ai', response.text, 'analysis');
    } catch (e) {
      this.addToHistory('system', 'Analysis failed.', 'text');
    } finally {
      this.isProcessing.set(false);
    }
  }

  // Operation: Chat/Refactor
  async chatWithContext(userQuery: string, documentContext: string) {
    this.isProcessing.set(true);
    this.addToHistory('user', userQuery, 'text');

    try {
      const response = await this.ai.models.generateContent({
        model: this.MODEL_TEXT,
        contents: `
          System: You are Synapse, a coding assistant.
          Context Document:
          ${documentContext.slice(-4000)}
          
          User Question: ${userQuery}
          
          Instructions: Answer the user's question specifically about the code above. If they ask for code, provide it. Be technical and precise.
        `
      });
      
      this.addToHistory('ai', response.text, 'text');
    } catch (e) {
      this.addToHistory('system', 'Chat failed.', 'text');
    } finally {
      this.isProcessing.set(false);
    }
  }

  // Operation: Generate Visual Asset (kept for documentation/concept art)
  async generateVisualAsset(context: string) {
    this.isProcessing.set(true);
    this.addToHistory('system', 'Generating architectural diagram/concept...', 'text');

    try {
      const promptResponse = await this.ai.models.generateContent({
        model: this.MODEL_TEXT,
        contents: `Create a prompt for an abstract technological wallpaper that represents this code's functionality. Text: ${context.slice(-500)}`
      });
      
      const response = await this.ai.models.generateImages({
        model: this.MODEL_IMAGE,
        prompt: promptResponse.text,
        config: { numberOfImages: 1, aspectRatio: '16:9', outputMimeType: 'image/jpeg' }
      });

      const base64Info = response.generatedImages[0].image.imageBytes;
      const imgSrc = `data:image/jpeg;base64,${base64Info}`;
      this.addToHistory('ai', imgSrc, 'image', { prompt: promptResponse.text });
    } catch (e) {
      this.addToHistory('system', 'Image generation failed.', 'text');
    } finally {
      this.isProcessing.set(false);
    }
  }

  private addToHistory(role: AiMessage['role'], content: string, type: AiMessage['type'], metadata?: any) {
    this.messageHistory.update(prev => [...prev, { role, content, type, metadata }]);
  }
}
