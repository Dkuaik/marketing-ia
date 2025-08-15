import React, { useState, useEffect } from 'react';
import { MarkdownParser } from './MarkdownParser';
import type { ParsedMarkdown, ParsedNode } from './MarkdownParser';

interface MarkdownAnalyzerProps {
  markdownContent: string;
  onAnalyzed?: (result: ParsedMarkdown) => void;
}

export const MarkdownAnalyzer: React.FC<MarkdownAnalyzerProps> = ({ 
  markdownContent, 
  onAnalyzed 
}) => {
  const [parsedResult, setParsedResult] = useState<ParsedMarkdown | null>(null);
  const [jsonOutput, setJsonOutput] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (markdownContent) {
      try {
        const parser = new MarkdownParser(markdownContent);
        const result = parser.parse();
        setParsedResult(result);
        setJsonOutput(JSON.stringify(result, null, 2));
        setError('');
        
        if (onAnalyzed) {
          onAnalyzed(result);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error parsing markdown');
        setParsedResult(null);
        setJsonOutput('');
      }
    }
  }, [markdownContent, onAnalyzed]);

  const renderNode = (node: ParsedNode, index: number): React.ReactElement => {
    const indentStyle = { marginLeft: `${node.level * 20}px` };
    
    return (
      <div key={index} style={indentStyle} className="mb-2">
        <div className="flex items-center gap-2">
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
            {node.type}
          </span>
          <span className="text-gray-600 text-xs">Level: {node.level}</span>
          {node.references && node.references.length > 0 && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
              Refs: {node.references.join(', ')}
            </span>
          )}
        </div>
        <div className="mt-1 text-sm">{node.content}</div>
        {node.metadata && (
          <div className="mt-1 text-xs text-gray-500">
            Metadata: {JSON.stringify(node.metadata)}
          </div>
        )}
        {node.children.length > 0 && (
          <div className="mt-2">
            {node.children.map((child, childIndex) => renderNode(child, childIndex))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-4 max-w-full">
      <h2 className="text-xl font-bold mb-4">Markdown Analyzer</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {parsedResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Frontmatter */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Frontmatter</h3>
            <div className="bg-gray-100 p-3 rounded border max-h-60 overflow-y-auto">
              {Object.entries(parsedResult.frontmatter).map(([key, value]) => (
                <div key={key} className="mb-2">
                  <span className="font-medium">{key}:</span>{' '}
                  <span className="text-gray-700">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Referencias */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Referencias encontradas</h3>
            <div className="bg-gray-100 p-3 rounded border max-h-60 overflow-y-auto">
              {parsedResult.references.map((ref, index) => (
                <div key={index} className="mb-1">
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                    [[{ref}]]
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Estructura del contenido */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-2">Estructura del contenido</h3>
            <div className="bg-gray-50 p-3 rounded border max-h-96 overflow-y-auto">
              {parsedResult.content.map((node, index) => renderNode(node, index))}
            </div>
          </div>

          {/* JSON Output */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-2">JSON Output</h3>
            <textarea
              value={jsonOutput}
              readOnly
              className="w-full h-96 p-3 font-mono text-sm border rounded bg-gray-50"
              placeholder="El JSON aparecerá aquí..."
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkdownAnalyzer;
