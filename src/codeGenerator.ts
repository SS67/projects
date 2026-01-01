/**
 * Code generator that creates full-stack applications based on prompts
 */

export interface GeneratedApp {
  files: Record<string, string>;
  fileTree: Record<string, any>;
  framework: string;
  hasBackend: boolean;
  startCommand: string[];
}

export interface PromptAnalysis {
  framework: 'react' | 'vanilla' | 'vue' | 'svelte';
  hasBackend: boolean;
  backendFramework?: 'express' | 'fastify';
  features: string[];
  database?: 'sqlite' | 'localStorage' | 'memory';
}

export class CodeGenerator {
  /**
   * Analyze the prompt to determine what to generate
   */
  analyzePrompt(prompt: string): PromptAnalysis {
    const lowerPrompt = prompt.toLowerCase();

    // Detect frontend framework
    let framework: PromptAnalysis['framework'] = 'vanilla';
    if (lowerPrompt.includes('react')) framework = 'react';
    else if (lowerPrompt.includes('vue')) framework = 'vue';
    else if (lowerPrompt.includes('svelte')) framework = 'svelte';

    // Detect backend
    const hasBackend = lowerPrompt.includes('backend') ||
      lowerPrompt.includes('express') ||
      lowerPrompt.includes('api') ||
      lowerPrompt.includes('server');

    let backendFramework: 'express' | 'fastify' | undefined;
    if (hasBackend) {
      backendFramework = lowerPrompt.includes('fastify') ? 'fastify' : 'express';
    }

    // Detect database
    let database: PromptAnalysis['database'];
    if (lowerPrompt.includes('sqlite')) database = 'sqlite';
    else if (lowerPrompt.includes('localstorage')) database = 'localStorage';
    else database = 'memory';

    // Extract features
    const features: string[] = [];
    if (lowerPrompt.includes('todo') || lowerPrompt.includes('task')) features.push('todo');
    if (lowerPrompt.includes('auth') || lowerPrompt.includes('login')) features.push('auth');
    if (lowerPrompt.includes('chat')) features.push('chat');
    if (lowerPrompt.includes('blog')) features.push('blog');
    if (lowerPrompt.includes('weather')) features.push('weather');
    if (lowerPrompt.includes('dashboard')) features.push('dashboard');

    return {
      framework,
      hasBackend,
      backendFramework,
      features,
      database,
    };
  }

  /**
   * Generate a full-stack application based on the prompt
   */
  generateApp(prompt: string): GeneratedApp {
    const analysis = this.analyzePrompt(prompt);

    // Generate files based on analysis
    const files: Record<string, string> = {};
    let fileTree: Record<string, any> = {};
    let startCommand: string[] = ['run', 'dev'];

    if (analysis.framework === 'react') {
      const reactApp = this.generateReactApp(analysis);
      Object.assign(files, reactApp.files);
      fileTree = reactApp.fileTree;
    } else if (analysis.framework === 'vanilla') {
      const vanillaApp = this.generateVanillaApp(analysis);
      Object.assign(files, vanillaApp.files);
      fileTree = vanillaApp.fileTree;
    }

    return {
      files,
      fileTree,
      framework: analysis.framework,
      hasBackend: analysis.hasBackend,
      startCommand: ['npm', ...startCommand],
    };
  }

  /**
   * Generate a React application
   */
  private generateReactApp(analysis: PromptAnalysis): { files: Record<string, string>; fileTree: any } {
    const files: Record<string, string> = {};

    // Package.json
    files['package.json'] = JSON.stringify({
      name: 'generated-react-app',
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        react: '^18.2.0',
        'react-dom': '^18.2.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '^4.2.1',
        vite: '^5.0.10',
      },
    }, null, 2);

    // Vite config
    files['vite.config.js'] = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`;

    // Index HTML
    files['index.html'] = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated React App</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
`;

    // Main entry point
    files['src/main.jsx'] = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

    // App component
    files['src/App.jsx'] = this.generateReactAppComponent(analysis);

    // CSS
    files['src/index.css'] = this.generateDefaultCSS();

    // Create file tree structure for WebContainer
    const fileTree = {
      'package.json': { file: { contents: files['package.json'] } },
      'vite.config.js': { file: { contents: files['vite.config.js'] } },
      'index.html': { file: { contents: files['index.html'] } },
      src: {
        directory: {
          'main.jsx': { file: { contents: files['src/main.jsx'] } },
          'App.jsx': { file: { contents: files['src/App.jsx'] } },
          'index.css': { file: { contents: files['src/index.css'] } },
        },
      },
    };

    return { files, fileTree };
  }

  /**
   * Generate React App component based on features
   */
  private generateReactAppComponent(analysis: PromptAnalysis): string {
    if (analysis.features.includes('todo')) {
      return this.generateTodoReactComponent();
    } else if (analysis.features.includes('weather')) {
      return this.generateWeatherReactComponent();
    } else if (analysis.features.includes('chat')) {
      return this.generateChatReactComponent();
    }

    // Default app
    return `import React, { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1>Welcome to Your Generated App!</h1>
      <p>This app was generated by AI Web Builder</p>

      <div style={{
        marginTop: '2rem',
        padding: '2rem',
        background: '#f0f0f0',
        borderRadius: '8px'
      }}>
        <h2>Counter Example</h2>
        <p>Count: {count}</p>
        <button
          onClick={() => setCount(count + 1)}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            marginRight: '0.5rem'
          }}
        >
          Increment
        </button>
        <button
          onClick={() => setCount(0)}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            background: '#64748b',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default App;
`;
  }

  /**
   * Generate a Todo React component
   */
  private generateTodoReactComponent(): string {
    return `import React, { useState, useEffect } from 'react';

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('todos');
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (input.trim()) {
      setTodos([...todos, { id: Date.now(), text: input, completed: false }]);
      setInput('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div style={{
      maxWidth: '600px',
      margin: '2rem auto',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ textAlign: 'center', color: '#6366f1' }}>📝 Todo List</h1>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTodo()}
          placeholder="Add a new todo..."
          style={{
            flex: 1,
            padding: '0.75rem',
            fontSize: '1rem',
            border: '2px solid #e2e8f0',
            borderRadius: '6px'
          }}
        />
        <button
          onClick={addTodo}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Add
        </button>
      </div>

      <div>
        {todos.map(todo => (
          <div
            key={todo.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem',
              background: '#f8fafc',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
            <span style={{
              flex: 1,
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: todo.completed ? '#94a3b8' : '#1e293b'
            }}>
              {todo.text}
            </span>
            <button
              onClick={() => deleteTodo(todo.id)}
              style={{
                padding: '0.5rem 1rem',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {todos.length === 0 && (
        <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: '2rem' }}>
          No todos yet. Add one above to get started!
        </p>
      )}
    </div>
  );
}

export default App;
`;
  }

  /**
   * Generate a Weather Dashboard React component
   */
  private generateWeatherReactComponent(): string {
    return `import React, { useState } from 'react';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async () => {
    if (!city.trim()) return;

    setLoading(true);
    setError('');

    try {
      // Demo data - in production, use a real weather API
      await new Promise(resolve => setTimeout(resolve, 1000));

      setWeather({
        city: city,
        temp: Math.floor(Math.random() * 30) + 10,
        condition: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][Math.floor(Math.random() * 4)],
        humidity: Math.floor(Math.random() * 40) + 40,
        wind: Math.floor(Math.random() * 20) + 5
      });
    } catch (err) {
      setError('Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: '600px',
      margin: '2rem auto',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ textAlign: 'center', color: '#6366f1' }}>🌤️ Weather Dashboard</h1>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && fetchWeather()}
          placeholder="Enter city name..."
          style={{
            flex: 1,
            padding: '0.75rem',
            fontSize: '1rem',
            border: '2px solid #e2e8f0',
            borderRadius: '6px'
          }}
        />
        <button
          onClick={fetchWeather}
          disabled={loading}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            background: loading ? '#94a3b8' : '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Search'}
        </button>
      </div>

      {error && (
        <p style={{ color: '#ef4444', textAlign: 'center' }}>{error}</p>
      )}

      {weather && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '2rem',
          borderRadius: '12px',
          color: 'white'
        }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{weather.city}</h2>
          <p style={{ fontSize: '3rem', margin: '1rem 0' }}>{weather.temp}°C</p>
          <p style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>{weather.condition}</p>
          <div style={{ display: 'flex', justifyContent: 'space-around' }}>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Humidity</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{weather.humidity}%</p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Wind</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{weather.wind} km/h</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
`;
  }

  /**
   * Generate a Chat React component
   */
  private generateChatReactComponent(): string {
    return `import React, { useState, useEffect, useRef } from 'react';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: 'Welcome to the chat!', sender: 'system', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages([...messages, newMessage]);
    setInput('');

    // Simulate bot response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: \`You said: "\${input}"\`,
        sender: 'bot',
        timestamp: new Date()
      }]);
    }, 1000);
  };

  return (
    <div style={{
      maxWidth: '800px',
      margin: '2rem auto',
      padding: '1rem',
      fontFamily: 'system-ui, sans-serif',
      height: '80vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <h1 style={{ textAlign: 'center', color: '#6366f1' }}>💬 Chat Application</h1>

      <div style={{
        flex: 1,
        background: '#f8fafc',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '1rem',
        overflowY: 'auto'
      }}>
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: '1rem'
            }}
          >
            <div style={{
              maxWidth: '70%',
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              background: msg.sender === 'user' ? '#6366f1' :
                         msg.sender === 'system' ? '#f1f5f9' : '#e2e8f0',
              color: msg.sender === 'user' ? 'white' : '#1e293b'
            }}>
              <p style={{ margin: 0 }}>{msg.text}</p>
              <p style={{
                margin: '0.25rem 0 0 0',
                fontSize: '0.75rem',
                opacity: 0.7
              }}>
                {msg.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '0.75rem',
            fontSize: '1rem',
            border: '2px solid #e2e8f0',
            borderRadius: '6px'
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '1rem',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
`;
  }

  /**
   * Generate a vanilla JavaScript application
   */
  private generateVanillaApp(analysis: PromptAnalysis): { files: Record<string, string>; fileTree: any } {
    const files: Record<string, string> = {};

    // Package.json
    files['package.json'] = JSON.stringify({
      name: 'generated-vanilla-app',
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      devDependencies: {
        vite: '^5.0.10',
      },
    }, null, 2);

    // Index HTML
    files['index.html'] = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated App</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div id="app">
    <h1>Welcome to Your Generated App!</h1>
    <p>This app was created by AI Web Builder</p>
    <button id="clickBtn">Click Me!</button>
    <p id="counter">Clicks: 0</p>
  </div>
  <script type="module" src="/main.js"></script>
</body>
</html>
`;

    // Main JS
    files['main.js'] = `let count = 0;

const btn = document.getElementById('clickBtn');
const counter = document.getElementById('counter');

btn.addEventListener('click', () => {
  count++;
  counter.textContent = \`Clicks: \${count}\`;
});

console.log('App initialized!');
`;

    // CSS
    files['style.css'] = this.generateDefaultCSS();

    // File tree
    const fileTree = {
      'package.json': { file: { contents: files['package.json'] } },
      'index.html': { file: { contents: files['index.html'] } },
      'main.js': { file: { contents: files['main.js'] } },
      'style.css': { file: { contents: files['style.css'] } },
    };

    return { files, fileTree };
  }

  /**
   * Generate default CSS
   */
  private generateDefaultCSS(): string {
    return `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

#app, #root {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  min-width: 300px;
}

h1 {
  color: #6366f1;
  margin-bottom: 1rem;
}

button {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

button:hover {
  background: #4f46e5;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
}

input[type="text"] {
  padding: 0.75rem;
  font-size: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  width: 100%;
}

input[type="text"]:focus {
  outline: none;
  border-color: #6366f1;
}
`;
  }
}
