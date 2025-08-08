import * as fs from 'fs';
import * as path from 'path';
import puppeteerCore, { Browser, Page } from 'puppeteer-core';

// ============================================================================
// CONFIGURATION CONSTANTS
// ============================================================================

// Browser Connection Settings
const BROWSER_WS_ENDPOINT = 'ws://127.0.0.1:9222/devtools/browser/168875f6-f98c-4243-848c-808770dfdf4b';

// Scraping Settings
const DEFAULT_POSTS_TO_SCRAPE = 5;
const DEFAULT_PROFILE_POSTS = 10;

// Timing Settings (in milliseconds)
const MIN_DELAY = 1000;
const MAX_DELAY = 3000;
const PAGE_LOAD_TIMEOUT = 30000;
const SELECTOR_TIMEOUT = 10000;

// User Agent
const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Viewport Settings
const VIEWPORT_WIDTH = 1280;
const VIEWPORT_HEIGHT = 720;

// File Output Settings
const OUTPUT_DIR = './output'; // Output directory for saved files

// ============================================================================

// Utility function to ensure output directory exists
function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`📁 Created output directory: ${OUTPUT_DIR}`);
  }
}

// Utility function to save file to output directory
function saveToOutputDir(filename: string, content: string) {
  ensureOutputDir();
  const filepath = path.join(OUTPUT_DIR, filename);
  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`💾 File saved to: ${filepath}`);
}

interface TwitterPost {
  text: string;
  timestamp: string;
  url?: string;
  html?: string; // Add HTML field for debugging
}

class TwitterScraperTest {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async initialize() {
    console.log('🚀 Connecting to existing Chrome instance...');
    
    // Connect to existing Chrome instance via WebSocket
    this.browser = await puppeteerCore.connect({
      browserWSEndpoint: BROWSER_WS_ENDPOINT
    }) as Browser;

    this.page = await this.browser.newPage();
    
    // Set realistic Chrome user agent
    await this.page.setUserAgent(USER_AGENT);

    // Set viewport to realistic size
    await this.page.setViewport({ width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT });

    console.log('✅ Browser initialized successfully');
  }

  async randomDelay(min: number = MIN_DELAY, max: number = MAX_DELAY) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    console.log(`⏱️  Waiting ${delay}ms...`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  async getPostText(postUrl: string): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    // Handle X.com URLs (convert to twitter.com if needed)
    let targetUrl = postUrl;
    if (postUrl.includes('x.com')) {
      targetUrl = postUrl.replace('x.com', 'twitter.com');
    }

    console.log(`📱 Navigating to: ${targetUrl}`);
    
    try {
      // Navigate to the post
      await this.page.goto(targetUrl, { 
        waitUntil: 'networkidle2',
        timeout: PAGE_LOAD_TIMEOUT 
      });

      // Wait a bit for page to load
      await this.randomDelay(2000, 3000);

      // Find the article with tabindex="-1" and extract text
      const mainArticle = await this.page.evaluate(() => {
        const articles = document.querySelectorAll('article');
        
        for (let i = 0; i < articles.length; i++) {
          const article = articles[i];
          if (article.getAttribute('tabindex') === '-1') {
            // Find the tweet text element
            const tweetTextElement = article.querySelector('[data-testid="tweetText"]');
            let text = '';
            
            if (tweetTextElement) {
              // Get all text content recursively
              const getAllText = (element: any): string => {
                let text = '';
                if (element.nodeType === Node.TEXT_NODE) {
                  text += element.textContent || '';
                } else {
                  for (const child of element.childNodes) {
                    text += getAllText(child);
                  }
                }
                return text;
              };
              
              text = getAllText(tweetTextElement).trim();
            }
            
            return text;
          }
        }
        
        return 'No text found';
      });
      
      return mainArticle;
      
    } catch (error) {
      console.log('Error getting post text:', error);
      return 'Error extracting text';
    }
  }

  async getPostHTML(postUrl: string): Promise<TwitterPost | null> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    // Handle X.com URLs (convert to twitter.com if needed)
    let targetUrl = postUrl;
    if (postUrl.includes('x.com')) {
      targetUrl = postUrl.replace('x.com', 'twitter.com');
      console.log(`🔄 Converting X.com URL to Twitter.com: ${targetUrl}`);
    }

    console.log(`📱 Navigating to: ${targetUrl}`);
    
    try {
      // Navigate to the post
      await this.page.goto(targetUrl, { 
        waitUntil: 'networkidle2',
        timeout: PAGE_LOAD_TIMEOUT 
      });

      // Wait a bit for page to load
      await this.randomDelay(2000, 3000);

      // Get the raw HTML
      const pageHTML = await this.page.content();
      
      // Find the article with tabindex="-1" and extract text
      const mainArticle = await this.page.evaluate(() => {
        const articles = document.querySelectorAll('article');
        
        for (let i = 0; i < articles.length; i++) {
          const article = articles[i];
          if (article.getAttribute('tabindex') === '-1') {
            // Find the tweet text element
            const tweetTextElement = article.querySelector('[data-testid="tweetText"]');
            let text = '';
            
            if (tweetTextElement) {
              // Get all text content recursively
              const getAllText = (element: any): string => {
                let text = '';
                if (element.nodeType === Node.TEXT_NODE) {
                  text += element.textContent || '';
                } else {
                  for (const child of element.childNodes) {
                    text += getAllText(child);
                  }
                }
                return text;
              };
              
              text = getAllText(tweetTextElement).trim();
            }
            
            return {
              index: i + 1,
              text: text,
              found: true
            };
          }
        }
        
        return {
          index: 0,
          text: 'No article with tabindex="-1" found',
          found: false
        };
      });
      
      console.log(`\n📄 MAIN TWEET TEXT:`);
      console.log('='.repeat(80));
      
      if (mainArticle.found) {
        console.log(`\n🔍 TWEET ${mainArticle.index}:`);
        console.log('-'.repeat(50));
        console.log(mainArticle.text);
        console.log('-'.repeat(50));
      } else {
        console.log('❌ No article with tabindex="-1" found');
      }
      
      // Save to text file
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `tweet_text_${timestamp}.txt`;
      saveToOutputDir(filename, mainArticle.text);

      return {
        text: 'Raw HTML printed above',
        timestamp: 'N/A',
        url: targetUrl,
        html: pageHTML
      };
      
    } catch (error) {
      console.log('Error getting post HTML:', error);
      return {
        text: 'Error extracting text',
        timestamp: 'Unknown time',
        url: targetUrl,
        html: 'Error getting HTML'
      };
    }
  }

  async getProfilePostUrls(profileUrl: string, maxPosts: number = DEFAULT_PROFILE_POSTS): Promise<string[]> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    // Handle X.com URLs (convert to twitter.com if needed)
    let targetUrl = profileUrl;
    if (profileUrl.includes('x.com')) {
      targetUrl = profileUrl.replace('x.com', 'twitter.com');
      console.log(`🔄 Converting X.com URL to Twitter.com: ${targetUrl}`);
    }

    console.log(`📱 Navigating to Twitter profile: ${targetUrl}`);
    
    // Navigate to the profile
    await this.page.goto(targetUrl, { 
      waitUntil: 'networkidle2',
      timeout: PAGE_LOAD_TIMEOUT 
    });

    await this.randomDelay(2000, 4000);

    // Wait for the page to load and look for tweets
    console.log('🔍 Looking for tweets...');
    
    // Wait for tweet containers to load
    await this.page.waitForSelector('[data-testid="tweet"]', { timeout: SELECTOR_TIMEOUT })
      .catch(() => console.log('⚠️  Tweet selector not found, trying alternative selectors...'));

    // Try multiple selectors for tweets
    const tweetSelectors = [
      '[data-testid="tweet"]',
      'article[data-testid="tweet"]',
      '[role="article"]',
      'div[data-testid="cellInnerDiv"]'
    ];

    let tweetUrls: string[] = [];
    let attempts = 0;
    const maxAttempts = 5;

    while (tweetUrls.length < maxPosts && attempts < maxAttempts) {
      attempts++;
      console.log(`🔄 Attempt ${attempts}: Looking for tweet URLs...`);

      // Scroll down to load more tweets
      await this.page.evaluate(() => {
        window.scrollBy(0, 1000);
      });
      await this.randomDelay(1500, 2500);

      // Try to extract tweet URLs using different selectors
      for (const selector of tweetSelectors) {
        try {
          const tweetElements = await this.page.$$(selector);
          console.log(`📊 Found ${tweetElements.length} potential tweet elements with selector: ${selector}`);

          for (let i = 0; i < tweetElements.length; i++) {
            if (tweetUrls.length >= maxPosts) break;

            try {
              const url = await this.extractTweetUrl(tweetElements[i]);
              if (url && !tweetUrls.includes(url)) {
                tweetUrls.push(url);
                console.log(`✅ Found tweet URL ${tweetUrls.length}/${maxPosts}: ${url}`);
              }
            } catch (error) {
              console.log(`⚠️  Error extracting tweet URL ${i}:`, error);
            }
          }

          if (tweetUrls.length >= maxPosts) break;
        } catch (error) {
          console.log(`⚠️  Error with selector ${selector}:`, error);
        }
      }

      if (tweetUrls.length < maxPosts) {
        console.log(`📜 Scrolling to load more tweets... (${tweetUrls.length}/${maxPosts} found)`);
        await this.randomDelay(2000, 4000);
      }
    }

    console.log(`🎉 Found ${tweetUrls.length} tweet URLs`);
    return tweetUrls.slice(0, maxPosts);
  }

  async extractTweetUrl(tweetElement: any): Promise<string | null> {
    try {
      // Look for the tweet link
      const linkElement = await tweetElement.$('a[href*="/status/"]');
      if (linkElement) {
        const url = await linkElement.evaluate((el: any) => el.href);
        return url || null;
      }
      return null;
    } catch (error) {
      console.log('Error extracting tweet URL:', error);
      return null;
    }
  }

  async getProfilePostsText(profileUrl: string, maxPosts: number = DEFAULT_POSTS_TO_SCRAPE): Promise<Array<{url: string, text: string}>> {
    console.log(`🐦 COMBINED WORKFLOW: Getting ${maxPosts} posts from profile and extracting text`);
    console.log(`📋 Target Profile: ${profileUrl}`);
    console.log('');

    // Step 1: Get post URLs from profile
    console.log('🔄 STEP 1: Getting post URLs from profile...');
    const postUrls = await this.getProfilePostUrls(profileUrl, maxPosts);
    
    if (postUrls.length === 0) {
      console.log('❌ No post URLs found');
      return [];
    }

    console.log(`✅ Found ${postUrls.length} post URLs`);
    
    // Step 2: Extract text from each post
    console.log('\n🔄 STEP 2: Extracting text from each post...');
    const results: Array<{url: string, text: string}> = [];
    
    for (let i = 0; i < postUrls.length; i++) {
      const postUrl = postUrls[i];
      console.log(`\n📝 Processing post ${i + 1}/${postUrls.length}: ${postUrl}`);
      
      try {
        const text = await this.getPostText(postUrl);
        results.push({
          url: postUrl,
          text: text
        });
        
        console.log(`✅ Extracted text (${text.length} chars): ${text.substring(0, 100)}${text.length > 100 ? '...' : ''}`);
        
        // Add delay between requests
        if (i < postUrls.length - 1) {
          await this.randomDelay(1000, 2000);
        }
        
      } catch (error) {
        console.log(`❌ Error processing post ${i + 1}:`, error);
        results.push({
          url: postUrl,
          text: 'Error extracting text'
        });
      }
    }

    console.log(`\n🎉 WORKFLOW COMPLETE: Successfully processed ${results.length} posts`);
    return results;
  }

  async close() {
    if (this.browser) {
      await this.browser.disconnect();
      console.log('🔌 Disconnected from Chrome instance');
    }
  }
}

async function main() {
  // Ensure output directory exists
  ensureOutputDir();
  
  const scraper = new TwitterScraperTest();
  
  try {
    // Get URL from command line arguments
    const url = process.argv[2];
    const mode = process.argv[3]; // 'profile' or 'post'
    
    if (!url) {
      console.error('❌ Please provide a Twitter URL as an argument');
      console.log('Usage: npm run test <twitter-url> [mode]');
      console.log('Modes:');
      console.log('  workflow - Get first 5 posts from profile and extract text (COMBINED)');
      console.log('  profile - Extract URLs of first 10 posts from a profile');
      console.log('  post - Extract HTML from a specific post (default)');
      console.log('');
      console.log('Examples:');
      console.log('  npm run test https://twitter.com/elonmusk workflow');
      console.log('  npm run test https://twitter.com/elonmusk profile');
      console.log('  npm run test https://twitter.com/elonmusk/status/1234567890 post');
      process.exit(1);
    }

    await scraper.initialize();

    if (mode === 'workflow' || (mode === 'profile' && url.includes('/status/') === false)) {
      // Combined workflow mode - get posts and extract text
      console.log('🐦 COMBINED WORKFLOW: Profile → URLs → Text Extraction');
      console.log(`📋 Target Profile: ${url}`);
      console.log('');

      const results = await scraper.getProfilePostsText(url, DEFAULT_POSTS_TO_SCRAPE);
      
      console.log('\n✅ WORKFLOW COMPLETE');
      console.log('='.repeat(80));
      console.log(`📊 Processed ${results.length} posts:`);
      
      results.forEach((result, index) => {
        console.log(`\n📝 POST ${index + 1}:`);
        console.log(`🔗 URL: ${result.url}`);
        console.log(`💬 TEXT: ${result.text}`);
        console.log('-'.repeat(50));
      });

      // Save results to file
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `profile_posts_text_${timestamp}.txt`;
      const content = results.map((result, index) => 
        `=== POST ${index + 1} ===\nURL: ${result.url}\nTEXT: ${result.text}\n`
      ).join('\n');
      saveToOutputDir(filename, content);
      
    } else if (mode === 'profile' || url.includes('/status/') === false) {
      // Profile mode - get post URLs only
      console.log('🐦 Twitter Profile Post URL Extractor Starting...');
      console.log(`📋 Target Profile: ${url}`);
      console.log('');

      const postUrls = await scraper.getProfilePostUrls(url, 10);
      
      console.log('\n✅ PROFILE ANALYSIS COMPLETE');
      console.log('='.repeat(50));
      console.log(`📊 Found ${postUrls.length} post URLs:`);
      
      postUrls.forEach((postUrl, index) => {
        console.log(`${index + 1}. ${postUrl}`);
      });

      // Save URLs to file
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `profile_post_urls_${timestamp}.txt`;
      const content = postUrls.join('\n');
      saveToOutputDir(filename, content);
      
    } else {
      // Post mode - get HTML
      console.log('🐦 Twitter Post HTML Analyzer Starting...');
      console.log(`📋 Target Post: ${url}`);
      console.log('⚠️  This will print the HTML code you can access and see');
      console.log('');

      const post = await scraper.getPostHTML(url);
      
      if (post) {
        console.log('\n✅ ANALYSIS COMPLETE');
        console.log('='.repeat(50));
        console.log(`📝 Extracted Text Length: ${post.text?.length || 0} characters`);
        console.log(`📅 Timestamp: ${post.timestamp}`);
        console.log(`🔗 URL: ${post.url}`);
        console.log(`📄 HTML Length: ${post.html?.length || 0} characters`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error during analysis:', error);
    process.exit(1);
  } finally {
    await scraper.close();
  }
}

// Run the script
main();
