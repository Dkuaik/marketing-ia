import { useState } from 'react';
import { ContentMenu } from './contentMenu/ContentMenu';
import { DocumentPreview } from './documentPreview/DocumentPreview';
import { PromptBuilder } from './promptBuilder/PromptBuilder';

interface ContentItem {
  id: string;
  title: string;
  type: 'prompt' | 'text' | 'instruction';
  content: string;
}

interface SelectedTextItem {
  id: string;
  text: string;
  level: number;
  path: string;
}

interface BulletItem {
  id: string;
  text: string;
  level: number;
  path: string;
  children?: BulletItem[];
}

export default function App() {
  const [selectedContents, setSelectedContents] = useState<ContentItem[]>([]);
  const [selectedTextItems, setSelectedTextItems] = useState<SelectedTextItem[]>([]);

  const handleSelectContent = (content: ContentItem) => {
    setSelectedContents(prev => {
      const isAlreadySelected = prev.some(item => item.id === content.id);
      if (isAlreadySelected) {
        return prev.filter(item => item.id !== content.id);
      } else {
        return [...prev, content];
      }
    });
  };

  const handleRemoveContent = (contentId: string) => {
    setSelectedContents(prev => prev.filter(item => item.id !== contentId));
  };

  // Función para obtener todos los hijos de un elemento recursivamente
  const getAllChildren = (item: BulletItem): SelectedTextItem[] => {
    const children: SelectedTextItem[] = [];
    
    if (item.children) {
      item.children.forEach(child => {
        children.push({
          id: child.id,
          text: child.text,
          level: child.level,
          path: child.path
        });
        
        // Recursivamente obtener los hijos de los hijos
        children.push(...getAllChildren(child));
      });
    }
    
    return children;
  };

  // Función para obtener todos los IDs de hijos recursivamente
  const getAllChildrenIds = (item: BulletItem): string[] => {
    const childrenIds: string[] = [];
    
    if (item.children) {
      item.children.forEach(child => {
        childrenIds.push(child.id);
        // Recursivamente obtener los IDs de los hijos de los hijos
        childrenIds.push(...getAllChildrenIds(child));
      });
    }
    
    return childrenIds;
  };

  const handleTextSelect = (bulletItem: BulletItem, allBulletData: BulletItem[]) => {
    const textItem: SelectedTextItem = {
      id: bulletItem.id,
      text: bulletItem.text,
      level: bulletItem.level,
      path: bulletItem.path
    };

    setSelectedTextItems(prev => {
      const isAlreadySelected = prev.some(item => item.id === textItem.id);
      
      if (isAlreadySelected) {
        // Si ya está seleccionado, deseleccionarlo junto con todos sus hijos
        const allChildrenIds = getAllChildrenIds(bulletItem);
        const idsToRemove = [textItem.id, ...allChildrenIds];
        
        return prev.filter(item => !idsToRemove.includes(item.id));
      } else {
        // Si no está seleccionado, seleccionarlo junto con todos sus hijos
        const allChildren = getAllChildren(bulletItem);
        const newSelections = [textItem, ...allChildren];
        
        // Filtrar los que ya están seleccionados para evitar duplicados
        const currentIds = prev.map(item => item.id);
        const uniqueNewSelections = newSelections.filter(item => !currentIds.includes(item.id));
        
        return [...prev, ...uniqueNewSelections];
      }
    });
  };

  const handleRemoveTextSelection = (textId: string) => {
    setSelectedTextItems(prev => prev.filter(item => item.id !== textId));
  };

  const handleTextUpdate = (updatedData: BulletItem[]) => {
    // Aquí podrías actualizar el estado global o sincronizar con un backend
    console.log('Documento actualizado:', updatedData);
  };

  const selectedContentIds = selectedContents.map(content => content.id);

  return (
    <div className="h-screen flex bg-background">
      {/* Panel izquierdo - Menú de contenidos */}
      <div className="w-80 border-r border-border p-4">
        <ContentMenu 
          onSelectContent={handleSelectContent}
          selectedContentIds={selectedContentIds}
        />
      </div>

      {/* Panel central - Previsualización del documento */}
      <div className="flex-1 border-r border-border p-4">
        <DocumentPreview 
          selectedTextItems={selectedTextItems}
          onTextSelect={handleTextSelect}
          onTextUpdate={handleTextUpdate}
        />
      </div>

      {/* Panel derecho - Armador de prompts y previsualización */}
      <div className="w-96 p-4">
        <PromptBuilder 
          selectedContents={selectedContents}
          selectedTextItems={selectedTextItems}
          onRemoveContent={handleRemoveContent}
          onRemoveTextSelection={handleRemoveTextSelection}
        />
      </div>
    </div>
  );
}
