/**
 * Utilidades para el sistema de archivos
 * Funciones para leer dinámicamente los archivos del marketing playbook
 */

class FileSystemUtils {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutos
  }

  /**
   * Obtiene la lista de archivos del directorio marketingPlaybook
   * @returns {Promise<string[]>} Lista de nombres de archivos
   */
  async getMarketingPlaybookFiles() {
    const cacheKey = 'marketingPlaybookFiles';
    
    // Verificar cache
    if (this.cache.has(cacheKey)) {
      const { data, timestamp } = this.cache.get(cacheKey);
      if (Date.now() - timestamp < this.cacheExpiry) {
        return data;
      }
    }

    try {
      // En un entorno de producción, esto podría ser una llamada a una API
      // Por ahora, usaremos la lista conocida de archivos
      const files = await this.fetchFileListFromPublicDirectory();
      
      // Filtrar solo archivos .md y excluir directorios
      const markdownFiles = files.filter(file => 
        file.endsWith('.md') && 
        !file.startsWith('📁') // Excluir carpetas marcadas
      );

      // Guardar en cache
      this.cache.set(cacheKey, {
        data: markdownFiles,
        timestamp: Date.now()
      });

      return markdownFiles;
    } catch (error) {
      console.error('Error fetching marketing playbook files:', error);
      // Fallback a lista estática si falla
      return this.getFallbackFileList();
    }
  }

  /**
   * Intenta obtener la lista de archivos desde el directorio público
   * @returns {Promise<string[]>}
   */
  async fetchFileListFromPublicDirectory() {
    try {
      // Método 1: Intentar fetch a un endpoint que liste los archivos
      const response = await fetch('/api/files/marketingPlaybook');
      if (response.ok) {
        const data = await response.json();
        return data.files || [];
      }
    } catch (error) {
      console.log('API endpoint not available, using static method');
    }

    // Método 2: Lista estática basada en los archivos conocidos
    // Esta lista se debe actualizar cuando se agreguen nuevos archivos
    return this.getStaticFileList();
  }

  /**
   * Lista estática de archivos conocidos
   * @returns {string[]}
   */
  getStaticFileList() {
    return [
      "100 Marketing Tasks.md",
      "100daysofmarketing.md",
      "12 Jungian Archetypes.md",
      "2 Marketing Insights Filter.md",
      "2024 Quarter updates.md",
      "30 Landing Pages That Sell.md",
      "7 Growth Ideas We Always Use in MakerBox.md",
      "7 Powers.md",
      "7Ps Marketing Mix.md",
      "AARRR Funnel.md",
      "AIDA.md",
      "Above the Fold.md",
      "Acquisition Mix.md",
      "Acquisition.md",
      "Activation.md",
      "Add Affiliate Links.md",
      "Add Parity Pricing.md",
      "Add a Chat Widget.md",
      "Add a Popup.md",
      "Additional resources.md",
      "Align the Copy.md",
      "All Mega-Prompts.md",
      "Analyze Direct Competitors.md",
      "Analyze User Behavior on Your Landing Page.md",
      "Analyze Your Competitors.md",
      "Ansoff Matrix.md",
      "Answer Questions on Quora.md",
      "April — 2023.md",
      "April — 2024.md",
      "Ask New Customers About Their Journey.md",
      "Audience Building.md",
      "August update.md",
      "Brainstorm 10 Generators for SEO.md",
      "Brainstorm Marketing Ideas.md",
      "Brainstorm Tactics to Grow Your Email List.md",
      "Buy Targeted Ads.md",
      "Calculate Your Conversion Rate.md",
      "Check How SEO-Friendly Your Article Is.md",
      "Cold Outreach Framework.md",
      "Collect Feedback on Your Landing Page.md",
      "Come Up With a Customer Interview Structure.md",
      "Competitor Research Checklist.md",
      "Complete Market Research for Your Business.md",
      "Complete Marketing Bundle (Complete Marketing Bundle — Standard).md",
      "Complete Your Lean Canvas.md",
      "Complete Your StoryBrand Framework.md",
      "Complete a Keyword Research For My Business.md",
      "Content Marketing.md",
      "Content-driven Growth Strategies.md",
      "Conversational.md",
      "Conversion.md",
      "Craft a Marketing Freebie.md",
      "Create Copy For Google Ads.md",
      "Create TikTok  Reels  Shorts.md",
      "Create Your Product Page on Review Platforms.md",
      "Create a Cold Email Template.md",
      "Create a Community.md",
      "Create a Contest.md",
      "Create a Detailed Plan For Your Content.md",
      "Create a High-ticket Product.md",
      "Create a Landing Page Structure.md",
      "Create a Lifetime Deal.md",
      "Create a Limited Offer.md",
      "Create a Public Product Roadmap.md",
      "Create a Referral Program.md",
      "Create a Storytelling Arch.md",
      "Create a Tripwire Product.md",
      "Create a Virtual CMO.md",
      "Create a Waitlist.md",
      "Create a Welcome Email Sequence.md",
      "DHM.md",
      "December update.md",
      "Define Your Content Matrix.md",
      "Define Your Jobs-To-Be-Done.md",
      "Define Your Marketing Funnel.md",
      "Define Your Marketing Funnel_Workbooks.md",
      "Define Your Marketing Metrics.md",
      "Define Your Personal Brand Positioning.md",
      "Define Your Personal Positioning.md",
      "Define Your Personas.md",
      "Define Your Positioning Story.md",
      "Define Your Sales Offer and Its Objections.md",
      "Define Your Tone of Voice.md",
      "Define Your Tone of Voice_Workbooks.md",
      "Define Your Transformation.md",
      "Define Your Value Ladder.md",
      "Define Your Value Proposition.md",
      "Describe Your Product Features Through Benefits.md",
      "Describe Your Target Audience Persona.md",
      "Determine Your Positioning.md",
      "Develop a Go-To-Market Strategy.md",
      "Differentiate Your Product.md",
      "Digital Marketing Canvas.md",
      "Do Influencer Marketing.md",
      "Do a Cold Outreach.md",
      "Do a Market Research.md",
      "Early revenue.md",
      "Easy.md",
      "Engage in Product Hunt Discussions.md",
      "Evidence of a Great Idea.md",
      "FUEL.md",
      "Final thoughts.md",
      "Find Audience Segments to Scale.md",
      "Find Out Your Perfect Social Media Platform.md",
      "Find Your Voice.md",
      "Find a Problem Worth Solving.md",
      "Find your 20.md",
      "Find your 20___80.md",
      "First users.md",
      "Foster User-Generated-Content.md",
      "Four Fits Canvas.md",
      "Framework template.md",
      "Framework.md",
      "Funnel.md",
      "GPT-3.5 is enough.md",
      "GPT-4 is required.md",
      "Generate 10 Hypotheses for Your TikTok.md",
      "Generate 10 Ideas to Engage Your Community.md",
      "Generate 10 Marketing Ideas.md",
      "Generate 10 Power Words For Your Landing Page.md",
      "Generate 10 Short-format Video Ideas.md",
      "Generate 15 Different Headings 1.md",
      "Generate 30 Tweet Ideas.md",
      "Generate 5 Automatic Email Sequence Ideas.md",
      "Generate 5 Influencer Marketing Campaigns.md",
      "Generate 5 Instagram Ad Ideas.md",
      "Generate 5 LinkedIn Post Ideas.md",
      "Generate 5 Reddit Post Ideas.md",
      "Generate Different Titles for Your Article.md",
      "Generate Hook Tweet Variations.md",
      "Generate Hook Tweet Variationspvs.md",
      "Generate Name Variations for Your New Product.md",
      "Generate Newsletter Ideas.md",
      "Generate SEO Opportunities.md",
      "Generate Side-Project Marketing Ideas.md",
      "Generate Subject Lines For Your Emails.md",
      "Generate Your Acquisition Mix.md",
      "Get 5 Ideas on Scaling Your Business.md",
      "Get Advice From Other Founders.md",
      "Get Brand Logos for Your Social Proof.md",
      "Get Content Ideas from the Customer Journey.md",
      "Get Honest Feedback On Your New Ideas.md",
      "Get Inspiration From Other Products.md",
      "Get More Backlinks.md",
      "Get More Testimonials.md",
      "Get Testimonials From Opinion Leaders.md",
      "Get User Statistics.md",
      "Get a Marketing Metrics System.md",
      "Growth Loops.md",
      "Growth.md",
      "Handle Objections.md",
      "Hard.md",
      "High.md",
      "ICE Score.md",
      "Ideal Customer Profile.md",
      "Improve Your ASO.md",
      "Improve Your On-Page SEO.md",
      "Improve Your Pricing.md",
      "Improve Your Product Onboarding.md",
      "Improve Your Product Visuals.md",
      "Improve Your Technical SEO.md",
      "Improve Your Twitter Bio.md",
      "Improve Your Value Proposition By Adding Critical Product Features.md",
      "Increase Your Startup Valuation.md",
      "Instant response.md",
      "Introduce a Product Bundle to Increase Sales.md",
      "Introduction.md",
      "Irresistible Offer.md",
      "January — 2024.md",
      "Jobs-To-Be-Done.md",
      "July — 2023.md",
      "Jump on the Podcast.md",
      "KLH Indicators.md",
      "Ladder of User Needs.md",
      "Launch Google Ads.md",
      "Launch a Podcast.md",
      "Launch on AppSumo.md",
      "Launch on HackerNews.md",
      "Launch on Product Hunt.md",
      "Launch on Product Hunts Alternatives.md",
      "Lean canvas.md",
      "Learn How to Get Your First 10 Paying Customers.md",
      "Learn and Apply Marketing Frameworks.md",
      "Lesson 1. Target Audience.md",
      "Lesson 2. Market.md",
      "Lesson 3. Transformation.md",
      "Lesson 4. Product.md",
      "Lesson 5. Sales.md",
      "Lesson 6. Marketing.md",
      "Leverage Affiliate Marketing.md",
      "Leverage Side-Project Marketing.md",
      "Low.md",
      "MakerBox Frameworks.md",
      "MakerBox Workbooks.md",
      "MakerBox — Living Document.md",
      "Manage Your Online Reputation.md",
      "Market Research Interview.md",
      "Market Your Product in Facebook groups.md",
      "Market Your Product in Linkedin Groups.md",
      "Market Your Product in Slack Groups.md",
      "Market Your Product on Discord Servers.md",
      "Market Your Product on Reddit.md",
      "Marketing Funnel.md",
      "Marketing Mega-Prompt.md",
      "Marketing Mega-Prompts + Quarter Updates.md",
      "Marketing Mega-Prompts.md",
      "Medium.md",
      "Mega-Prompt template.md",
      "Minimum Viable Community.md",
      "More frameworks here.md",
      "Network with Other Founders.md",
      "Next steps.md",
      "November update.md",
      "Octalysis Framework.md",
      "October update.md",
      "October — 2023.md",
      "Offboard Users.md",
      "Offer a Part of The Product for Free.md",
      "Onboarding Checklist.md",
      "Operations.md",
      "Organic Virality.md",
      "Original.md",
      "Outline Qualification Call Structure.md",
      "Outline Welcome Email Marketing Sequence.md",
      "Outstanding Content Patterns.md",
      "Overview.md",
      "PAIPS Framework.md",
      "PESO Framework.md",
      "Partner with Other Brand.md",
      "Persona Framework.md",
      "Personal Brand Content Matrix.md",
      "Personal brand.md",
      "Pick a High-level Marketing Strategy.md",
      "Pitch Media with Your Product.md",
      "Plan Your Distribution.md",
      "Plan Your MVP.md",
      "Porters Five Forces.md",
      "Positioning That Sells.md",
      "Positioning.md",
      "Pricing Matrix.md",
      "Prioritize Your Marketing Tasks.md",
      "Product Adoption Curve.md",
      "Product Nemesis.md",
      "Promote Your Product on Indie Hackers.md",
      "Quarter Updates.md",
      "README Onboarding to MakerBox Workbook.md",
      "README Onboarding to Marketing Mega-Prompts.md",
      "Reach out to People on Twitter.md",
      "Readme Onboarding to MakerBox Frameworks.md",
      "Record a Video of Your Product.md",
      "Related frameworks.md",
      "Repurpose Your Long-Format Tweets.md",
      "Research.md",
      "Review Your Marketing Copy.md",
      "Roast Your Content.md",
      "Run a Buyer Interview.md",
      "Run a Problem Interview.md",
      "Run a Twitter Giveaway.md",
      "Run a Usability Test of Your Landing Page.md",
      "Run a Webinar.md",
      "Run an A-B Test.md",
      "STEPPS.md",
      "SWOT Analysis.md",
      "Segment Your Email List.md",
      "Selling Transformation.md",
      "Send a Sales Email.md",
      "September update.md",
      "Set Up Marketing Analytics.md",
      "Set Your Marketing Goals.md",
      "Share Your Startup Progress.md",
      "Signs to do it.md",
      "Sponsor a Newsletter Issue.md",
      "Start Doing Product Demo.md",
      "Start Posting on Linkedin.md",
      "Start Your YouTube Channel.md",
      "Start a Newsletter.md",
      "StoryBrand Framework.md",
      "Strategy.md",
      "TAM SAM SOM LAM.md",
      "Table.md",
      "Talk With Your Target Audience Avatar.md",
      "Talk with a Coach for Solopreneurs.md",
      "Template — Living Document.md",
      "Templates.md",
      "Thank Your Customers.md",
      "The 4P Formula.md",
      "The Customer Forces Canvas.md",
      "The Empathy Map.md",
      "The Flywheel.md",
      "The Hook Framework.md",
      "The Rossiter Percy Grid.md",
      "The Rule of One.md",
      "The Six Thinking Hats.md",
      "The Value Ladder.md",
      "The Value Proposition Canvas.md",
      "To-Do App — Living Document.md",
      "Tone of Voice.md",
      "Trigger Technique.md",
      "Try New Marketing Tools.md",
      "Understand How Your Audience Perceives the Price of Your Product.md",
      "Update the Landing Page.md",
      "Update the Pricing Page.md",
      "Upgrade Your Offer.md",
      "Use ChatGPT in Marketing.md",
      "User Interview Framework.md",
      "What How Why.md",
      "Workbook template.md",
      "Workbook.md",
      "Working Backwards.md",
      "Write Hot Takes to Irritate People on Twitter.md",
      "Write User Documentation.md",
      "Write a Case Study.md",
      "Write a Guest Post.md",
      "Write a Sales Article in Your Blog.md",
      "Write a Twitter Thread (or a long-format tweet).md",
      "Write an Educational Article in Your Blog.md",
      "action-plan.md",
      "author.md",
      "buildinpublic.md",
      "complexity.md",
      "content-type.md",
      "contents.md",
      "effectiveness.md",
      "example.md",
      "excalidraw-library-items-storage.md",
      "excalidraw-plugin-library.md",
      "exclude-from-graph-view.md",
      "how it works.md",
      "idea.md",
      "impact.md",
      "july update.md",
      "money-cost.md",
      "optimal-model.md",
      "product-stage.md",
      "related tasks.md",
      "results.md",
      "short-description.md",
      "summary.md",
      "time-cost.md",
      "type.md",
      "use-case.md",
      "version.md"
    ];
  }

  /**
   * Lista de archivos de fallback en caso de error
   * @returns {string[]}
   */
  getFallbackFileList() {
    return [
      "framework.md",
      "strategy.md",
      "template.md",
      "analysis.md",
      "README.md"
    ];
  }

  /**
   * Obtiene estadísticas de los archivos
   * @param {string[]} files Lista de archivos
   * @returns {Object} Estadísticas
   */
  getFileStatistics(files) {
    return {
      totalFiles: files.length,
      categories: {
        frameworks: files.filter(f => 
          f.toLowerCase().includes('framework') || 
          f.toLowerCase().includes('canvas') || 
          f.toLowerCase().includes('matrix')
        ).length,
        strategies: files.filter(f => 
          f.toLowerCase().includes('strategy') || 
          f.toLowerCase().includes('funnel') || 
          f.toLowerCase().includes('growth')
        ).length,
        templates: files.filter(f => 
          f.toLowerCase().includes('template') || 
          f.toLowerCase().includes('create') || 
          f.toLowerCase().includes('generate')
        ).length,
        analysis: files.filter(f => 
          f.toLowerCase().includes('analyze') || 
          f.toLowerCase().includes('research') || 
          f.toLowerCase().includes('interview')
        ).length
      },
      fileTypes: {
        markdown: files.filter(f => f.endsWith('.md')).length,
        folders: files.filter(f => f.startsWith('📁')).length
      }
    };
  }

  /**
   * Limpia el cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Refresca la lista de archivos forzando una nueva consulta
   * @returns {Promise<string[]>}
   */
  async refreshFileList() {
    this.cache.delete('marketingPlaybookFiles');
    return await this.getMarketingPlaybookFiles();
  }
}

// Exportar instancia singleton
export const fileSystemUtils = new FileSystemUtils();

// Exportar la clase para casos donde se necesite una nueva instancia
export { FileSystemUtils };
