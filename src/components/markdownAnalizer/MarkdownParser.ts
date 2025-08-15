export interface ParsedNode {
  type: 'header' | 'list_item' | 'text' | 'image' | 'link' | 'reference';
  level: number;
  content: string;
  children: ParsedNode[];
  metadata?: Record<string, any>;
  references?: string[];
}

export interface ParsedMarkdown {
  frontmatter: Record<string, any>;
  content: ParsedNode[];
  references: string[];
}

export class MarkdownParser {
  private lines: string[];
  private currentIndex: number;

  constructor(markdown: string) {
    this.lines = markdown.split('\n');
    this.currentIndex = 0;
  }

  parse(): ParsedMarkdown {
    const frontmatter = this.parseFrontmatter();
    const content = this.parseContent();
    const references = this.extractAllReferences(content);

    return {
      frontmatter,
      content,
      references
    };
  }

  private parseFrontmatter(): Record<string, any> {
    const frontmatter: Record<string, any> = {};
    
    // Parsear las líneas de clave-valor al inicio del archivo
    while (this.currentIndex < this.lines.length) {
      const line = this.lines[this.currentIndex].trim();
      
      // Si encontramos una línea vacía, terminamos el frontmatter
      if (line === '') {
        this.currentIndex++;
        break;
      }
      
      // Si la línea contiene ::, es una clave-valor
      if (line.includes('::')) {
        const [key, value] = line.split('::').map(s => s.trim());
        
        // Procesar el valor
        let processedValue: any = value;
        
        // Si el valor contiene referencias [[]]
        if (value.includes('[[') && value.includes(']]')) {
          const references = this.extractReferences(value);
          if (references.length === 1 && value.trim() === `[[${references[0]}]]`) {
            // Es solo una referencia
            processedValue = {
              type: 'reference',
              value: references[0]
            };
          } else {
            // Es texto con referencias
            processedValue = {
              type: 'text_with_references',
              value: value,
              references: references
            };
          }
        } else if (value === 'true' || value === 'false') {
          processedValue = value === 'true';
        } else if (!isNaN(Number(value))) {
          processedValue = Number(value);
        }
        
        frontmatter[key] = processedValue;
        this.currentIndex++;
      } else {
        // Si no es clave-valor, terminamos el frontmatter
        break;
      }
    }
    
    return frontmatter;
  }

  private parseContent(): ParsedNode[] {
    const nodes: ParsedNode[] = [];
    
    while (this.currentIndex < this.lines.length) {
      const node = this.parseNode();
      if (node) {
        nodes.push(node);
      }
    }
    
    return nodes;
  }

  private parseNode(): ParsedNode | null {
    if (this.currentIndex >= this.lines.length) {
      return null;
    }

    const line = this.lines[this.currentIndex];
    const level = this.getIndentationLevel(line);
    const trimmedLine = line.trim();

    // Línea vacía
    if (trimmedLine === '') {
      this.currentIndex++;
      return this.parseNode();
    }

    // Header
    if (trimmedLine.startsWith('#')) {
      return this.parseHeader(line, level);
    }

    // Lista
    if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
      return this.parseListItem(line, level);
    }

    // Texto normal
    return this.parseText(line, level);
  }

  private parseHeader(line: string, level: number): ParsedNode {
    this.currentIndex++;
    const trimmedLine = line.trim();
    const headerLevel = trimmedLine.match(/^#+/)?.[0].length || 1;
    const content = trimmedLine.replace(/^#+\s*/, '');
    
    const node: ParsedNode = {
      type: 'header',
      level: headerLevel,
      content: content,
      children: [],
      references: this.extractReferences(content)
    };

    // Parsear hijos con mayor indentación
    node.children = this.parseChildren(level);
    
    return node;
  }

  private parseListItem(line: string, level: number): ParsedNode {
    this.currentIndex++;
    const trimmedLine = line.trim();
    let content = trimmedLine.replace(/^[-*]\s*/, '');
    
    // Manejar metadatos especiales como logseq.order-list-type:: number
    const metadata: Record<string, any> = {};
    if (content.includes('::')) {
      const parts = content.split('::');
      if (parts.length === 2) {
        const [key, value] = parts.map(s => s.trim());
        if (key.includes('.')) {
          metadata[key] = value;
          content = ''; // El contenido es solo metadata
        }
      }
    }

    const node: ParsedNode = {
      type: 'list_item',
      level: level,
      content: content,
      children: [],
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      references: this.extractReferences(content)
    };

    // Parsear hijos con mayor indentación
    node.children = this.parseChildren(level);
    
    return node;
  }

  private parseText(line: string, level: number): ParsedNode {
    this.currentIndex++;
    const content = line.trim();
    
    // Detectar imágenes
    if (content.includes('![') && content.includes('](')) {
      return {
        type: 'image',
        level: level,
        content: content,
        children: [],
        references: this.extractReferences(content)
      };
    }

    // Detectar enlaces
    if (content.includes('[') && content.includes('](')) {
      return {
        type: 'link',
        level: level,
        content: content,
        children: [],
        references: this.extractReferences(content)
      };
    }

    const node: ParsedNode = {
      type: 'text',
      level: level,
      content: content,
      children: [],
      references: this.extractReferences(content)
    };

    // Parsear hijos con mayor indentación
    node.children = this.parseChildren(level);
    
    return node;
  }

  private parseChildren(parentLevel: number): ParsedNode[] {
    const children: ParsedNode[] = [];
    
    while (this.currentIndex < this.lines.length) {
      if (this.currentIndex >= this.lines.length) break;
      
      const line = this.lines[this.currentIndex];
      const currentLevel = this.getIndentationLevel(line);
      const trimmedLine = line.trim();
      
      // Si es una línea vacía, la saltamos
      if (trimmedLine === '') {
        this.currentIndex++;
        continue;
      }
      
      // Si el nivel de indentación es menor o igual al padre, terminamos
      if (currentLevel <= parentLevel) {
        break;
      }
      
      const child = this.parseNode();
      if (child) {
        children.push(child);
      }
    }
    
    return children;
  }

  private getIndentationLevel(line: string): number {
    const match = line.match(/^(\s*)/);
    return match ? match[1].length : 0;
  }

  private extractReferences(text: string): string[] {
    const regex = /\[\[([^\]]+)\]\]/g;
    const references: string[] = [];
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      references.push(match[1]);
    }
    
    return references;
  }

  private extractAllReferences(nodes: ParsedNode[]): string[] {
    const allReferences: Set<string> = new Set();
    
    const extractFromNode = (node: ParsedNode) => {
      if (node.references) {
        node.references.forEach(ref => allReferences.add(ref));
      }
      node.children.forEach(extractFromNode);
    };
    
    nodes.forEach(extractFromNode);
    
    return Array.from(allReferences);
  }
}
