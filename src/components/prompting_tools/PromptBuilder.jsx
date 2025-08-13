import React, { useState, useRef } from 'react';
import './PromptBuilder.css';

const PromptBuilder = ({ elements, onRemoveElement, onMoveElement, isDragOver, onSendToChatbot }) => {
  const [promptText, setPromptText] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef(null);

  // Insertar elemento en la posición del cursor
  const insertElementAtCursor = (element) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = 
      promptText.substring(0, start) + 
      element.content + 
      promptText.substring(end);
    
    setPromptText(newText);
    
    // Mantener el foco y posicionar el cursor después del elemento insertado
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + element.content.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  // Generar prompt completo combinando texto y elementos
  const generateFullPrompt = () => {
    let fullPrompt = promptText;
    
    // Reemplazar marcadores de elementos con el contenido completo
    elements.forEach((element) => {
      const detailedContent = generateDetailedContent(element);
      fullPrompt = fullPrompt.replace(element.content, detailedContent);
    });
    
    return fullPrompt;
  };

  const generateDetailedContent = (element) => {
    switch (element.type) {
      case 'file':
        return `\n--- Archivo: ${element.data.name} ---\n${element.data.content || 'Sin contenido'}\n--- Fin del archivo ---\n`;
      
      case 'parsed_node':
        let nodeContent = `\n--- Nodo: ${element.data.node.type} ---\n`;
        nodeContent += `Archivo origen: ${element.data.fileName}\n`;
        nodeContent += `Ruta: ${element.data.path.join(' -> ')}\n\n`;
        
        if (element.data.node.content) {
          nodeContent += `Contenido:\n${element.data.node.content}\n\n`;
        }
        
        if (element.data.node.metadata) {
          nodeContent += `Metadatos:\n${JSON.stringify(element.data.node.metadata, null, 2)}\n\n`;
        }
        
        if (element.data.node.references && element.data.node.references.length > 0) {
          nodeContent += `Referencias:\n${element.data.node.references.map(ref => `- [[${ref}]]`).join('\n')}\n\n`;
        }
        
        nodeContent += `--- Fin del nodo ---\n`;
        return nodeContent;
      
      case 'frontmatter_field':
        return `\n--- Campo Frontmatter ---\nArchivo: ${element.data.fileName}\nCampo: ${element.data.key}\nValor: ${JSON.stringify(element.data.value, null, 2)}\n--- Fin del campo ---\n`;
      
      case 'reference':
        return `\n--- Referencia ---\nArchivo: ${element.data.fileName}\nReferencia: [[${element.data.reference}]]\n--- Fin de la referencia ---\n`;
      
      default:
        return element.content;
    }
  };

  // Copiar prompt al portapapeles
  const copyToClipboard = async () => {
    try {
      const fullPrompt = generateFullPrompt();
      await navigator.clipboard.writeText(fullPrompt);
      // Podrías agregar una notificación aquí
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  // Limpiar todo el prompt
  const clearPrompt = () => {
    setPromptText('');
    elements.forEach(element => onRemoveElement(element.id));
  };

  // Enviar al chatbot (función a implementar)
  const sendToChatbot = () => {
    const fullPrompt = generateFullPrompt();
    if (onSendToChatbot) {
      onSendToChatbot(fullPrompt, elements);
    } else {
      console.log('Enviando al chatbot:', fullPrompt);
    }
  };

  // Manejar drag & drop dentro del textarea
  const handleTextareaDrop = (e) => {
    e.preventDefault();
    
    try {
      const data = e.dataTransfer.getData('text/plain');
      const dropData = JSON.parse(data);
      
      // Crear nuevo elemento
      const newElement = {
        id: Date.now(),
        type: dropData.type,
        data: dropData,
        content: generateElementPlaceholder(dropData)
      };
      
      // Insertar en la posición del cursor
      insertElementAtCursor(newElement);
      
    } catch (error) {
      console.error('Error handling textarea drop:', error);
    }
  };

  const generateElementPlaceholder = (dropData) => {
    switch (dropData.type) {
      case 'file':
        return `[📄 ${dropData.name}]`;
      case 'parsed_node':
        return `[🔗 ${dropData.node.type}: ${dropData.node.content?.substring(0, 30) || 'sin contenido'}...]`;
      case 'frontmatter_field':
        return `[📋 ${dropData.key}: ${dropData.value}]`;
      case 'reference':
        return `[🔖 ${dropData.reference}]`;
      case 'template':
        return `[📋 Template: ${dropData.name}]`;
      case 'variable':
        return `[🔧 ${dropData.name}: ${dropData.value}]`;
      case 'quick_action':
        return `[⚡ ${dropData.name}]`;
      default:
        return `[❓ Elemento desconocido]`;
    }
  };

  return (
    <div className="prompt-builder">
      <div className="builder-header">
        <h3>🎯 Constructor de Prompts</h3>
        <div className="builder-actions">
          <button 
            className="action-btn"
            onClick={copyToClipboard}
            title="Copiar prompt completo"
          >
            📋 Copiar
          </button>
          <button 
            className="action-btn"
            onClick={sendToChatbot}
            title="Enviar al chatbot"
          >
            🚀 Enviar
          </button>
          <button 
            className="action-btn danger"
            onClick={clearPrompt}
            title="Limpiar todo"
          >
            🗑️ Limpiar
          </button>
        </div>
      </div>

      <div className="prompt-workspace">
        <div className="elements-panel">
          <div className="elements-header">
            <span>📦 Elementos ({elements.length})</span>
          </div>
          <div className="elements-list">
            {elements.length === 0 && (
              <div className="empty-elements">
                <div className="empty-icon">📂</div>
                <div className="empty-text">
                  Arrastra elementos aquí o desde el preview
                </div>
              </div>
            )}
            
            {elements.map((element, index) => (
              <div 
                key={element.id} 
                className={`element-item ${element.type}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', JSON.stringify({
                    ...element.data,
                    fromBuilder: true,
                    elementId: element.id
                  }));
                }}
              >
                <div className="element-content">
                  <span className="element-type">
                    {element.type === 'file' && '📄'}
                    {element.type === 'parsed_node' && '🔗'}
                    {element.type === 'frontmatter_field' && '📋'}
                    {element.type === 'reference' && '🔖'}
                  </span>
                  <span className="element-text">{element.content}</span>
                </div>
                <div className="element-actions">
                  <button
                    className="element-action"
                    onClick={() => insertElementAtCursor(element)}
                    title="Insertar en el prompt"
                  >
                    ➕
                  </button>
                  <button
                    className="element-action danger"
                    onClick={() => onRemoveElement(element.id)}
                    title="Eliminar elemento"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="prompt-editor">
          <div className="editor-header">
            <span>✍️ Editor de Prompt</span>
            <span className="char-count">{promptText.length} caracteres</span>
          </div>
          <textarea
            ref={textareaRef}
            className="prompt-textarea"
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            onDrop={handleTextareaDrop}
            onDragOver={(e) => e.preventDefault()}
            placeholder="Escribe tu prompt aquí... También puedes arrastrar elementos desde el panel de elementos o el preview de archivos."
            rows={12}
          />
          
          <div className="editor-footer">
            <div className="template-suggestions">
              <span>💡 Plantillas rápidas:</span>
              <button 
                className="template-btn"
                onClick={() => setPromptText(prev => prev + "Analiza el siguiente contenido: ")}
              >
                Analizar
              </button>
              <button 
                className="template-btn"
                onClick={() => setPromptText(prev => prev + "Resume este contenido en puntos clave: ")}
              >
                Resumir
              </button>
              <button 
                className="template-btn"
                onClick={() => setPromptText(prev => prev + "Extrae insights importantes de: ")}
              >
                Extraer insights
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="preview-section">
        <div className="preview-header">
          <span>👀 Vista previa del prompt final</span>
          <span className="preview-size">
            {generateFullPrompt().length} caracteres
          </span>
        </div>
        <div className="prompt-preview">
          {generateFullPrompt() || "Tu prompt aparecerá aquí..."}
        </div>
      </div>
    </div>
  );
};

export default PromptBuilder;
