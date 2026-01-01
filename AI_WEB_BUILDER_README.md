# 🤖 AI Web Builder

A powerful workflow for generating full-stack web applications from natural language prompts using WebContainers and TypeScript. This tool runs entirely in the browser, providing a complete development environment without requiring any local setup.

## ✨ Features

- **Natural Language to Code**: Describe your app idea, and the AI generates a complete working application
- **WebContainer Integration**: Run Node.js and development servers directly in the browser
- **Live Preview**: See your generated app running in real-time with hot reload
- **Multiple Frameworks**: Supports React, Vue, Svelte, and vanilla JavaScript
- **Full-Stack Support**: Generate both frontend and backend code
- **TypeScript First**: Built with TypeScript for type safety and better developer experience
- **Pre-built Templates**: Quick-start templates for common app types (Todo, Weather, Chat, Blog, etc.)
- **File Explorer**: Browse and view all generated files
- **Console Logs**: Real-time feedback on build process and errors
- **Download Projects**: Export your generated applications

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Usage

1. Open `ai-builder.html` in your browser
2. Enter a prompt describing the app you want to build
3. Click "Generate App" and watch the magic happen!
4. View your running app in the live preview panel
5. Browse and edit the generated code in the file explorer

### Example Prompts

- **Todo List**: "Create a todo list app with React and localStorage"
- **Weather Dashboard**: "Build a weather dashboard with API integration"
- **Chat Application**: "Create a real-time chat app with WebSockets"
- **Blog Platform**: "Build a blog with Express backend and SQLite"
- **E-commerce**: "Create an e-commerce site with product catalog and cart"

## 🏗️ Architecture

### Core Components

#### 1. **WebContainerManager** (`src/webcontainer.ts`)

Manages the WebContainer runtime for executing code in the browser:

- Initializes and boots WebContainer instances
- Mounts generated files to the virtual filesystem
- Installs npm dependencies
- Starts development servers
- Executes commands and captures output
- Handles file read/write operations

```typescript
const webContainer = new WebContainerManager();
await webContainer.initialize();
await webContainer.mountFiles(fileTree);
await webContainer.installDependencies();
const url = await webContainer.startDevServer();
```

#### 2. **CodeGenerator** (`src/codeGenerator.ts`)

Analyzes prompts and generates complete applications:

- Parses natural language prompts
- Detects frameworks, features, and requirements
- Generates project structure and boilerplate
- Creates framework-specific components
- Supports React, Vue, Svelte, and vanilla JS
- Includes pre-built templates for common patterns

```typescript
const generator = new CodeGenerator();
const analysis = generator.analyzePrompt(prompt);
const app = generator.generateApp(prompt);
```

#### 3. **FileManager** (`src/fileManager.ts`)

Manages the generated files and user interactions:

- Stores and organizes generated files
- Provides file tree visualization
- Handles file selection and viewing
- Supports file downloads
- Maintains active file state

```typescript
const fileManager = new FileManager();
fileManager.setFiles(generatedFiles);
fileManager.onFileSelect((path, content) => {
  displayFile(path, content);
});
```

#### 4. **AIWebBuilder** (`src/main.ts`)

Main application controller that coordinates all components:

- Manages UI state and interactions
- Orchestrates the generation workflow
- Handles user events (buttons, inputs)
- Updates preview and logs
- Provides real-time feedback

## 🎨 UI Components

### Header
- Application title and description
- Clean, modern design with gradient background

### Prompt Section
- Large textarea for entering app descriptions
- Quick-start example chips
- Generate and Clear buttons

### Status Panel
- Real-time progress indicators
- Step-by-step feedback during generation
- Visual status icons

### Workspace
- **File Explorer**: Browse generated files with syntax highlighting
- **Live Preview**: See your app running in an iframe
- **Code Editor**: View file contents with proper formatting

### Console Logs
- Real-time build output
- Error messages and warnings
- Success notifications
- Timestamped entries with color coding

## 🔧 Workflow Process

1. **Prompt Analysis**
   - Parse user input
   - Detect frameworks and features
   - Determine project structure

2. **Code Generation**
   - Generate package.json with dependencies
   - Create framework-specific files
   - Build component templates
   - Add styling and configuration

3. **WebContainer Setup**
   - Boot WebContainer instance
   - Mount generated files to virtual FS
   - Install npm dependencies
   - Configure development server

4. **Development Server**
   - Start Vite dev server
   - Enable hot module replacement
   - Provide live preview URL
   - Stream console output

5. **Live Preview**
   - Display running application
   - Enable refresh and new tab options
   - Maintain responsive layout

## 📦 Generated Project Structure

### React Application
```
generated-react-app/
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── index.html            # HTML entry point
└── src/
    ├── main.jsx          # React app initialization
    ├── App.jsx           # Main App component
    └── index.css         # Global styles
```

### Vanilla JavaScript Application
```
generated-vanilla-app/
├── package.json          # Dependencies and scripts
├── index.html            # HTML with app structure
├── main.js               # JavaScript logic
└── style.css             # Styling
```

## 🎯 Supported Features

### Frameworks
- ✅ React with Vite
- ✅ Vanilla JavaScript
- 🔄 Vue (coming soon)
- 🔄 Svelte (coming soon)

### Application Types
- ✅ Todo Lists
- ✅ Weather Dashboards
- ✅ Chat Applications
- ✅ Blogs
- 🔄 E-commerce (coming soon)
- 🔄 Dashboards (coming soon)

### Backend Support
- 🔄 Express.js (coming soon)
- 🔄 Fastify (coming soon)
- 🔄 WebSocket servers (coming soon)

### Data Storage
- ✅ localStorage
- ✅ In-memory
- 🔄 SQLite (coming soon)
- 🔄 IndexedDB (coming soon)

## 🛠️ Technical Details

### WebContainers

WebContainers provide a complete Node.js environment in the browser:
- Full Node.js runtime (v16+)
- npm package installation
- File system operations
- Process spawning
- Network access

**Security Headers Required:**
```javascript
{
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Opener-Policy': 'same-origin'
}
```

### Build System

Uses Vite for fast development:
- Lightning-fast HMR (Hot Module Replacement)
- Optimized build output
- Plugin ecosystem
- TypeScript support out of the box

### Code Generation Strategy

1. **Template-based**: Pre-built templates for common patterns
2. **Dynamic**: Generates code based on prompt analysis
3. **Modular**: Separates concerns (components, styles, logic)
4. **Best Practices**: Follows framework conventions and patterns

## 📝 Configuration

### Vite Configuration (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
    },
  },
});
```

### TypeScript Configuration (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true
  }
}
```

## 🔍 Advanced Usage

### Custom Templates

Add your own templates to `codeGenerator.ts`:

```typescript
private generateCustomComponent(): string {
  return `
    // Your custom component code
  `;
}
```

### Extending WebContainer

Add custom commands:

```typescript
await webContainer.runCommand('npm', ['run', 'custom-script']);
```

### File Operations

```typescript
// Write files
await webContainer.writeFile('/src/new-file.js', content);

// Read files
const content = await webContainer.readFile('/package.json');
```

## 🐛 Troubleshooting

### WebContainer not loading
- Ensure CORS headers are set correctly
- Check browser compatibility (Chrome/Edge recommended)
- Verify network connectivity

### Dependencies failing to install
- Check npm registry availability
- Verify package.json syntax
- Review console logs for specific errors

### Preview not showing
- Check if dev server started successfully
- Verify port isn't blocked
- Look for build errors in console

## 🚀 Performance Optimization

- **Lazy Loading**: Only load components when needed
- **Code Splitting**: Separate chunks for better caching
- **Tree Shaking**: Remove unused code automatically
- **Minification**: Compress code in production builds

## 🔐 Security Considerations

- WebContainers run in isolated browser context
- No access to local file system
- Network requests are sandboxed
- Safe execution of user-generated code

## 📊 Browser Compatibility

| Browser | Supported | Notes |
|---------|-----------|-------|
| Chrome  | ✅ | Recommended |
| Edge    | ✅ | Chromium-based |
| Firefox | ⚠️ | Limited support |
| Safari  | ⚠️ | Experimental |

## 🤝 Contributing

This is a workflow template. To customize:

1. Modify code generation templates in `codeGenerator.ts`
2. Add new framework support
3. Extend WebContainer capabilities
4. Improve UI/UX
5. Add more example prompts

## 📄 License

MIT License - Feel free to use and modify for your projects!

## 🔗 Resources

- [WebContainers Documentation](https://webcontainers.io/guides/introduction)
- [Vite Documentation](https://vitejs.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [React Documentation](https://react.dev/)

## 🎓 Learning Path

1. **Beginners**: Start with simple prompts (todo lists, counters)
2. **Intermediate**: Try complex UIs (dashboards, forms)
3. **Advanced**: Experiment with full-stack apps (APIs, databases)

## 💡 Tips

- Be specific in your prompts for better results
- Start simple and iterate
- Review generated code to learn patterns
- Experiment with different frameworks
- Use the file explorer to understand project structure

## 🌟 Future Enhancements

- [ ] AI-powered code refinement
- [ ] Multi-page application support
- [ ] Database integration
- [ ] Authentication templates
- [ ] API generation
- [ ] Testing framework setup
- [ ] Deployment automation
- [ ] Code versioning
- [ ] Collaborative editing
- [ ] Custom theme support

---

Built with ❤️ using WebContainers, TypeScript, and modern web technologies.
