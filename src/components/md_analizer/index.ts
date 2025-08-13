// Parser y tipos principales
export { MarkdownParser } from './MarkdownParser';
export type { ParsedNode, ParsedMarkdown } from './MarkdownParser';

// Hook personalizado
export { useMarkdownParser } from './useMarkdownParser';
export type { UseMarkdownParserOptions, UseMarkdownParserReturn } from './useMarkdownParser';

// Componentes React
export { MarkdownAnalyzer } from './MarkdownAnalyzer';
export { MarkdownAnalyzerDemo } from './MarkdownAnalyzerDemo';

// Funciones utilitarias
import { MarkdownParser } from './MarkdownParser';

export const createMarkdownParser = (content: string) => new MarkdownParser(content);

export const parseMarkdownToJson = (content: string): string => {
  const parser = new MarkdownParser(content);
  const result = parser.parse();
  return JSON.stringify(result, null, 2);
};

export const extractReferencesFromMarkdown = (content: string): string[] => {
  const parser = new MarkdownParser(content);
  const result = parser.parse();
  return result.references;
};

export const getFrontmatterFromMarkdown = (content: string): Record<string, any> => {
  const parser = new MarkdownParser(content);
  const result = parser.parse();
  return result.frontmatter;
};
