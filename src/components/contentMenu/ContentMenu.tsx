import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { ScrollArea } from "../ui/scroll-area";
import { FileText, MessageSquare, Settings, Plus } from "lucide-react";
import playbookData from '../../data/playbook-data.json';

interface ContentItem {
  id: string;
  title: string;
  type: 'prompt' | 'text' | 'instruction';
  content: string;
}

// Transformar los datos del playbook al formato esperado
const transformPlaybookData = (): ContentItem[] => {
  return playbookData.map((item: any) => ({
    id: item.id,
    title: item.title,
    type: item.type.includes('prompt') ? 'prompt' as const : 
          item.type === 'framework' || item.type === 'template' ? 'instruction' as const : 
          'text' as const,
    content: item.content || item.shortDescription || 'Sin contenido disponible'
  }));
};

const transformedContent = transformPlaybookData();

const getTypeIcon = (type: ContentItem['type']) => {
  switch (type) {
    case 'prompt':
      return <MessageSquare className="w-4 h-4" />;
    case 'text':
      return <FileText className="w-4 h-4" />;
    case 'instruction':
      return <Settings className="w-4 h-4" />;
  }
};

const getTypeBadgeVariant = (type: ContentItem['type']) => {
  switch (type) {
    case 'prompt':
      return 'default';
    case 'text':
      return 'secondary';
    case 'instruction':
      return 'outline';
  }
};

interface ContentMenuProps {
  onSelectContent: (content: ContentItem) => void;
  selectedContentIds: string[];
}

export function ContentMenu({ onSelectContent, selectedContentIds }: ContentMenuProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle>Contenidos de IA</CardTitle>
          <Button size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Agregar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-12rem)]">
          <div className="p-4 space-y-3">
            {transformedContent.map((item: ContentItem) => (
              <div
                key={item.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50 ${
                  selectedContentIds.includes(item.id) ? 'bg-muted border-primary' : ''
                }`}
                onClick={() => onSelectContent(item)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(item.type)}
                    <h4 className="text-sm font-medium">{item.title}</h4>
                  </div>
                  <Badge variant={getTypeBadgeVariant(item.type)} className="text-xs">
                    {item.type}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}