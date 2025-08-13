import { MarkdownParser } from './MarkdownParser';

// Test del parser con el archivo actual
const testMarkdown = `product-stage:: [[idea]]
use-case:: [[Strategy]]
complexity:: [[Easy]]
short-description:: Spot ungrowable product ideas
author:: [Dan Kulkov](https://x.com/DanKulkov)
content-type:: [[Framework]]
exclude-from-graph-view:: false
public:: true

	- ![2_Marketing_Insight_Filter-min.webp](../assets/2_Marketing_Insight_Filter-min.webp){:height 416, :width 778}
- ## Description
	- ### Sings to do it
		- Your product launches get no traction
		- You are overwhelmed with new product ideas
	- ### Results
		- Faster time to get first paying customer
		- Mental clarity and lack of FOMO
	- ### How it works
		- You can build almost every product idea. But you can grow only a few of them.
		  
		  This framework helps you to filter product ideas that are worth it by focusing on critical issues: positioning and distribution.
		- What do I understand about the market that my competitors don't?
		  logseq.order-list-type:: number
			- Think of the to-do app market.
			  
			  Are there thousands of solutions? Yes. 
			  
			  Are there dozens of good and free solutions? Also yes.
			  
			  So, when a Solopreneur launches another to-do app, why would an audience ditch the current go-to solution?
			  
			  Exactly. People don't care unless there is something different.
				- Everyone charges subscriptions? Sell via one-time payments
				- Everyone builds for mobile? Create a to-do app for a tablet
				  Everyone expects users to write down the tasks? Use AI to get tasks from voice messages
			- Don't have a clear and actionable insight into the market? Don't bother building a commodity.
- ## Examples
	- Let's apply **2 Marketing Insights Filter** to a **Running App**.
	- What do I understand about the market that my competitors don't?
	  logseq.order-list-type:: number
		- Most people quit because they don't have custom programs for running
- ## Related frameworks
	- [[The Value Proposition Canvas]]
	- [[Lean canvas]]
	- [[Positioning]]`;

console.log('=== TESTING MARKDOWN PARSER ===');

try {
  const parser = new MarkdownParser(testMarkdown);
  const result = parser.parse();
  
  console.log('✅ Parser executed successfully');
  console.log('\n--- FRONTMATTER ---');
  console.log(JSON.stringify(result.frontmatter, null, 2));
  
  console.log('\n--- REFERENCES ---');
  console.log('Total references found:', result.references.length);
  console.log('References:', result.references);
  
  console.log('\n--- CONTENT STRUCTURE ---');
  console.log('Top-level nodes:', result.content.length);
  result.content.forEach((node, index) => {
    console.log(`${index + 1}. ${node.type} (${node.level}): "${node.content}"`);
    if (node.children.length > 0) {
      console.log(`   └─ ${node.children.length} children`);
    }
  });
  
  console.log('\n--- FULL JSON OUTPUT ---');
  console.log(JSON.stringify(result, null, 2));
  
} catch (error) {
  console.error('❌ Error parsing markdown:', error);
}
