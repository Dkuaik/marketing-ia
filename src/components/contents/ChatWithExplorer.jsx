import React, { useState, useEffect } from 'react';
import ChatWindow from '../chatbot/ChatWindow.jsx';
import FileExplorer from './FileExplorer.jsx';
import PromptingToolsPanel from '../prompting_tools/PromptingToolsPanelSimple.jsx';
import './ChatWithExplorer.css';

const ChatWithExplorer = () => {
  const [isExplorerCollapsed, setIsExplorerCollapsed] = useState(false);
  const [isPromptingToolsVisible, setIsPromptingToolsVisible] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [files, setFiles] = useState([]);

  const toggleExplorer = () => {
    setIsExplorerCollapsed(!isExplorerCollapsed);
  };

  const togglePromptingTools = () => {
    setIsPromptingToolsVisible(!isPromptingToolsVisible);
  };

  // Manejar cuando se hace click en un archivo del FileExplorer
  const handleFileClickFromExplorer = (fileName) => {
    // Crear objeto de archivo compatible con PromptingToolsPanel
    const fileData = {
      filePath: fileName,
      frontmatter: {} // Se puede expandir en el futuro
    };
    
    setSelectedFile(fileName);
    
    // Si el panel de prompting tools no está visible, abrirlo automáticamente
    if (!isPromptingToolsVisible) {
      setIsPromptingToolsVisible(true);
    }
    
    // Actualizar la lista de archivos si no está ya incluido
    setFiles(prevFiles => {
      const exists = prevFiles.some(file => file.filePath === fileName);
      if (!exists) {
        return [...prevFiles, fileData];
      }
      return prevFiles;
    });
  };

  const handleSendToChatbot = (promptText, promptElements) => {
    // Por ahora solo log, implementaremos la funcionalidad completa después
    console.log('Sending to chatbot:', { promptText, promptElements });
    alert(`Prompt enviado al chatbot!\n\nTexto: ${promptText}\nElementos: ${promptElements.length}`);
  };

  return (
    <div className="chat-with-explorer">
      <FileExplorer 
        isCollapsed={isExplorerCollapsed} 
        onToggle={toggleExplorer}
        onFileClick={handleFileClickFromExplorer}
      />
      
      {isPromptingToolsVisible && (
        <PromptingToolsPanel
          isVisible={isPromptingToolsVisible}
          onToggle={togglePromptingTools}
          onSendToChatbot={handleSendToChatbot}
          files={files}
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
        />
      )}
      
      <div className="chat-section">
        <div className="chat-controls">
          <button 
            className={`prompting-tools-toggle ${isPromptingToolsVisible ? 'active' : ''}`}
            onClick={togglePromptingTools}
            title="Herramientas de Prompting"
          >
            🛠️ Prompting Tools
          </button>
        </div>
        <ChatWindow />
      </div>
    </div>
  );
};

export default ChatWithExplorer;
