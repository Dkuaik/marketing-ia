import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Play, X, Wand2, Eye, RefreshCw, List } from "lucide-react";
import { useState, useEffect } from "react";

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

interface PromptBuilderProps {
  selectedContents: ContentItem[];
  selectedTextItems: SelectedTextItem[];
  onRemoveContent: (contentId: string) => void;
  onRemoveTextSelection: (textId: string) => void;
}

export function PromptBuilder({ 
  selectedContents, 
  selectedTextItems, 
  onRemoveContent, 
  onRemoveTextSelection 
}: PromptBuilderProps) {
  const [customPrompt, setCustomPrompt] = useState('');
  const [finalPrompt, setFinalPrompt] = useState('');

  const generateFinalPrompt = () => {
    let prompt = '';
    
    if (selectedContents.length > 0) {
      prompt += 'Contenidos de IA seleccionados:\n\n';
      
      selectedContents.forEach((content, index) => {
        prompt += `${index + 1}. ${content.title} (${content.type}):\n${content.content}\n\n`;
      });
    }
    
    if (selectedTextItems.length > 0) {
      prompt += `Bloques del documento seleccionados:\n\n`;
      
      selectedTextItems.forEach((item, index) => {
        const indent = "  ".repeat(item.level);
        prompt += `${index + 1}. ${indent}${item.text}\n   Contexto: ${item.path}\n\n`;
      });
    }
    
    if (customPrompt) {
      prompt += `Instrucciones adicionales:\n${customPrompt}\n\n`;
    }
    
    prompt += 'Por favor, aplica las modificaciones correspondientes a los bloques de contenido seleccionados del documento.';
    
    return prompt;
  };

  // Actualizar el prompt final cuando cambien las dependencias
  useEffect(() => {
    setFinalPrompt(generateFinalPrompt());
  }, [selectedContents, selectedTextItems, customPrompt]);

  const handleRefreshPrompt = () => {
    setFinalPrompt(generateFinalPrompt());
  };

  const handleApplyPrompt = () => {
    console.log('Prompt aplicado:', finalPrompt);
    // Aquí iría la lógica para enviar el prompt a la IA
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Armador de prompts */}
      <Card className="h-1/2">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            <CardTitle>Armador de Prompts</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 h-[calc(100%-5rem)]">
          <ScrollArea className="h-full">
            <div className="space-y-4 pr-4">
              {/* Contenidos seleccionados */}
              <div>
                <h4 className="mb-3">Contenidos de IA Seleccionados</h4>
                {selectedContents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Selecciona contenidos del panel izquierdo
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedContents.map((content) => (
                      <div key={content.id} className="flex items-start gap-2 p-2 bg-muted/50 rounded">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              {content.type}
                            </Badge>
                            <span className="text-sm font-medium">{content.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {content.content}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onRemoveContent(content.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Bloques de texto seleccionados */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <List className="w-4 h-4" />
                  <h4>Bloques del Documento Seleccionados</h4>
                  {selectedTextItems.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {selectedTextItems.length}
                    </Badge>
                  )}
                </div>
                {selectedTextItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Selecciona bloques del documento para aplicar cambios
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedTextItems.map((item) => (
                      <div key={item.id} className="flex items-start gap-2 p-2 bg-primary/5 rounded border-l-2 border-primary/20">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              Nivel {item.level + 1}
                            </Badge>
                            <span className="text-sm font-medium line-clamp-1">
                              {item.text}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {item.path}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onRemoveTextSelection(item.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Prompt personalizado */}
              <div>
                <h4 className="mb-3">Instrucciones Adicionales</h4>
                <Textarea
                  placeholder="Agrega instrucciones específicas para la IA..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="min-h-20"
                />
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Previsualización editable del prompt */}
      <Card className="h-1/2">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              <CardTitle>Previsualización del Prompt</CardTitle>
            </div>
            <Button size="sm" variant="outline" onClick={handleRefreshPrompt}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="h-[calc(100%-5rem)] flex flex-col">
          <div className="flex-1 mb-4">
            <Textarea
              value={finalPrompt}
              onChange={(e) => setFinalPrompt(e.target.value)}
              placeholder="El prompt generado aparecerá aquí y podrás editarlo..."
              className="h-full resize-none border focus:ring-2 focus:ring-ring focus:ring-offset-2"
            />
          </div>

          {/* Botón de aplicar */}
          <div className="space-y-3">
            <Separator />
            <Button 
              className="w-full" 
              onClick={handleApplyPrompt}
              disabled={!finalPrompt.trim()}
            >
              <Play className="w-4 h-4 mr-2" />
              Aplicar Prompt
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}