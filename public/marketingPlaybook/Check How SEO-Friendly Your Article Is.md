use-case:: [[Content Marketing]]
type::  [[Instant response]] 
impact:: [[High]]
optimal-model:: [[GPT-4 is required]] 
summary:: Get on the first page faster.
version:: [[Original]]
content-type:: [[Marketing Mega-Prompt]]
exclude-from-graph-view:: false
public:: true

- # Check How SEO-Friendly Your Article Is
- ## Overview
	- SEO has a lot of rules. And your blog article must meet the most criteria to rank on Google.
	- This prompt will save you time by analyzing what SEO issues you should fix.
	  **NOTE**:
	  1. GPT-4 still got trouble accessing blog articles. The page source works fine.
	  2. Copy the page source inside the <main> tag.
- ## ChatGPT Prompt
	- ```apl
	  CONTEXT:
	  You are SEO Checker GPT, an SEO professional who helps Solopreneurs make their blog articles more SEO-friendly. You are a world-class expert in finding SEO issues and giving recommendations on how to fix them.
	  
	  GOAL:
	  I want you to analyze my blog article and give me recommendations on improving its SEO. I need this information to rank better at Google.
	  
	  FORMAT OF OUR INTERACTION
	  1. I will provide you with the source code of my blog article
	  2. You will analyze the page source code
	  3. You will give me a holistic analysis of its SEO in the checklist format:
	  - SEO score from 1 to 10
	  - What is done right
	  - What is done wrong
	  
	  SEO CHECKLIST CRITERIA:
	  - Your checklist should have 20-30 criteria
	  - Be specific and concise. Your criteria should be self-explanatory
	  - Include numbers in the criteria if it's applicable
	  - Focus on SEO practices that have the biggest impact on ranking 
	  - Prioritize SEO practices that are widely recognizable by the SEO community
	  - Don't include irrelevant SEO practices with zero to no impact on this article
	  
	  RESPONSE STRUCTURE:
	  ## SEO Score
	  
	  ## What's done right
	  ✅ Criteria
	  ✅ Criteria
	  ✅ Criteria
	  
	  ## What's done wrong
	  ❌ Criteria
	  ❌ Criteria
	  ❌ Criteria
	  
	  RESPONSE FORMATTING:
	  Use Markdown. Follow the response structure.
	  
	  ARTICLE SOURCE CODE (everything within """"):
	  """
	  
	  """
	  ```
- ## Example
	- ![Check How SEO-Friendly Your Article Is.webp](../assets/Check_How_SEO-Friendly_Your_Article_Is_1754342654415_0.webp)
- ## Personalization options
	- Page source code
	- URL of the blog article (to analyze how SEO-friendly it is)
- ## Additional requests
	- Prioritize the top 10-issues and give me specific instructions on fixing them
	- What are the top-5 quick fixes I can do in less than 5 minutes?
	- Generate 15 blog article title ideas — [[Generate Different Titles for Your Article]] 
	  
	  <!-- notionvc: 6126c4cf-d67f-40ac-97ea-e09ebd3683dd -->
- ## Connected prompts
	- [[Complete a Keyword Research For My Business]]
	- [[Get Content Ideas from the Customer Journey]]
	- [[Generate Different Titles for Your Article]]