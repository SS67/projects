import { WebContainerManager } from './webcontainer';
import { CodeGenerator } from './codeGenerator';
import { FileManager } from './fileManager';

/**
 * Main application class
 */
class AIWebBuilder {
  private webContainer: WebContainerManager;
  private codeGenerator: CodeGenerator;
  private fileManager: FileManager;
  private isGenerating: boolean = false;
  private previewUrl: string | null = null;

  // UI Elements
  private promptInput: HTMLTextAreaElement;
  private generateBtn: HTMLButtonElement;
  private clearBtn: HTMLButtonElement;
  private statusPanel: HTMLElement;
  private statusText: HTMLElement;
  private progressSteps: HTMLElement;
  private fileTree: HTMLElement;
  private codeEditor: HTMLElement;
  private previewContainer: HTMLElement;
  private logsContainer: HTMLElement;
  private downloadBtn: HTMLButtonElement;
  private refreshBtn: HTMLButtonElement;
  private openNewTabBtn: HTMLButtonElement;
  private clearLogsBtn: HTMLButtonElement;

  constructor() {
    this.webContainer = new WebContainerManager();
    this.codeGenerator = new CodeGenerator();
    this.fileManager = new FileManager();

    // Get UI elements
    this.promptInput = document.getElementById('promptInput') as HTMLTextAreaElement;
    this.generateBtn = document.getElementById('generateBtn') as HTMLButtonElement;
    this.clearBtn = document.getElementById('clearBtn') as HTMLButtonElement;
    this.statusPanel = document.getElementById('statusPanel') as HTMLElement;
    this.statusText = document.getElementById('statusText') as HTMLElement;
    this.progressSteps = document.getElementById('progressSteps') as HTMLElement;
    this.fileTree = document.getElementById('fileTree') as HTMLElement;
    this.codeEditor = document.getElementById('codeEditor') as HTMLElement;
    this.previewContainer = document.getElementById('previewContainer') as HTMLElement;
    this.logsContainer = document.getElementById('logsContainer') as HTMLElement;
    this.downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement;
    this.refreshBtn = document.getElementById('refreshBtn') as HTMLButtonElement;
    this.openNewTabBtn = document.getElementById('openNewTabBtn') as HTMLButtonElement;
    this.clearLogsBtn = document.getElementById('clearLogsBtn') as HTMLButtonElement;

    this.initialize();
  }

  /**
   * Initialize the application
   */
  private async initialize(): Promise<void> {
    this.log('AI Web Builder initialized', 'info');
    this.setupEventListeners();
    this.setupFileManager();
    this.setupWebContainer();
  }

  /**
   * Setup WebContainer logging
   */
  private setupWebContainer(): void {
    this.webContainer.setLogCallback((message, type) => {
      this.log(message, type);
    });
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    this.generateBtn.addEventListener('click', () => this.handleGenerate());
    this.clearBtn.addEventListener('click', () => this.handleClear());
    this.downloadBtn.addEventListener('click', () => this.handleDownload());
    this.refreshBtn.addEventListener('click', () => this.handleRefresh());
    this.openNewTabBtn.addEventListener('click', () => this.handleOpenNewTab());
    this.clearLogsBtn.addEventListener('click', () => this.clearLogs());

    // Example chips
    document.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const prompt = (e.target as HTMLElement).dataset.prompt;
        if (prompt) {
          this.promptInput.value = prompt;
        }
      });
    });

    // Enter key to generate
    this.promptInput.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        this.handleGenerate();
      }
    });
  }

  /**
   * Setup file manager
   */
  private setupFileManager(): void {
    this.fileManager.onFileSelect((path, content) => {
      this.displayFileContent(path, content);
    });
  }

  /**
   * Handle generate button click
   */
  private async handleGenerate(): Promise<void> {
    const prompt = this.promptInput.value.trim();

    if (!prompt) {
      this.log('Please enter a prompt', 'error');
      return;
    }

    if (this.isGenerating) {
      this.log('Already generating...', 'warning');
      return;
    }

    this.isGenerating = true;
    this.generateBtn.disabled = true;
    this.showStatus('Generating your application...');

    try {
      // Step 1: Generate code
      this.addProgressStep('Analyzing prompt...', 'active');
      await this.delay(500);

      const generatedApp = this.codeGenerator.generateApp(prompt);
      this.addProgressStep('Code generated successfully', 'completed');

      // Step 2: Initialize WebContainer
      this.addProgressStep('Initializing WebContainer...', 'active');
      await this.webContainer.initialize();
      this.addProgressStep('WebContainer ready', 'completed');

      // Step 3: Mount files
      this.addProgressStep('Mounting project files...', 'active');
      await this.webContainer.mountFiles(generatedApp.fileTree);
      this.addProgressStep('Files mounted successfully', 'completed');

      // Step 4: Install dependencies
      this.addProgressStep('Installing dependencies...', 'active');
      await this.webContainer.installDependencies();
      this.addProgressStep('Dependencies installed', 'completed');

      // Step 5: Start dev server
      this.addProgressStep('Starting development server...', 'active');
      const url = await this.webContainer.startDevServer();
      this.previewUrl = url;
      this.addProgressStep('Server started successfully', 'completed');

      // Update UI
      this.fileManager.setFiles(generatedApp.files);
      this.renderFileTree();
      this.showPreview(url);
      this.enablePreviewControls();

      this.log('Application generated successfully!', 'success');
      this.hideStatus();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Generation failed: ${errorMessage}`, 'error');
      this.addProgressStep(`Error: ${errorMessage}`, 'error');
    } finally {
      this.isGenerating = false;
      this.generateBtn.disabled = false;
    }
  }

  /**
   * Handle clear button click
   */
  private handleClear(): void {
    this.promptInput.value = '';
    this.fileManager.clear();
    this.fileTree.innerHTML = '';
    this.codeEditor.innerHTML = '<div class="empty-state"><p>No files generated yet. Enter a prompt above to get started!</p></div>';
    this.previewContainer.innerHTML = '<div class="empty-state"><p>Preview will appear here once the app is generated</p></div>';
    this.hideStatus();
    this.disablePreviewControls();
    this.log('Cleared workspace', 'info');
  }

  /**
   * Handle download button click
   */
  private handleDownload(): void {
    this.fileManager.downloadFiles();
    this.log('Downloading files...', 'info');
  }

  /**
   * Handle refresh button click
   */
  private handleRefresh(): void {
    if (this.previewUrl) {
      this.showPreview(this.previewUrl);
      this.log('Preview refreshed', 'info');
    }
  }

  /**
   * Handle open in new tab button click
   */
  private handleOpenNewTab(): void {
    if (this.previewUrl) {
      window.open(this.previewUrl, '_blank');
      this.log('Opened in new tab', 'info');
    }
  }

  /**
   * Render file tree
   */
  private renderFileTree(): void {
    const files = this.fileManager.getFileTree();

    if (files.length === 0) {
      this.fileTree.innerHTML = '<p style="color: #94a3b8; padding: 1rem;">No files</p>';
      return;
    }

    this.fileTree.innerHTML = '';

    files.forEach(file => {
      const fileItem = document.createElement('div');
      fileItem.className = 'file-item';
      fileItem.style.paddingLeft = `${file.level * 1}rem`;
      fileItem.textContent = `${'  '.repeat(file.level)}📄 ${file.name}`;

      fileItem.addEventListener('click', () => {
        document.querySelectorAll('.file-item').forEach(item => {
          item.classList.remove('active');
        });
        fileItem.classList.add('active');
        this.fileManager.selectFile(file.path);
      });

      this.fileTree.appendChild(fileItem);
    });

    this.downloadBtn.disabled = false;
  }

  /**
   * Display file content in editor
   */
  private displayFileContent(path: string, content: string): void {
    this.codeEditor.innerHTML = '';

    const pre = document.createElement('pre');
    pre.className = 'code-content';
    pre.textContent = content;

    this.codeEditor.appendChild(pre);
  }

  /**
   * Show preview iframe
   */
  private showPreview(url: string): void {
    this.previewContainer.innerHTML = '';

    const iframe = document.createElement('iframe');
    iframe.src = url;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';

    this.previewContainer.appendChild(iframe);
  }

  /**
   * Show status panel
   */
  private showStatus(text: string): void {
    this.statusPanel.classList.remove('hidden');
    this.statusText.textContent = text;
    this.progressSteps.innerHTML = '';
  }

  /**
   * Hide status panel
   */
  private hideStatus(): void {
    setTimeout(() => {
      this.statusPanel.classList.add('hidden');
    }, 2000);
  }

  /**
   * Add progress step
   */
  private addProgressStep(text: string, status: 'active' | 'completed' | 'error'): void {
    const step = document.createElement('div');
    step.className = `progress-step ${status}`;

    const icon = status === 'completed' ? '✓' :
                 status === 'error' ? '✗' : '⏳';

    step.innerHTML = `<span>${icon}</span> <span>${text}</span>`;

    this.progressSteps.appendChild(step);
  }

  /**
   * Log a message
   */
  private log(message: string, type: 'info' | 'error' | 'success' | 'warning'): void {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;

    const time = new Date().toLocaleTimeString();
    entry.innerHTML = `
      <span class="log-time">[${time}]</span>
      <span>${message}</span>
    `;

    this.logsContainer.appendChild(entry);
    this.logsContainer.scrollTop = this.logsContainer.scrollHeight;
  }

  /**
   * Clear logs
   */
  private clearLogs(): void {
    this.logsContainer.innerHTML = '';
    this.log('Logs cleared', 'info');
  }

  /**
   * Enable preview controls
   */
  private enablePreviewControls(): void {
    this.refreshBtn.disabled = false;
    this.openNewTabBtn.disabled = false;
  }

  /**
   * Disable preview controls
   */
  private disablePreviewControls(): void {
    this.refreshBtn.disabled = true;
    this.openNewTabBtn.disabled = true;
  }

  /**
   * Utility delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Initialize the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new AIWebBuilder();
  });
} else {
  new AIWebBuilder();
}
