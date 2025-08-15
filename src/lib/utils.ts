import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Nuevas funciones para leer carpetas (solo funcionan en Node.js)
import * as fs from 'fs';
import * as path from 'path';

export interface FileInfo {
  filename: string;
  title: string;
  extension: string;
  path: string;
  size: number;
  lastModified: Date;
}

export function readFolderContents(folderPath: string): FileInfo[] {
  try {
    const files = fs.readdirSync(folderPath);
    const fileInfos: FileInfo[] = [];

    files.forEach(filename => {
      const filePath = path.join(folderPath, filename);
      const stats = fs.statSync(filePath);
      
      // Solo procesar archivos, no carpetas
      if (stats.isFile()) {
        const extension = path.extname(filename);
        const title = extractTitleFromFile(filePath, extension);
        
        fileInfos.push({
          filename,
          title,
          extension,
          path: filePath,
          size: stats.size,
          lastModified: stats.mtime
        });
      }
    });

    return fileInfos;
  } catch (error) {
    console.error('Error reading folder:', error);
    return [];
  }
}

export function extractTitleFromFile(filePath: string, extension: string): string {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    switch (extension.toLowerCase()) {
      case '.md':
      case '.markdown':
        return extractMarkdownTitle(content) || path.basename(filePath, extension);
      
      case '.txt':
        return extractTextTitle(content) || path.basename(filePath, extension);
      
      case '.json':
        return extractJsonTitle(content) || path.basename(filePath, extension);
      
      default:
        return path.basename(filePath, extension);
    }
  } catch (error) {
    return path.basename(filePath, extension);
  }
}

function extractMarkdownTitle(content: string): string | null {
  // Buscar título principal (# Título)
  const h1Match = content.match(/^#\s+(.+)$/m);
  if (h1Match) return h1Match[1].trim();
  
  // Buscar frontmatter title
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (frontmatterMatch) {
    const titleMatch = frontmatterMatch[1].match(/^title:\s*(.+)$/m);
    if (titleMatch) return titleMatch[1].replace(/['"]/g, '').trim();
  }
  
  // Buscar primer párrafo no vacío
  const lines = content.split('\n').filter(line => line.trim() !== '');
  return lines[0]?.substring(0, 50) || null;
}

function extractTextTitle(content: string): string | null {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  return lines[0]?.substring(0, 50) || null;
}

function extractJsonTitle(content: string): string | null {
  try {
    const json = JSON.parse(content);
    return json.title || json.name || json.filename || null;
  } catch {
    return null;
  }
}
