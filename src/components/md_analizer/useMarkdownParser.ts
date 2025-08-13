import { useState, useEffect, useCallback } from 'react';
import { MarkdownParser } from './MarkdownParser';
import type { ParsedMarkdown } from './MarkdownParser';

export interface UseMarkdownParserOptions {
  autoparse?: boolean;
}

export interface UseMarkdownParserReturn {
  parsedData: ParsedMarkdown | null;
  jsonOutput: string;
  error: string | null;
  isLoading: boolean;
  parseMarkdown: (content: string) => void;
  clearResults: () => void;
  getReferences: () => string[];
  getFrontmatterValue: (key: string) => any;
  findNodesByType: (type: string) => any[];
  searchInContent: (searchTerm: string) => any[];
}

export const useMarkdownParser = (
  initialContent?: string,
  options: UseMarkdownParserOptions = {}
): UseMarkdownParserReturn => {
  const [parsedData, setParsedData] = useState<ParsedMarkdown | null>(null);
  const [jsonOutput, setJsonOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const parseMarkdown = useCallback((content: string) => {
    if (!content.trim()) {
      setParsedData(null);
      setJsonOutput('');
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const parser = new MarkdownParser(content);
      const result = parser.parse();
      
      setParsedData(result);
      setJsonOutput(JSON.stringify(result, null, 2));
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error parsing markdown';
      setError(errorMessage);
      setParsedData(null);
      setJsonOutput('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setParsedData(null);
    setJsonOutput('');
    setError(null);
    setIsLoading(false);
  }, []);

  const getReferences = useCallback((): string[] => {
    return parsedData?.references || [];
  }, [parsedData]);

  const getFrontmatterValue = useCallback((key: string): any => {
    return parsedData?.frontmatter[key] || null;
  }, [parsedData]);

  const findNodesByType = useCallback((type: string): any[] => {
    if (!parsedData) return [];

    const findNodes = (nodes: any[]): any[] => {
      const results: any[] = [];
      
      for (const node of nodes) {
        if (node.type === type) {
          results.push(node);
        }
        if (node.children && node.children.length > 0) {
          results.push(...findNodes(node.children));
        }
      }
      
      return results;
    };

    return findNodes(parsedData.content);
  }, [parsedData]);

  const searchInContent = useCallback((searchTerm: string): any[] => {
    if (!parsedData || !searchTerm.trim()) return [];

    const searchNodes = (nodes: any[]): any[] => {
      const results: any[] = [];
      
      for (const node of nodes) {
        if (node.content && node.content.toLowerCase().includes(searchTerm.toLowerCase())) {
          results.push(node);
        }
        if (node.children && node.children.length > 0) {
          results.push(...searchNodes(node.children));
        }
      }
      
      return results;
    };

    return searchNodes(parsedData.content);
  }, [parsedData]);

  // Auto-parse if initial content is provided and autoparse is enabled
  useEffect(() => {
    if (initialContent && options.autoparse !== false) {
      parseMarkdown(initialContent);
    }
  }, [initialContent, parseMarkdown, options.autoparse]);

  return {
    parsedData,
    jsonOutput,
    error,
    isLoading,
    parseMarkdown,
    clearResults,
    getReferences,
    getFrontmatterValue,
    findNodesByType,
    searchInContent
  };
};
