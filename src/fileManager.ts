/**
 * File system manager for handling generated files
 */

export interface FileItem {
  name: string;
  path: string;
  content: string;
  isDirectory?: boolean;
}

export class FileManager {
  private files: Map<string, string> = new Map();
  private activeFile: string | null = null;
  private onFileSelectCallback?: (path: string, content: string) => void;

  /**
   * Set files from generated app
   */
  setFiles(filesRecord: Record<string, string>): void {
    this.files.clear();

    for (const [path, content] of Object.entries(filesRecord)) {
      this.files.set(path, content);
    }

    // Auto-select first file
    if (this.files.size > 0) {
      const firstFile = Array.from(this.files.keys())[0];
      this.selectFile(firstFile);
    }
  }

  /**
   * Get all files as an array
   */
  getFiles(): FileItem[] {
    const items: FileItem[] = [];

    for (const [path, content] of this.files.entries()) {
      items.push({
        name: this.getFileName(path),
        path,
        content,
      });
    }

    return items.sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Get file content by path
   */
  getFileContent(path: string): string | null {
    return this.files.get(path) || null;
  }

  /**
   * Select a file
   */
  selectFile(path: string): void {
    const content = this.files.get(path);
    if (content !== undefined) {
      this.activeFile = path;
      if (this.onFileSelectCallback) {
        this.onFileSelectCallback(path, content);
      }
    }
  }

  /**
   * Get currently active file
   */
  getActiveFile(): string | null {
    return this.activeFile;
  }

  /**
   * Set file select callback
   */
  onFileSelect(callback: (path: string, content: string) => void): void {
    this.onFileSelectCallback = callback;
  }

  /**
   * Extract file name from path
   */
  private getFileName(path: string): string {
    const parts = path.split('/');
    return parts[parts.length - 1];
  }

  /**
   * Get file tree structure for display
   */
  getFileTree(): { name: string; path: string; level: number }[] {
    const tree: { name: string; path: string; level: number }[] = [];

    for (const path of this.files.keys()) {
      const parts = path.split('/');
      const level = parts.length - 1;

      tree.push({
        name: parts[parts.length - 1],
        path,
        level,
      });
    }

    return tree.sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Download files as a zip (simplified - creates individual files)
   */
  downloadFiles(): void {
    // In a real implementation, you'd create a zip file
    // For now, we'll just download the package.json as an example
    const packageJson = this.files.get('package.json');

    if (packageJson) {
      this.downloadFile('package.json', packageJson);
    }
  }

  /**
   * Download a single file
   */
  private downloadFile(filename: string, content: string): void {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Clear all files
   */
  clear(): void {
    this.files.clear();
    this.activeFile = null;
  }

  /**
   * Get files count
   */
  getFilesCount(): number {
    return this.files.size;
  }

  /**
   * Check if has files
   */
  hasFiles(): boolean {
    return this.files.size > 0;
  }
}
