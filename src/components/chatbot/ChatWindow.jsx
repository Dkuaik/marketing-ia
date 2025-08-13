import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { marked } from 'marked';
import './ChatWindow.css';

const ENDPOINT = 'https://n8n.dkuaik.dev/webhook/marketing-playbook-inf';
const SESSION_KEY = 'chatbot_session_id';

function getSessionId() {
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

const WELCOME_MSG = `**¡Bienvenido al Chatbot de Indava!**\n\nConsulta la documentación de Indava en tiempo real gracias a la integración RAG (Retrieval Augmented Generation).\n\n*Escribe tu pregunta sobre procesos, herramientas o cualquier tema de la documentación y obtén respuestas inmediatas sin buscar manualmente.*`;

const ChatWindow = forwardRef((props, ref) => {
  const [messages, setMessages] = useState([
    { role: 'bot', content: WELCOME_MSG },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [isClient, setIsClient] = useState(false);
  const messagesEndRef = useRef(null);
  const chatWindowRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Inicializar sessionId solo en el cliente
  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      setSessionId(getSessionId());
    }
  }, []);

  // Exponer métodos al componente padre a través del ref
  useImperativeHandle(ref, () => ({
    sendPromptFromTools: (promptText, promptElements) => {
      // Convertir elementos del prompt a archivos adjuntos
      const elementsAsFiles = promptElements.map(element => ({
        id: `prompt-element-${element.id}`,
        name: element.content,
        type: element.type,
        content: generateDetailedContentForElement(element)
      }));
      
      // Agregar los elementos como archivos adjuntos
      setAttachedFiles(prev => [...prev, ...elementsAsFiles]);
      
      // Establecer el texto del prompt
      setInput(promptText);
      
      // Opcional: enviar automáticamente si hay contenido
      if (promptText.trim()) {
        // El usuario puede decidir cuándo enviar
      }
    }
  }));

  const generateDetailedContentForElement = (element) => {
    switch (element.type) {
      case 'template':
        return `Template: ${element.data.name}\n\n${element.data.content}`;
      case 'variable':
        return `Variable: ${element.data.name}\nValue: ${element.data.value}`;
      case 'quick_action':
        return `Quick Action: ${element.data.name}\nAction: ${element.data.content}`;
      default:
        return element.content || 'No content available';
    }
  };

  // Función para leer el contenido del archivo
  const readFileContent = async (filePath) => {
    try {
      const response = await fetch(`/${filePath}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const content = await response.text();
      return content;
    } catch (error) {
      console.error('Error reading file:', error);
      return `Error: No se pudo leer el archivo ${filePath}`;
    }
  };

  // Manejar drag & drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Solo cambiar isDragOver si realmente salimos del área
    if (!chatWindowRef.current?.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    try {
      const data = e.dataTransfer.getData('text/plain');
      const dropData = JSON.parse(data);
      
      if (dropData.type === 'file') {
        // Archivo completo (comportamiento existente)
        if (!attachedFiles.find(f => f.id === dropData.id)) {
          const content = await readFileContent(dropData.path);
          const newFile = {
            ...dropData,
            content: content
          };
          setAttachedFiles(prev => [...prev, newFile]);
        }
      } else if (dropData.type === 'parsed_node') {
        // Nodo parseado del preview
        const nodeId = `${dropData.fileName}-${dropData.path.join('-')}-${Date.now()}`;
        const nodeContent = generateNodeContent(dropData.node, dropData.path);
        
        const newFile = {
          id: nodeId,
          name: `${dropData.fileName} - ${dropData.node.type}`,
          type: 'parsed_node',
          content: nodeContent,
          sourceFile: dropData.fileName,
          nodePath: dropData.path
        };
        
        setAttachedFiles(prev => [...prev, newFile]);
      } else if (dropData.type === 'frontmatter_field') {
        // Campo de frontmatter
        const fieldId = `${dropData.fileName}-fm-${dropData.key}-${Date.now()}`;
        const fieldContent = `Frontmatter field from ${dropData.fileName}:\n${dropData.key}: ${JSON.stringify(dropData.value, null, 2)}`;
        
        const newFile = {
          id: fieldId,
          name: `${dropData.fileName} - ${dropData.key}`,
          type: 'frontmatter_field',
          content: fieldContent,
          sourceFile: dropData.fileName,
          field: dropData.key
        };
        
        setAttachedFiles(prev => [...prev, newFile]);
      } else if (dropData.type === 'reference') {
        // Referencia
        const refId = `${dropData.fileName}-ref-${dropData.reference}-${Date.now()}`;
        const refContent = `Reference from ${dropData.fileName}:\n[[${dropData.reference}]]`;
        
        const newFile = {
          id: refId,
          name: `${dropData.fileName} - Ref: ${dropData.reference}`,
          type: 'reference',
          content: refContent,
          sourceFile: dropData.fileName,
          reference: dropData.reference
        };
        
        setAttachedFiles(prev => [...prev, newFile]);
      }
    } catch (error) {
      console.error('Error handling dropped item:', error);
    }
  };

  // Función para generar contenido de un nodo
  const generateNodeContent = (node, path) => {
    let content = `Node from parsed markdown:\n`;
    content += `Type: ${node.type}\n`;
    content += `Level: ${node.level || 'N/A'}\n`;
    content += `Path: ${path.join(' -> ')}\n\n`;
    
    if (node.content) {
      content += `Content:\n${node.content}\n\n`;
    }
    
    if (node.metadata && Object.keys(node.metadata).length > 0) {
      content += `Metadata:\n${JSON.stringify(node.metadata, null, 2)}\n\n`;
    }
    
    if (node.references && node.references.length > 0) {
      content += `References:\n${node.references.map(ref => `- [[${ref}]]`).join('\n')}\n\n`;
    }
    
    if (node.children && node.children.length > 0) {
      content += `Children (${node.children.length}):\n`;
      node.children.forEach((child, index) => {
        content += `${index + 1}. ${child.type}: ${child.content || '(no content)'}\n`;
      });
    }
    
    return content;
  };

  // Remover archivo adjunto
  const removeAttachedFile = (fileId) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (input === '' && attachedFiles.length === 0) return;
    
    // Si no tenemos sessionId aún o no estamos en el cliente, no enviar
    if (!isClient || !sessionId) return;
    
    // Crear mensaje con contexto de archivos si hay archivos adjuntos
    let messageContent = input;
    if (attachedFiles.length > 0) {
      const contextContent = attachedFiles.map(file => 
        `--- Contenido del archivo: ${file.name} ---\n${file.content}\n--- Fin del archivo ---`
      ).join('\n\n');
      
      messageContent = `${contextContent}\n\nPregunta del usuario: ${input}`;
    }
    
    const userMsg = { 
      role: 'user', 
      content: input,
      attachedFiles: attachedFiles.map(f => ({ name: f.name, id: f.id }))
    };
    
    setMessages((msgs) => [...msgs, userMsg]);
    setLoading(true);
    setInput('');
    
    try {
      const payload = [
        {
          sessionId,
          action: 'sendMessage',
          chatInput: messageContent,
        },
      ];
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const output = Array.isArray(data) ? data[0]?.output : data.output;
      setMessages((msgs) => [
        ...msgs,
        { role: 'bot', content: output },
      ]);
      
      // Limpiar archivos adjuntos después de enviar
      setAttachedFiles([]);
    } catch (err) {
      setMessages((msgs) => [
        ...msgs,
        { role: 'bot', content: 'Error al conectar con el servidor.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-indava-container">
      <div className="chatbot-header">
        <img src="/favicon.svg" alt="Indava Logo" className="indava-logo" />
        <div className="indava-title">Marketing playbook Chatbot</div>
        <div className="indava-subtitle">Your goals. Our focus.</div>
      </div>
      <div 
        className={`chat-window ${isDragOver ? 'drag-over' : ''}`}
        ref={chatWindowRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragOver && (
          <div className="drop-zone-overlay">
            <div className="drop-zone-content">
              <div className="drop-icon">📁</div>
              <div className="drop-text">Suelta el archivo aquí para añadir contexto</div>
            </div>
          </div>
        )}
        
        <div className="messages">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role}>
              <div className="message-container">
                <div
                  className="bubble"
                  dangerouslySetInnerHTML={{ __html: marked.parse(msg.content.replace(/\n/g, '  \n')) }}
                />
                {msg.attachedFiles && msg.attachedFiles.length > 0 && (
                  <div className="attached-files-display">
                    <div className="attached-files-header">📎 Contexto utilizado:</div>
                    {msg.attachedFiles.map((file, idx) => (
                      <div key={idx} className="attached-file-item">
                        {file.type === 'parsed_node' && '🔗 '}
                        {file.type === 'frontmatter_field' && '� '}
                        {file.type === 'reference' && '🔖 '}
                        {(!file.type || file.type === 'file') && '�📝 '}
                        {file.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Panel de archivos adjuntos */}
        {attachedFiles.length > 0 && (
          <div className="attached-files-panel">
            <div className="attached-files-header">
              📎 Contexto adjunto ({attachedFiles.length})
            </div>
            <div className="attached-files-list">
              {attachedFiles.map((file) => (
                <div key={file.id} className={`attached-file ${file.type || 'file'}`}>
                  <span className="file-info">
                    {file.name}
                  </span>
                  <button 
                    className="remove-file-btn"
                    onClick={() => removeAttachedFile(file.id)}
                    title="Remover del contexto"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <form className="input-bar" onSubmit={sendMessage}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={attachedFiles.length > 0 ? "Pregunta sobre los archivos adjuntos..." : "Escribe tu mensaje..."}
            disabled={Boolean(loading)}
            autoFocus
          />
          <button 
            type="submit" 
            disabled={loading || !isClient || !sessionId || (input === '' && attachedFiles.length === 0)}
          >
            {loading ? 'Enviando...' : (!isClient ? 'Cargando...' : 'Enviar')}
          </button>
        </form>
      </div>
    </div>
  );
});

export default ChatWindow;