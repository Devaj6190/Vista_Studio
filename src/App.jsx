import { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import './index.css';
import './vista-theme.css';
import './App.css';

export default function App() {
  const [files, setFiles] = useState({
    'app.js': { name: 'app.js', language: 'javascript', content: '// Write your JavaScript code here\nconsole.log("Hello Vista!");\n\n// Try some code!\nfunction greet(name) {\n  return `Welcome to Vista Studio, ${name}!`;\n}\n\nconsole.log(greet("Developer"));' },
    'index.html': { name: 'index.html', language: 'html', content: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My App</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>' },
    'styles.css': { name: 'styles.css', language: 'css', content: 'body {\n  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;\n  background: linear-gradient(to bottom, #2a5298 0%, #1e3c72 100%);\n  color: white;\n}' }
  });
  
  const [activeFiles, setActiveFiles] = useState(['app.js']); // Support multiple open files
  const [terminalOutput, setTerminalOutput] = useState('Microsoft Windows [Version 6.0.6002]\nCopyright (c) 2006 Microsoft Corporation. All rights reserved.\n\nC:\\Users\\Admin>');
  const [terminalInput, setTerminalInput] = useState('');
  const [sidebarWidth, setSidebarWidth] = useState(200);
  const [terminalHeight, setTerminalHeight] = useState(180);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [isResizingTerminal, setIsResizingTerminal] = useState(false);
  const [splitFiles, setSplitFiles] = useState([]); // Separate array for split view
  const [terminalStartY, setTerminalStartY] = useState(0);
  const [terminalStartHeight, setTerminalStartHeight] = useState(0);
  
  const editorRef = useRef(null);
  const terminalRef = useRef(null);

  // Auto-scroll terminal when output changes
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  // Handle sidebar resizing
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizingSidebar) {
        e.preventDefault();
        const newWidth = Math.max(150, Math.min(600, e.clientX));
        setSidebarWidth(newWidth);
      }
      if (isResizingTerminal) {
        e.preventDefault();
        const deltaY = terminalStartY - e.clientY; // Positive when moving up, negative when moving down
        const newHeight = terminalStartHeight + deltaY;
        const clampedHeight = Math.max(100, Math.min(700, newHeight));
        console.log('deltaY:', deltaY, 'newHeight:', newHeight, 'clamped:', clampedHeight);
        setTerminalHeight(clampedHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizingSidebar(false);
      setIsResizingTerminal(false);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    if (isResizingSidebar || isResizingTerminal) {
      document.body.style.userSelect = 'none';
      if (isResizingSidebar) document.body.style.cursor = 'col-resize';
      if (isResizingTerminal) document.body.style.cursor = 'row-resize';
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };
  }, [isResizingSidebar, isResizingTerminal, terminalStartY, terminalStartHeight]);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleEditorChange = (value, fileName) => {
    setFiles(prev => ({
      ...prev,
      [fileName]: { ...prev[fileName], content: value }
    }));
  };

  const runCode = () => {
    const code = files[activeFiles[0]].content;
    const logs = [];
    
    const originalLog = console.log;
    console.log = (...args) => {
      logs.push(args.join(' '));
      originalLog(...args);
    };

    try {
      eval(code);
      const output = logs.join('\n') || 'Code executed successfully!';
      setTerminalOutput(prev => prev + '\n\nC:\\Users\\Admin> node ' + activeFiles[0] + '\n' + output + '\n\nC:\\Users\\Admin>');
    } catch (err) {
      setTerminalOutput(prev => prev + '\n\nC:\\Users\\Admin> node ' + activeFiles[0] + '\nError: ' + err.message + '\n\nC:\\Users\\Admin>');
    } finally {
      console.log = originalLog;
    }
  };

  const handleTerminalCommand = (e) => {
    if (e.key === 'Enter') {
      const command = terminalInput.trim();
      if (command === 'cls' || command === 'clear') {
        setTerminalOutput('Microsoft Windows [Version 6.0.6002]\nCopyright (c) 2006 Microsoft Corporation. All rights reserved.\n\nC:\\Users\\Admin>');
      } else if (command) {
        setTerminalOutput(prev => prev + ' ' + command + '\n\'' + command + '\' is not recognized as an internal or external command.\n\nC:\\Users\\Admin>');
      }
      setTerminalInput('');
    }
  };

  const createNewFile = () => {
    const fileName = prompt('Enter file name:');
    if (fileName && !files[fileName]) {
      const ext = fileName.split('.').pop();
      const langMap = { js: 'javascript', html: 'html', css: 'css', py: 'python', json: 'json' };
      setFiles(prev => ({
        ...prev,
        [fileName]: { name: fileName, language: langMap[ext] || 'plaintext', content: '' }
      }));
      setActiveFiles([fileName]);
    }
  };

  const openFileInSplit = (fileName) => {
    if (!splitFiles.includes(fileName)) {
      setSplitFiles(prev => [...prev, fileName]);
    }
  };

  const closeFileFromSplit = (fileName) => {
    setSplitFiles(prev => prev.filter(f => f !== fileName));
  };

  const openFileInMain = (fileName) => {
    setActiveFiles([fileName]);
  };

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      display: 'flex',
      flexDirection: 'column',
      background: 'transparent',
      overflow: 'hidden',
      margin: 0,
      padding: 0
    }}>
      {/* Vista-style Title Bar with Glass Effect */}
      <div style={{
        background: 'rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.15)',
        padding: '4px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backdropFilter: 'blur(40px) saturate(180%)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.2)',
        height: '30px',
        WebkitAppRegion: 'drag'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '20px',
            height: '20px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(224,224,224,0.8) 100%)',
            borderRadius: '3px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 'bold',
            color: '#4a90e2',
            boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
            border: '1px solid rgba(255,255,255,0.6)'
          }}>VS</div>
          <span style={{ color: 'white', fontWeight: '600', fontSize: '11px', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>Vista Studio</span>
        </div>
        <div style={{ display: 'flex', gap: '2px', WebkitAppRegion: 'no-drag' }}>
          <div 
            onClick={() => window.electron?.minimizeWindow()}
            style={{
            width: '24px',
            height: '20px',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.15) 100%)',
            border: '1px solid rgba(255,255,255,0.4)',
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '10px',
            color: 'white',
            textShadow: '0 1px 1px rgba(0,0,0,0.5)'
          }}>_</div>
          <div 
            onClick={() => window.electron?.maximizeWindow()}
            style={{
            width: '24px',
            height: '20px',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.15) 100%)',
            border: '1px solid rgba(255,255,255,0.4)',
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '10px',
            color: 'white'
          }}>□</div>
          <div 
            onClick={() => window.electron?.closeWindow()}
            style={{
            width: '24px',
            height: '20px',
            background: 'linear-gradient(180deg, rgba(231, 76, 60, 0.9) 0%, rgba(192, 57, 43, 0.9) 100%)',
            border: '1px solid rgba(255,255,255,0.4)',
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '10px',
            color: 'white',
            fontWeight: 'bold'
          }}>×</div>
        </div>
      </div>

      {/* Menu Bar */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        padding: '4px 8px',
        display: 'flex',
        gap: '16px',
        fontSize: '11px',
        color: 'white',
        backdropFilter: 'blur(30px) saturate(150%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)'
      }}>
        <span style={{ cursor: 'pointer', textShadow: '0 1px 1px rgba(0,0,0,0.3)' }}>File</span>
        <span style={{ cursor: 'pointer', textShadow: '0 1px 1px rgba(0,0,0,0.3)' }}>Edit</span>
        <span style={{ cursor: 'pointer', textShadow: '0 1px 1px rgba(0,0,0,0.3)' }}>View</span>
        <span style={{ cursor: 'pointer', textShadow: '0 1px 1px rgba(0,0,0,0.3)' }}>Run</span>
        <span style={{ cursor: 'pointer', textShadow: '0 1px 1px rgba(0,0,0,0.3)' }}>Help</span>
      </div>

      {/* Toolbar */}
      <div style={{
        background: 'rgba(255,255,255,0.04)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        padding: '6px 8px',
        display: 'flex',
        gap: '8px',
        backdropFilter: 'blur(25px) saturate(150%)'
      }}>
        <button onClick={createNewFile} style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.2) 100%)',
          border: '1px solid rgba(255,255,255,0.4)',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '3px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.4)',
          textShadow: '0 1px 1px rgba(0,0,0,0.3)'
        }}>📄 New</button>
        <button onClick={runCode} style={{
          background: 'linear-gradient(180deg, rgba(144, 238, 144, 0.9) 0%, rgba(118, 217, 118, 0.9) 100%)',
          border: '1px solid rgba(255,255,255,0.4)',
          color: '#1a5a1a',
          padding: '4px 12px',
          borderRadius: '3px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.5)'
        }}>▶ Run</button>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Resizable Sidebar */}
        <div style={{
          width: `${sidebarWidth}px`,
          background: 'rgba(240, 248, 255, 0.12)',
          borderRight: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(40px) saturate(180%)',
          padding: '8px',
          overflowY: 'auto',
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
          position: 'relative'
        }}>
          <div style={{ color: '#4a90e2', fontSize: '10px', fontWeight: '700', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Explorer</div>
          {Object.keys(files).map(fileName => (
            <div
              key={fileName}
              onClick={() => openFileInMain(fileName)}
              onDoubleClick={() => openFileInSplit(fileName)}
              style={{
                padding: '6px 8px',
                cursor: 'pointer',
                borderRadius: '3px',
                fontSize: '11px',
                marginBottom: '2px',
                background: activeFiles[0] === fileName ? 'rgba(74, 144, 226, 0.2)' : 'transparent',
                color: activeFiles[0] === fileName ? '#fff' : 'rgba(255,255,255,0.8)',
                border: activeFiles[0] === fileName ? '1px solid rgba(74, 144, 226, 0.4)' : '1px solid transparent',
                fontWeight: activeFiles[0] === fileName ? '600' : '400',
                boxShadow: activeFiles[0] === fileName ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              📄 {fileName}
            </div>
          ))}
          
          {/* Resize Handle */}
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizingSidebar(true);
            }}
            style={{
              position: 'absolute',
              right: -3,
              top: 0,
              bottom: 0,
              width: '8px',
              cursor: 'col-resize',
              background: isResizingSidebar ? 'rgba(74, 144, 226, 0.6)' : 'transparent',
              transition: 'background 0.2s',
              zIndex: 100
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.4)'}
            onMouseLeave={(e) => !isResizingSidebar && (e.target.style.background = 'transparent')}
          />
        </div>

        {/* Editor Area with Split View */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(30px) saturate(150%)', minHeight: 0 }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            background: 'rgba(230, 240, 250, 0.1)',
            borderBottom: '2px solid rgba(74, 144, 226, 0.2)',
            gap: '2px',
            padding: '2px 4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            backdropFilter: 'blur(20px)'
          }}>
            {activeFiles.map(fileName => (
              <div
                key={fileName}
                style={{
                  padding: '6px 14px',
                  borderRadius: '4px 4px 0 0',
                  cursor: 'pointer',
                  fontSize: '11px',
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  border: '1px solid rgba(74, 144, 226, 0.2)',
                  borderBottom: 'none',
                  fontWeight: '600',
                  boxShadow: '0 -2px 4px rgba(0,0,0,0.05)',
                  marginBottom: '-2px',
                  backdropFilter: 'blur(15px)'
                }}
              >
                {fileName}
              </div>
            ))}
          </div>

          {/* Main Editor and Split View Side by Side */}
          <div style={{ flex: 1, display: 'flex', position: 'relative' }}>
            {/* Main Editor */}
            <div style={{ flex: 1, position: 'relative' }}>
              <Editor
                height="100%"
                language={files[activeFiles[0]].language}
                value={files[activeFiles[0]].content}
                onChange={(value) => handleEditorChange(value, activeFiles[0])}
                onMount={handleEditorDidMount}
                theme="vs-dark"
                options={{
                  minimap: { enabled: true },
                  fontSize: 13,
                  fontFamily: "'Consolas', 'Courier New', monospace",
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                  cursorBlinking: 'smooth',
                  smoothScrolling: true,
                  background: '#1e1e1e00'
                }}
              />
            </div>

            {/* Split View - Side by Side */}
            {splitFiles.length > 0 && (
              <div style={{ 
                flex: 1, 
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '2px solid rgba(74, 144, 226, 0.3)',
                background: 'rgba(0,0,0,0.1)',
                backdropFilter: 'blur(20px)'
              }}>
                {/* Split Tabs */}
                <div style={{
                  display: 'flex',
                  background: 'rgba(230, 240, 250, 0.08)',
                  borderBottom: '1px solid rgba(74, 144, 226, 0.2)',
                  gap: '2px',
                  padding: '2px 4px',
                  backdropFilter: 'blur(15px)'
                }}>
                  {splitFiles.map(fileName => (
                    <div
                      key={fileName}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '4px 4px 0 0',
                        cursor: 'pointer',
                        fontSize: '11px',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        border: '1px solid rgba(74, 144, 226, 0.2)',
                        borderBottom: 'none',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      {fileName}
                      <span 
                        onClick={(e) => {
                          e.stopPropagation();
                          closeFileFromSplit(fileName);
                        }}
                        style={{ 
                          cursor: 'pointer', 
                          color: '#e74c3c', 
                          fontWeight: 'bold',
                          fontSize: '14px',
                          padding: '0 4px',
                          borderRadius: '3px',
                          background: 'rgba(231, 76, 60, 0.2)'
                        }}
                      >×</span>
                    </div>
                  ))}
                </div>

                {/* Split Editors Stacked */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {splitFiles.map((fileName, index) => (
                    <div 
                      key={fileName}
                      style={{ 
                        flex: 1, 
                        position: 'relative',
                        borderBottom: index < splitFiles.length - 1 ? '2px solid rgba(74, 144, 226, 0.3)' : 'none'
                      }}
                    >
                      <Editor
                        height="100%"
                        language={files[fileName].language}
                        value={files[fileName].content}
                        onChange={(value) => handleEditorChange(value, fileName)}
                        theme="vs-dark"
                        options={{
                          minimap: { enabled: true },
                          fontSize: 13,
                          fontFamily: "'Consolas', 'Courier New', monospace",
                          lineNumbers: 'on',
                          roundedSelection: true,
                          scrollBeyondLastLine: false,
                          automaticLayout: true,
                          tabSize: 2,
                          wordWrap: 'on',
                          cursorBlinking: 'smooth',
                          smoothScrolling: true,
                          background: '#1e1e1e00'
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resizable Terminal */}
          <div style={{
            height: `${terminalHeight}px`,
            background: 'rgba(0, 0, 0, 0.15)',
            borderTop: '2px solid rgba(74, 144, 226, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
            backdropFilter: 'blur(40px) saturate(150%)',
            position: 'relative',
            flexShrink: 0,
            overflow: 'hidden'
          }}>
            {/* Resize Handle */}
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setTerminalStartY(e.clientY);
                setTerminalStartHeight(terminalHeight);
                setIsResizingTerminal(true);
              }}
              style={{
                position: 'absolute',
                top: -4,
                left: 0,
                right: 0,
                height: '8px',
                cursor: 'row-resize',
                background: isResizingTerminal ? 'rgba(74, 144, 226, 0.6)' : 'transparent',
                transition: 'background 0.2s',
                zIndex: 100
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.4)'}
              onMouseLeave={(e) => !isResizingTerminal && (e.target.style.background = 'transparent')}
            />
            
            <div style={{
              padding: '4px 12px',
              background: 'rgba(74, 144, 226, 0.15)',
              borderBottom: '1px solid rgba(74, 144, 226, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backdropFilter: 'blur(20px)'
            }}>
              <span style={{ color: '#64B5F6', fontSize: '11px', fontWeight: '600' }}>TERMINAL</span>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>cmd.exe</span>
            </div>
            <div
              ref={terminalRef}
              style={{
              flex: 1,
              padding: '8px 12px',
              fontFamily: "'Consolas', 'Courier New', monospace",
              fontSize: '12px',
              color: '#c0c0c0',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap'
            }}>
              {terminalOutput}
              <div style={{ display: 'flex', marginTop: '4px' }}>
                <span style={{ color: '#c0c0c0' }}>C:\Users\Admin&gt; </span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  onKeyDown={handleTerminalCommand}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#c0c0c0',
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    outline: 'none',
                    flex: 1,
                    marginLeft: '4px'
                  }}
                  autoFocus
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div style={{
        background: 'rgba(74, 144, 226, 0.08)',
        borderTop: '1px solid rgba(255,255,255,0.15)',
        padding: '3px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '10px',
        color: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(30px) saturate(150%)',
        boxShadow: '0 -1px 3px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.08)',
        textShadow: '0 1px 2px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span>📁 {activeFiles.length + splitFiles.length} file{(activeFiles.length + splitFiles.length) > 1 ? 's' : ''} open</span>
          {activeFiles[0] && <span>🔷 {files[activeFiles[0]].language}</span>}
        </div>
        <div>Ready</div>
      </div>
    </div>
  );
}