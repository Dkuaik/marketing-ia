import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { Textarea } from "../ui/textarea";
import { FileText, Download, Share, Eye, Code, Edit, Save, X } from "lucide-react";
import { useState } from "react";
import { MarkdownRenderer } from "../markdownRender/MarkdownRenderer";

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


const mockBulletData: BulletItem[] = [
  {
    id: "1",
    text: "Estrategia de Marketing Digital",
    level: 0,
    path: "Estrategia de Marketing Digital",
    children: [
      {
        id: "1.1",
        text: "Análisis de mercado y competencia",
        level: 1,
        path: "Estrategia de Marketing Digital > Análisis de mercado y competencia",
        children: [
          {
            id: "1.1.1",
            text: "Investigación de palabras clave principales",
            level: 2,
            path: "Estrategia de Marketing Digital > Análisis de mercado y competencia > Investigación de palabras clave principales"
          },
          {
            id: "1.1.2",
            text: "Análisis de fortalezas y debilidades de competidores",
            level: 2,
            path: "Estrategia de Marketing Digital > Análisis de mercado y competencia > Análisis de fortalezas y debilidades de competidores"
          },
          {
            id: "1.1.3",
            text: "Identificación de oportunidades de mercado",
            level: 2,
            path: "Estrategia de Marketing Digital > Análisis de mercado y competencia > Identificación de oportunidades de mercado"
          }
        ]
      },
      {
        id: "1.2",
        text: "Definición de audiencia objetivo",
        level: 1,
        path: "Estrategia de Marketing Digital > Definición de audiencia objetivo",
        children: [
          {
            id: "1.2.1",
            text: "Creación de buyer personas detalladas",
            level: 2,
            path: "Estrategia de Marketing Digital > Definición de audiencia objetivo > Creación de buyer personas detalladas"
          },
          {
            id: "1.2.2",
            text: "Segmentación demográfica y psicográfica",
            level: 2,
            path: "Estrategia de Marketing Digital > Definición de audiencia objetivo > Segmentación demográfica y psicográfica"
          },
          {
            id: "1.2.3",
            text: "Mapeo del customer journey",
            level: 2,
            path: "Estrategia de Marketing Digital > Definición de audiencia objetivo > Mapeo del customer journey"
          }
        ]
      },
      {
        id: "1.3",
        text: "Canales de distribución y promoción",
        level: 1,
        path: "Estrategia de Marketing Digital > Canales de distribución y promoción",
        children: [
          {
            id: "1.3.1",
            text: "Estrategia de redes sociales (Instagram, LinkedIn, TikTok)",
            level: 2,
            path: "Estrategia de Marketing Digital > Canales de distribución y promoción > Estrategia de redes sociales"
          },
          {
            id: "1.3.2",
            text: "Marketing de contenidos y blog corporativo",
            level: 2,
            path: "Estrategia de Marketing Digital > Canales de distribución y promoción > Marketing de contenidos y blog corporativo"
          },
          {
            id: "1.3.3",
            text: "Email marketing y automatización",
            level: 2,
            path: "Estrategia de Marketing Digital > Canales de distribución y promoción > Email marketing y automatización"
          }
        ]
      }
    ]
  },
  {
    id: "2",
    text: "Implementación Técnica",
    level: 0,
    path: "Implementación Técnica",
    children: [
      {
        id: "2.1",
        text: "Configuración de herramientas de análisis",
        level: 1,
        path: "Implementación Técnica > Configuración de herramientas de análisis",
        children: [
          {
            id: "2.1.1",
            text: "Google Analytics 4 y Google Tag Manager",
            level: 2,
            path: "Implementación Técnica > Configuración de herramientas de análisis > Google Analytics 4 y Google Tag Manager"
          },
          {
            id: "2.1.2",
            text: "Configuración de píxeles de conversión",
            level: 2,
            path: "Implementación Técnica > Configuración de herramientas de análisis > Configuración de píxeles de conversión"
          },
          {
            id: "2.1.3",
            text: "Dashboards de métricas en tiempo real",
            level: 2,
            path: "Implementación Técnica > Configuración de herramientas de análisis > Dashboards de métricas en tiempo real"
          }
        ]
      },
      {
        id: "2.2",
        text: "Optimización del sitio web",
        level: 1,
        path: "Implementación Técnica > Optimización del sitio web",
        children: [
          {
            id: "2.2.1",
            text: "Mejora de velocidad de carga y Core Web Vitals",
            level: 2,
            path: "Implementación Técnica > Optimización del sitio web > Mejora de velocidad de carga y Core Web Vitals"
          },
          {
            id: "2.2.2",
            text: "Optimización para dispositivos móviles",
            level: 2,
            path: "Implementación Técnica > Optimización del sitio web > Optimización para dispositivos móviles"
          }
        ]
      }
    ]
  },
  {
    id: "3",
    text: "Métricas y KPIs",
    level: 0,
    path: "Métricas y KPIs",
    children: [
      {
        id: "3.1",
        text: "Indicadores de rendimiento principal",
        level: 1,
        path: "Métricas y KPIs > Indicadores de rendimiento principal",
        children: [
          {
            id: "3.1.1",
            text: "Tasa de conversión y ROI por canal",
            level: 2,
            path: "Métricas y KPIs > Indicadores de rendimiento principal > Tasa de conversión y ROI por canal"
          },
          {
            id: "3.1.2",
            text: "Costo de adquisición de clientes (CAC)",
            level: 2,
            path: "Métricas y KPIs > Indicadores de rendimiento principal > Costo de adquisición de clientes"
          },
          {
            id: "3.1.3",
            text: "Lifetime Value (LTV) del cliente",
            level: 2,
            path: "Métricas y KPIs > Indicadores de rendimiento principal > Lifetime Value del cliente"
          }
        ]
      }
    ]
  }
];
const mockTitle: string = "# Plan de Marketing Digital\n\n";
const generateMarkdownString = (items: BulletItem[]): string => {
  let markdown = mockTitle;
  
  const processItems = (items: BulletItem[], level: number = 0): string => {
    return items.map(item => {
      const indent = "  ".repeat(level); // 2 espacios por nivel
      let result = `${indent}- ${item.text}\n`;
      
      if (item.children && item.children.length > 0) {
        result += processItems(item.children, level + 1);
      }
      
      return result;
    }).join("");
  };
  
  return markdown + processItems(items);
};

interface DocumentPreviewProps {
  selectedTextItems: SelectedTextItem[];
  onTextSelect: (bulletItem: BulletItem, allBulletData: BulletItem[]) => void;
  onTextUpdate?: (updatedData: BulletItem[]) => void;
}

export function DocumentPreview({ selectedTextItems, onTextSelect, onTextUpdate }: DocumentPreviewProps) {
  const [viewMode, setViewMode] = useState<'rendered' | 'markdown' | 'edit'>('rendered');
  const [bulletData, setBulletData] = useState<BulletItem[]>(mockBulletData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [markdownText, setMarkdownText] = useState<string>(generateMarkdownString(mockBulletData));
  const [parseError, setParseError] = useState<string | null>(null);
  const selectedIds = selectedTextItems.map(item => item.id);

  // Funciones de edición
  const updateBulletItem = (items: BulletItem[], id: string, newText: string): BulletItem[] => {
    return items.map(item => {
      if (item.id === id) {
        return { ...item, text: newText };
      }
      if (item.children) {
        return { ...item, children: updateBulletItem(item.children, id, newText) };
      }
      return item;
    });
  };

  const handleStartEdit = (item: BulletItem) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const handleSaveEdit = () => {
    if (editingId && editingText.trim()) {
      const updatedData = updateBulletItem(bulletData, editingId, editingText.trim());
      setBulletData(updatedData);
      setMarkdownText(generateMarkdownString(updatedData));
      onTextUpdate?.(updatedData);
    }
    setEditingId(null);
    setEditingText('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const handleMarkdownSave = () => {
    try {
      setParseError(null);
      const parsedData = parseMarkdownToBulletItems(markdownText);
      
      // Validar que la estructura no esté vacía
      if (parsedData.length === 0) {
        throw new Error('El documento no puede estar vacío');
      }
      
      setBulletData(parsedData);
      onTextUpdate?.(parsedData);
      console.log('Markdown guardado y estructura actualizada:', parsedData);
      
      // Opcional: cambiar automáticamente a vista renderizada
      setViewMode('rendered');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido al parsear el markdown';
      setParseError(errorMessage);
      console.error('Error al parsear el markdown:', error);
    }
  };

  // Función para validar el formato markdown
  const validateMarkdownFormat = (markdown: string): { isValid: boolean, errors: string[] } => {
    const errors: string[] = [];
    const lines = markdown.split('\n').filter(line => line.trim() !== '');
    
    // Verificar que hay contenido
    if (lines.length === 0) {
      errors.push('El documento está vacío');
      return { isValid: false, errors };
    }
    
    // Verificar formato de bullets
    const contentLines = lines.filter(line => !line.match(/^#+\s/));
    for (let i = 0; i < contentLines.length; i++) {
      const line = contentLines[i];
      if (!line.match(/^\s*-\s+/)) {
        errors.push(`Línea ${i + 1}: Formato incorrecto. Use "- " para bullets`);
      }
    }
    
    return { isValid: errors.length === 0, errors };
  };

  // Función para parsear markdown a estructura BulletItem[]
  const parseMarkdownToBulletItems = (markdown: string): BulletItem[] => {
    const lines = markdown.split('\n').filter(line => line.trim() !== '');
    const result: BulletItem[] = [];
    
    // Remover el título principal si existe
    const contentLines = lines.filter(line => !line.match(/^#+\s/));
    
    const generateHierarchicalId = (parentId: string = '', index: number): string => {
      return parentId ? `${parentId}.${index + 1}` : `${index + 1}`;
    };
    
    const generatePath = (text: string, parentPath?: string): string => {
      return parentPath ? `${parentPath} > ${text}` : text;
    };
    
    const parseLevel = (line: string): number => {
      const match = line.match(/^(\s*)-/);
      if (!match) return 0;
      return Math.floor(match[1].length / 2); // Cada 2 espacios = 1 nivel
    };
    
    const parseText = (line: string): string => {
      return line.replace(/^\s*-\s*/, '').trim();
    };
    
    const buildHierarchy = (
      lines: string[], 
      startIndex: number = 0, 
      parentLevel: number = -1, 
      parentPath: string = '',
      parentId: string = ''
    ): { items: BulletItem[], nextIndex: number } => {
      const items: BulletItem[] = [];
      let i = startIndex;
      let siblingIndex = 0;
      
      while (i < lines.length) {
        const line = lines[i];
        const level = parseLevel(line);
        const text = parseText(line);
        
        if (level <= parentLevel) {
          // Este elemento pertenece a un nivel superior, retornamos
          break;
        }
        
        if (level === parentLevel + 1) {
          // Este elemento pertenece a este nivel
          const id = generateHierarchicalId(parentId, siblingIndex);
          const path = generatePath(text, parentPath);
          const item: BulletItem = {
            id,
            text,
            level,
            path,
            children: []
          };
          
          // Buscar hijos
          const childResult = buildHierarchy(lines, i + 1, level, path, id);
          if (childResult.items.length > 0) {
            item.children = childResult.items;
          }
          
          items.push(item);
          i = childResult.nextIndex;
          siblingIndex++;
        } else {
          // Nivel inesperado, continuar
          i++;
        }
      }
      
      return { items, nextIndex: i };
    };
    
    const { items } = buildHierarchy(contentLines);
    return items;
  };

  const handleBulletSelect = (item: BulletItem) => {
    if (viewMode === 'edit') {
      handleStartEdit(item);
    } else {
      onTextSelect(item, bulletData);
    }
  };

  const flattenBulletItems = (items: BulletItem[]): BulletItem[] => {
    const result: BulletItem[] = [];
    
    const processItem = (item: BulletItem) => {
      result.push(item);
      if (item.children) {
        item.children.forEach(child => processItem(child));
      }
    };
    
    items.forEach(item => processItem(item));
    return result;
  };

  const allItems = flattenBulletItems(mockBulletData);

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            <CardTitle>{mockTitle.replace(/^#\s*/, '').replace(/\n+$/, '')}</CardTitle>
          </div>
          <div className="flex gap-2">
            <div className="flex border rounded-md">
              <Button 
                size="sm" 
                variant={viewMode === 'rendered' ? 'default' : 'ghost'}
                onClick={() => setViewMode('rendered')}
                className="rounded-r-none border-r"
              >
                <Eye className="w-4 h-4 mr-2" />
                Vista
              </Button>
              <Button 
                size="sm" 
                variant={viewMode === 'edit' ? 'default' : 'ghost'}
                onClick={() => setViewMode('edit')}
                className="rounded-none border-r"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
              <Button 
                size="sm" 
                variant={viewMode === 'markdown' ? 'default' : 'ghost'}
                onClick={() => setViewMode('markdown')}
                className="rounded-l-none"
              >
                <Code className="w-4 h-4 mr-2" />
                Markdown
              </Button>
            </div>
            {viewMode === 'markdown' && (
              <>
                <Button size="sm" variant="outline" onClick={handleMarkdownSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => {
                    const validation = validateMarkdownFormat(markdownText);
                    if (validation.isValid) {
                      setParseError(null);
                      console.log('Formato válido');
                    } else {
                      setParseError(validation.errors.join(', '));
                    }
                  }}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Validar
                </Button>
              </>
            )}
            <Button size="sm" variant="outline">
              <Share className="w-4 h-4 mr-2" />
              Compartir
            </Button>
            <Button size="sm" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Descargar
            </Button>
          </div>
        </div>
        
        {selectedTextItems.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2">
              <span>Bloques seleccionados:</span>
              <Badge variant="secondary">{selectedTextItems.length}</Badge>
            </div>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
              {selectedTextItems.map((item) => (
                <Badge key={item.id} variant="outline" className="text-xs">
                  {item.text.substring(0, 30)}{item.text.length > 30 ? '...' : ''}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-16rem)]">
          <div className="p-4">
            {viewMode === 'rendered' || viewMode === 'edit' ? (
              <>
                {viewMode === 'edit' && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 mb-2">
                      <Edit className="w-4 h-4 inline mr-1" />
                      Modo de edición activo - Haz clic en cualquier elemento para editarlo
                    </p>
                    {editingId && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveEdit}>
                          <Save className="w-4 h-4 mr-1" />
                          Guardar
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                          <X className="w-4 h-4 mr-1" />
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                )}
                <MarkdownRenderer 
                  content={bulletData}
                  selectedIds={selectedIds}
                  onBulletSelect={handleBulletSelect}
                  editingId={editingId}
                  editingText={editingText}
                  onEditingTextChange={setEditingText}
                  isEditMode={viewMode === 'edit'}
                />
              </>
            ) : (
              <div className="prose max-w-none">
                {parseError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">
                      <X className="w-4 h-4 inline mr-1" />
                      Error: {parseError}
                    </p>
                  </div>
                )}
                <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <p className="text-sm text-gray-700 mb-2">
                    <Code className="w-4 h-4 inline mr-1" />
                    Formato esperado:
                  </p>
                  <pre className="text-xs text-gray-600 bg-white p-2 rounded border">
{`# Título del Documento

- Elemento principal
  - Subelemento (2 espacios)
    - Sub-subelemento (4 espacios)
- Otro elemento principal`}
                  </pre>
                </div>
                <Textarea
                  value={markdownText}
                  onChange={(e) => {
                    setMarkdownText(e.target.value);
                    setParseError(null); // Limpiar error al escribir
                  }}
                  className="min-h-[400px] font-mono text-sm"
                  placeholder="Edita el markdown aquí..."
                />
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}