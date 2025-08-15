import * as fs from 'fs';
import * as path from 'path';
import { MarkdownParser } from '../components/markdownAnalizer/MarkdownParser';
import type { ParsedMarkdown } from '../components/markdownAnalizer/MarkdownParser';

export interface PlaybookItem {
  id: string;
  title: string;
  type: string;
  content: string;
  filename: string;
  metadata?: Record<string, any>;
  references?: string[];
  shortDescription?: string;
  author?: string;
  complexity?: string;
  useCase?: string;
  productStage?: string;
  contentType?: string;
}

export interface PlaybookAnalyzerResult {
  totalFiles: number;
  processedFiles: number;
  items: PlaybookItem[];
  errors: string[];
}

export class PlaybookAnalyzer {
  private folderPath: string;

  constructor(folderPath: string) {
    this.folderPath = folderPath;
  }

  public analyze(): PlaybookAnalyzerResult {
    const result: PlaybookAnalyzerResult = {
      totalFiles: 0,
      processedFiles: 0,
      items: [],
      errors: []
    };

    try {
      const files = fs.readdirSync(this.folderPath);
      const markdownFiles = files.filter(file => 
        file.endsWith('.md') && !file.startsWith('📁')
      );

      result.totalFiles = markdownFiles.length;

      markdownFiles.forEach((filename, index) => {
        try {
          const filePath = path.join(this.folderPath, filename);
          const content = fs.readFileSync(filePath, 'utf8');
          
          if (content.trim()) {
            const item = this.processMarkdownFile(filename, content, index + 1);
            result.items.push(item);
            result.processedFiles++;
          }
        } catch (error) {
          const errorMsg = `Error processing ${filename}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          result.errors.push(errorMsg);
          console.error(errorMsg);
        }
      });

    } catch (error) {
      const errorMsg = `Error reading folder: ${error instanceof Error ? error.message : 'Unknown error'}`;
      result.errors.push(errorMsg);
      console.error(errorMsg);
    }

    return result;
  }

  private processMarkdownFile(filename: string, content: string, id: number): PlaybookItem {
    try {
      const parser = new MarkdownParser(content);
      const parsed = parser.parse();
      
      return this.createPlaybookItem(filename, content, parsed, id);
    } catch (error) {
      // Si falla el parser, crear un item básico
      return this.createBasicPlaybookItem(filename, content, id);
    }
  }

  private createPlaybookItem(filename: string, rawContent: string, parsed: ParsedMarkdown, id: number): PlaybookItem {
    const title = this.extractTitle(filename, parsed, rawContent);
    const type = this.determineType(parsed, filename);
    const content = this.extractMainContent(parsed, rawContent);

    return {
      id: id.toString(),
      title,
      type,
      content,
      filename,
      metadata: parsed.frontmatter,
      references: parsed.references,
      shortDescription: this.extractShortDescription(parsed),
      author: this.extractAuthor(parsed),
      complexity: this.extractComplexity(parsed),
      useCase: this.extractUseCase(parsed),
      productStage: this.extractProductStage(parsed),
      contentType: this.extractContentType(parsed)
    };
  }

  private createBasicPlaybookItem(filename: string, content: string, id: number): PlaybookItem {
    const title = this.extractBasicTitle(filename, content);
    const type = this.determineBasicType(filename, content);
    
    return {
      id: id.toString(),
      title,
      type,
      content: content.substring(0, 500) + (content.length > 500 ? '...' : ''),
      filename
    };
  }

  private extractTitle(filename: string, parsed: ParsedMarkdown, rawContent: string): string {
    // 1. Buscar en frontmatter
    if (parsed.frontmatter.title) {
      return this.extractStringValue(parsed.frontmatter.title);
    }

    // 2. Buscar primer header H1
    const h1Header = parsed.content.find(node => 
      node.type === 'header' && node.level === 1
    );
    if (h1Header) {
      return h1Header.content;
    }

    // 3. Buscar primer header de cualquier nivel
    const anyHeader = parsed.content.find(node => node.type === 'header');
    if (anyHeader) {
      return anyHeader.content;
    }

    // 4. Usar nombre del archivo sin extensión
    return path.basename(filename, '.md');
  }

  private extractBasicTitle(filename: string, content: string): string {
    // Buscar título H1 en contenido raw
    const h1Match = content.match(/^#\s+(.+)$/m);
    if (h1Match) {
      return h1Match[1].trim();
    }

    // Usar nombre del archivo
    return path.basename(filename, '.md');
  }

  private determineType(parsed: ParsedMarkdown, filename: string): string {
    // 1. Buscar en content-type del frontmatter
    if (parsed.frontmatter['content-type']) {
      const contentType = this.extractStringValue(parsed.frontmatter['content-type']);
      return contentType.toLowerCase();
    }

    // 2. Determinar por nombre de archivo
    return this.determineBasicType(filename, '');
  }

  private determineBasicType(filename: string, content: string): string {
    const name = filename.toLowerCase();
    
    if (name.includes('prompt') || name.includes('mega-prompt')) {
      return 'prompt';
    }
    if (name.includes('framework') || name.includes('canvas') || name.includes('matrix')) {
      return 'framework';
    }
    if (name.includes('template')) {
      return 'template';
    }
    if (name.includes('checklist')) {
      return 'checklist';
    }
    if (name.includes('guide') || name.includes('how to')) {
      return 'guide';
    }
    if (name.includes('strategy') || name.includes('plan')) {
      return 'strategy';
    }
    if (name.includes('task') || name.includes('action')) {
      return 'task';
    }
    
    return 'resource';
  }

  private extractMainContent(parsed: ParsedMarkdown, rawContent: string): string {
    // Extraer descripción principal del contenido parseado
    let content = '';

    // Buscar sección de Description
    const descriptionNode = this.findNodeByContent(parsed.content, 'Description');
    if (descriptionNode && descriptionNode.children.length > 0) {
      content = this.extractTextFromNodes(descriptionNode.children);
    }

    // Si no hay descripción, tomar los primeros párrafos de texto
    if (!content) {
      const textNodes = parsed.content.filter(node => 
        node.type === 'text' && node.content.trim().length > 10
      ).slice(0, 3);
      content = this.extractTextFromNodes(textNodes);
    }

    // Si aún no hay contenido, usar contenido raw limitado
    if (!content) {
      const lines = rawContent.split('\n')
        .filter(line => 
          !line.includes('::') && 
          line.trim() && 
          !line.startsWith('#') &&
          !line.startsWith('-')
        )
        .slice(0, 5);
      content = lines.join(' ');
    }

    return content.substring(0, 500) + (content.length > 500 ? '...' : '');
  }

  private findNodeByContent(nodes: any[], searchContent: string): any {
    for (const node of nodes) {
      if (node.content && node.content.toLowerCase().includes(searchContent.toLowerCase())) {
        return node;
      }
      if (node.children && node.children.length > 0) {
        const found = this.findNodeByContent(node.children, searchContent);
        if (found) return found;
      }
    }
    return null;
  }

  private extractTextFromNodes(nodes: any[]): string {
    let text = '';
    for (const node of nodes) {
      if (node.content) {
        text += node.content + ' ';
      }
      if (node.children && node.children.length > 0) {
        text += this.extractTextFromNodes(node.children) + ' ';
      }
    }
    return text.trim();
  }

  private extractStringValue(value: any): string {
    if (typeof value === 'string') {
      return value;
    }
    if (value && typeof value === 'object' && value.value) {
      return value.value;
    }
    if (value && typeof value === 'object' && value.type === 'reference') {
      return value.value;
    }
    return String(value || '');
  }

  private extractShortDescription(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter['short-description']);
  }

  private extractAuthor(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter.author);
  }

  private extractComplexity(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter.complexity);
  }

  private extractUseCase(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter['use-case']);
  }

  private extractProductStage(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter['product-stage']);
  }

  private extractContentType(parsed: ParsedMarkdown): string | undefined {
    return this.extractStringValue(parsed.frontmatter['content-type']);
  }
}

// Función de utilidad para usar desde React o Node.js
export function analyzeMarketingPlaybook(folderPath: string): PlaybookAnalyzerResult {
  const analyzer = new PlaybookAnalyzer(folderPath);
  return analyzer.analyze();
}
