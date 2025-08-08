# 🐦 Twitter/X Scraper

A powerful and flexible Twitter/X scraper built with TypeScript and Puppeteer. This tool can extract post URLs from profiles, get individual post content, and perform combined workflows.

## 🚀 Features

- **Profile Scraping**: Extract URLs of posts from any Twitter profile
- **Post Analysis**: Get clean text content from individual posts
- **Combined Workflow**: Profile → URLs → Text extraction in one command
- **Smart Detection**: Uses `tabindex="-1"` to identify main tweet content
- **Rate Limiting**: Built-in delays to avoid detection
- **Organized Output**: All files saved to `./output` directory
- **Configurable**: Easy-to-modify constants for different use cases

## 📋 Prerequisites

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Chrome with Remote Debugging
```bash
# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --no-first-run --no-default-browser-check --user-data-dir=$(mktemp -d -t 'chrome-remote_data_dir')


# Windows
"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222

# Linux
google-chrome --remote-debugging-port=9222
```

### 3. Get WebSocket URL
1. Open Chrome and go to `chrome://inspect`
2. Click on "Open a dedicated DevTools for Node"
3. Copy the WebSocket URL (looks like `ws://127.0.0.1:9222/devtools/browser/...`)
4. Update the `BROWSER_WS_ENDPOINT` constant in `src/index.ts`

** MacOs command will jsut print the ws address.

## 🎯 Use Cases

### 1. Combined Workflow (Recommended)
Get the first 5 posts from a profile and extract their text content.

```bash
npm run workflow https://twitter.com/username workflow
```

**What it does:**
- Scrapes the profile for post URLs
- Visits each post and extracts clean text
- Saves results to `./output/profile_posts_text_[timestamp].txt`

**Example output:**
```
🐦 COMBINED WORKFLOW: Profile → URLs → Text Extraction
📋 Target Profile: https://twitter.com/elonmusk

🔄 STEP 1: Getting post URLs from profile...
✅ Found 5 post URLs

🔄 STEP 2: Extracting text from each post...
📝 Processing post 1/5: https://twitter.com/elonmusk/status/1234567890
✅ Extracted text (150 chars): This is the first tweet content...

✅ WORKFLOW COMPLETE: Successfully processed 5 posts
```

### 2. Profile URL Extraction
Get only the URLs of posts from a profile (without extracting text).

```bash
npm run profile https://twitter.com/username profile
```

**What it does:**
- Scrapes the profile for post URLs
- Saves URLs to `./output/profile_post_urls_[timestamp].txt`

### 3. Individual Post Analysis
Extract text content from a specific post.

```bash
npm run post https://twitter.com/username/status/1234567890 post
```

**What it does:**
- Visits the specific post URL
- Extracts clean text using `tabindex="-1"` detection
- Saves text to `./output/tweet_text_[timestamp].txt`

## ⚙️ Configuration

All settings are easily configurable at the top of `src/index.ts`:

```typescript
// Scraping Settings
const DEFAULT_POSTS_TO_SCRAPE = 5;        // Posts to get in workflow
const DEFAULT_PROFILE_POSTS = 10;          // Posts to get in profile mode

// Timing Settings (in milliseconds)
const MIN_DELAY = 1000;                   // Minimum delay between requests
const MAX_DELAY = 3000;                   // Maximum delay between requests
const PAGE_LOAD_TIMEOUT = 30000;          // Page load timeout
const SELECTOR_TIMEOUT = 10000;           // Selector wait timeout

// Browser Settings
const BROWSER_WS_ENDPOINT = 'ws://...';   // Chrome WebSocket endpoint
const USER_AGENT = 'Mozilla/5.0...';      // Browser user agent
const VIEWPORT_WIDTH = 1280;              // Browser width
const VIEWPORT_HEIGHT = 720;              // Browser height

// File Output Settings
const OUTPUT_DIR = './output';             // Output directory
```

## 📁 Output Structure

All files are saved to the `./output` directory:

```
output/
├── profile_posts_text_2024-01-15T10-30-45-123Z.txt
├── profile_post_urls_2024-01-15T10-30-45-123Z.txt
└── tweet_text_2024-01-15T10-30-45-123Z.txt
```

### File Formats

**profile_posts_text_[timestamp].txt:**
```
=== POST 1 ===
URL: https://twitter.com/username/status/1234567890
TEXT: This is the tweet content...

=== POST 2 ===
URL: https://twitter.com/username/status/1234567891
TEXT: This is another tweet content...
```

**profile_post_urls_[timestamp].txt:**
```
https://twitter.com/username/status/1234567890
https://twitter.com/username/status/1234567891
https://twitter.com/username/status/1234567892
```

**tweet_text_[timestamp].txt:**
```
This is the clean tweet text content without any HTML markup.
```

## 🔧 Advanced Usage

### Custom Number of Posts
You can modify the constants to change the number of posts scraped:

```typescript
const DEFAULT_POSTS_TO_SCRAPE = 10;  // Get 10 posts instead of 5
```

### Adjust Timing
For slower/faster connections or to be more/less aggressive:

```typescript
const MIN_DELAY = 2000;  // More conservative (2 seconds)
const MAX_DELAY = 5000;  // More conservative (5 seconds)
```

### Change Output Directory
```typescript
const OUTPUT_DIR = './my_custom_output';  // Custom output directory
```

## 🛠️ Troubleshooting

### Chrome Connection Issues
- Make sure Chrome is running with `--remote-debugging-port=9222`
- Verify the WebSocket URL in `BROWSER_WS_ENDPOINT`
- Check that the port isn't blocked by firewall

### No Posts Found
- The profile might be private or have no posts
- Try increasing `DEFAULT_PROFILE_POSTS` to scroll more
- Check if the profile URL is correct

### Text Extraction Issues
- The post might be a retweet or quote tweet
- The `tabindex="-1"` detection might need adjustment
- Try the individual post mode to debug specific posts

### Rate Limiting
- Increase delays if you're getting blocked
- Use `MIN_DELAY = 3000` and `MAX_DELAY = 7000` for more conservative scraping
- Consider using a VPN if needed

## 📝 Examples

### Basic Workflow
```bash
# Get 5 posts from Elon Musk's profile
npm run workflow https://twitter.com/elonmusk workflow
```

### Profile Analysis
```bash
# Get 10 post URLs from a profile
npm run profile https://twitter.com/username profile
```

### Single Post Analysis
```bash
# Extract text from a specific post
npm run post https://twitter.com/username/status/1234567890 post
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## ⚠️ Disclaimer

This tool is for educational and research purposes only. Please respect Twitter's Terms of Service and rate limits. Use responsibly and ethically. 