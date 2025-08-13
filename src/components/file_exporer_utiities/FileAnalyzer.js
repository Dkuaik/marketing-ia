import { MarkdownParser } from '../md_analizer/MarkdownParser.ts';

export class FileAnalyzer {
  constructor() {
    this.cache = new Map();
    this.allProperties = new Set();
    this.propertyValues = new Map();
  }

  async analyzeFile(filePath, content) {
    if (this.cache.has(filePath)) {
      return this.cache.get(filePath);
    }

    try {
      const parser = new MarkdownParser(content);
      const parsed = parser.parse();
      
      const analysis = {
        filePath,
        frontmatter: parsed.frontmatter,
        content: parsed.content,
        references: parsed.references,
        hasContent: parsed.content.length > 0,
        isEmpty: Object.keys(parsed.frontmatter).length === 0 && parsed.content.length === 0
      };

      // Registrar propiedades encontradas
      Object.keys(parsed.frontmatter).forEach(key => {
        this.allProperties.add(key);
        
        if (!this.propertyValues.has(key)) {
          this.propertyValues.set(key, new Set());
        }
        
        const value = parsed.frontmatter[key];
        if (typeof value === 'object' && value.type === 'reference') {
          this.propertyValues.get(key).add(value.value);
        } else if (typeof value === 'string') {
          this.propertyValues.get(key).add(value);
        } else {
          this.propertyValues.get(key).add(String(value));
        }
      });

      this.cache.set(filePath, analysis);
      return analysis;
    } catch (error) {
      console.error(`Error analyzing file ${filePath}:`, error);
      return null;
    }
  }

  async analyzeAllFiles(files) {
    const results = [];
    
    for (const file of files) {
      if (file.endsWith('.md')) {
        try {
          const response = await fetch(`/marketingPlaybook/${file}`);
          const content = await response.text();
          const analysis = await this.analyzeFile(file, content);
          if (analysis && !analysis.isEmpty) {
            results.push(analysis);
          }
        } catch (error) {
          console.error(`Error loading file ${file}:`, error);
        }
      }
    }
    
    return results;
  }

  getAvailableProperties() {
    return Array.from(this.allProperties);
  }

  getPropertyValues(property) {
    return Array.from(this.propertyValues.get(property) || []);
  }

  getAllPropertyValues() {
    const result = {};
    this.propertyValues.forEach((values, key) => {
      result[key] = Array.from(values);
    });
    return result;
  }

  clearCache() {
    this.cache.clear();
    this.allProperties.clear();
    this.propertyValues.clear();
  }
}

export const fileAnalyzer = new FileAnalyzer();
