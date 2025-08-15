import { useState } from 'react';
import { Textarea } from '../ui/textarea';

interface BulletItem {
  id: string;
  text: string;
  level: number;
  path: string;
  children?: BulletItem[];
}

interface MarkdownRendererProps {
  content: BulletItem[];
  selectedIds: string[];
  onBulletSelect: (item: BulletItem) => void;
  editingId?: string | null;
  editingText?: string;
  onEditingTextChange?: (text: string) => void;
  isEditMode?: boolean;
}

export function MarkdownRenderer({ content, selectedIds, onBulletSelect, editingId, editingText, onEditingTextChange, isEditMode }: MarkdownRendererProps) {
  // Función para verificar si todos los hijos están seleccionados
  const areAllChildrenSelected = (item: BulletItem): boolean => {
    if (!item.children || item.children.length === 0) {
      return true;
    }
    
    return item.children.every(child => {
      const isChildSelected = selectedIds.includes(child.id);
      const areChildsChildrenSelected = areAllChildrenSelected(child);
      return isChildSelected && areChildsChildrenSelected;
    });
  };

  // Función para verificar si algunos hijos están seleccionados (estado parcial)
  const areSomeChildrenSelected = (item: BulletItem): boolean => {
    if (!item.children || item.children.length === 0) {
      return false;
    }
    
    return item.children.some(child => {
      const isChildSelected = selectedIds.includes(child.id);
      const areSomeChildsChildrenSelected = areSomeChildrenSelected(child);
      return isChildSelected || areSomeChildsChildrenSelected;
    });
  };

  const renderBulletItem = (item: BulletItem, index: number) => {
    const isSelected = selectedIds.includes(item.id);
    const hasChildren = item.children && item.children.length > 0;
    const allChildrenSelected = hasChildren ? areAllChildrenSelected(item) : false;
    const someChildrenSelected = hasChildren ? areSomeChildrenSelected(item) : false;
    const marginLeft = item.level * 24; // 24px por nivel de indentación
    
    // Determinar el estado visual
    let selectionState = 'none';
    if (isSelected && (!hasChildren || allChildrenSelected)) {
      selectionState = 'full';
    } else if (isSelected || someChildrenSelected) {
      selectionState = 'partial';
    }
    
    const getSelectionClasses = () => {
      switch (selectionState) {
        case 'full':
          return 'bg-primary/10 border-l-2 border-primary';
        case 'partial':
          return 'bg-primary/5 border-l-2 border-primary/50';
        default:
          return '';
      }
    };

    const getBulletStyle = () => {
      switch (selectionState) {
        case 'full':
          return 'bg-primary';
        case 'partial':
          return 'bg-primary/50';
        default:
          return 'bg-foreground/60';
      }
    };

    const getEditModeClasses = () => {
      if (isEditMode) {
        return 'hover:bg-blue-50 hover:border-blue-200 border border-transparent rounded';
      }
      return '';
    };
    
    return (
      <div key={item.id} className="group">
        <div
          className={`flex items-start gap-2 py-1 px-2 rounded cursor-pointer transition-all duration-200 hover:bg-muted/50 ${getSelectionClasses()} ${getEditModeClasses()}`}
          style={{ marginLeft }}
          onClick={() => onBulletSelect(item)}
        >
          <div className="flex-shrink-0 mt-2">
            <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${getBulletStyle()}`}>
            </div>
          </div>
          
          {editingId === item.id ? (
            <div className="flex-1">
              <Textarea
                value={editingText || ''}
                onChange={(e) => onEditingTextChange?.(e.target.value)}
                className="min-h-[2rem] text-sm resize-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    // El guardado se maneja desde el componente padre
                  }
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    // El cancelar se maneja desde el componente padre
                  }
                }}
              />
            </div>
          ) : (
            <span className={`flex-1 leading-relaxed select-none transition-colors duration-200 ${
              selectionState === 'full' ? 'text-primary' : 
              selectionState === 'partial' ? 'text-primary/70' : ''
            } ${isEditMode ? 'hover:text-blue-600' : ''}`}>
              {item.text}
              {hasChildren && selectionState === 'partial' && (
                <span className="ml-2 text-xs text-primary/60">
                  (parcialmente seleccionado)
                </span>
              )}
              {isEditMode && (
                <span className="ml-2 text-xs text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  Click para editar
                </span>
              )}
            </span>
          )}
        </div>
        
        {item.children && item.children.length > 0 && (
          <div className="mt-1">
            {item.children.map((child, childIndex) => renderBulletItem(child, childIndex))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-1">
      {content.map((item, index) => renderBulletItem(item, index))}
    </div>
  );
}