/**
 * Crawlers that collect content to train AI models (or build training datasets).
 * Blocked site-wide in robots.txt. Ordinary search engines are not on this list.
 */
export const AI_CRAWLERS = [
  'GPTBot', // OpenAI training
  'ClaudeBot', // Anthropic
  'anthropic-ai',
  'Google-Extended', // Google AI training (not Google Search)
  'Applebot-Extended', // Apple AI training (not Apple search)
  'CCBot', // Common Crawl, a common training-set source
  'Bytespider', // ByteDance
  'Meta-ExternalAgent', // Meta AI training
  'FacebookBot',
  'PerplexityBot',
  'Amazonbot',
  'cohere-ai',
  'cohere-training-data-crawler',
  'Diffbot',
  'AI2Bot',
  'Timpibot',
  'omgili',
  'ImagesiftBot', // image-dataset crawler
  'img2dataset', // the tool behind LAION-style image datasets
]
