import { WebContainer } from '@webcontainer/api';

/**
 * WebContainer manager for running full-stack applications in the browser
 */
export class WebContainerManager {
  private container: WebContainer | null = null;
  private serverProcess: any = null;
  private onLogCallback?: (message: string, type: 'info' | 'error' | 'success') => void;

  /**
   * Initialize the WebContainer instance
   */
  async initialize(): Promise<void> {
    if (this.container) {
      this.log('WebContainer already initialized', 'info');
      return;
    }

    try {
      this.log('Booting WebContainer...', 'info');
      this.container = await WebContainer.boot();
      this.log('WebContainer initialized successfully', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to initialize WebContainer: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Mount files to the WebContainer filesystem
   */
  async mountFiles(fileTree: Record<string, any>): Promise<void> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      this.log('Mounting files to WebContainer...', 'info');
      await this.container.mount(fileTree);
      this.log(`Mounted ${Object.keys(fileTree).length} files/directories`, 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to mount files: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Install dependencies using npm
   */
  async installDependencies(): Promise<void> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      this.log('Installing dependencies...', 'info');
      const installProcess = await this.container.spawn('npm', ['install']);

      installProcess.output.pipeTo(
        new WritableStream({
          write: (data) => {
            this.log(data, 'info');
          },
        })
      );

      const exitCode = await installProcess.exit;

      if (exitCode !== 0) {
        throw new Error(`npm install failed with exit code ${exitCode}`);
      }

      this.log('Dependencies installed successfully', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to install dependencies: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Start the development server
   */
  async startDevServer(command: string = 'npm', args: string[] = ['run', 'dev']): Promise<string> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      // Kill existing server if running
      if (this.serverProcess) {
        this.serverProcess.kill();
        this.serverProcess = null;
      }

      this.log('Starting development server...', 'info');
      this.serverProcess = await this.container.spawn(command, args);

      this.serverProcess.output.pipeTo(
        new WritableStream({
          write: (data) => {
            this.log(data, 'info');
          },
        })
      );

      // Wait for server to be ready
      this.container.on('server-ready', (port, url) => {
        this.log(`Server ready on port ${port}: ${url}`, 'success');
      });

      // Get the URL of the running server
      const url = await this.waitForServer();
      this.log(`Development server started: ${url}`, 'success');

      return url;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to start dev server: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Wait for the server to start and return its URL
   */
  private async waitForServer(timeout: number = 30000): Promise<string> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      const checkServer = async () => {
        if (Date.now() - startTime > timeout) {
          reject(new Error('Server startup timeout'));
          return;
        }

        try {
          // Try to get server URL (this is a simplified approach)
          // In production, you'd listen to the 'server-ready' event
          const url = await this.getServerUrl();
          if (url) {
            resolve(url);
          } else {
            setTimeout(checkServer, 500);
          }
        } catch {
          setTimeout(checkServer, 500);
        }
      };

      checkServer();
    });
  }

  /**
   * Get the server URL (simplified - in production use server-ready event)
   */
  private async getServerUrl(): Promise<string | null> {
    if (!this.container) return null;

    try {
      // WebContainer provides a URL for accessing the running application
      // This is typically exposed via the server-ready event
      // For now, we'll return a placeholder that gets updated
      const port = 3000; // Default port, should be dynamic
      return `http://localhost:${port}`;
    } catch {
      return null;
    }
  }

  /**
   * Execute a command in the WebContainer
   */
  async runCommand(command: string, args: string[]): Promise<string> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      this.log(`Running command: ${command} ${args.join(' ')}`, 'info');
      const process = await this.container.spawn(command, args);

      let output = '';
      process.output.pipeTo(
        new WritableStream({
          write: (data) => {
            output += data;
            this.log(data, 'info');
          },
        })
      );

      const exitCode = await process.exit;

      if (exitCode !== 0) {
        throw new Error(`Command failed with exit code ${exitCode}`);
      }

      return output;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Command failed: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Write a file to the WebContainer filesystem
   */
  async writeFile(path: string, content: string): Promise<void> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.container.fs.writeFile(path, content);
      this.log(`File written: ${path}`, 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to write file ${path}: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Read a file from the WebContainer filesystem
   */
  async readFile(path: string): Promise<string> {
    if (!this.container) {
      throw new Error('WebContainer not initialized');
    }

    try {
      const content = await this.container.fs.readFile(path, 'utf-8');
      return content;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(`Failed to read file ${path}: ${errorMessage}`, 'error');
      throw error;
    }
  }

  /**
   * Set logging callback
   */
  setLogCallback(callback: (message: string, type: 'info' | 'error' | 'success') => void): void {
    this.onLogCallback = callback;
  }

  /**
   * Log a message
   */
  private log(message: string, type: 'info' | 'error' | 'success'): void {
    if (this.onLogCallback) {
      this.onLogCallback(message, type);
    }
  }

  /**
   * Get the WebContainer instance
   */
  getContainer(): WebContainer | null {
    return this.container;
  }

  /**
   * Cleanup and destroy the WebContainer
   */
  async destroy(): Promise<void> {
    if (this.serverProcess) {
      this.serverProcess.kill();
      this.serverProcess = null;
    }

    if (this.container) {
      // WebContainer doesn't have a destroy method, but we can clean up references
      this.container = null;
      this.log('WebContainer cleaned up', 'info');
    }
  }
}
