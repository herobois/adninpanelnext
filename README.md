# TikTok Admin Panel

A modern admin dashboard for downloading TikTok videos (no watermark) and uploading them to your own TikTok account.

## Features

- 🎬 Download TikTok videos in original quality (no watermark)
- 📤 Upload videos to your own TikTok account
- 🎨 Modern, responsive UI built with Next.js + Tailwind CSS
- 🔒 Uses your session cookies (no API keys needed)
- ⚡ Real-time progress tracking

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Ensure Python Environment is Ready

The admin panel calls the Python scripts in the parent directory. Make sure:

```bash
cd ..
# Your .venv should already exist with these packages:
# - playwright
# - requests
# If not, install them:
.venv/bin/pip install playwright requests
.venv/bin/python -m playwright install chromium
```

### 3. Verify Cookies

Make sure `../cookies.json` exists with your fresh TikTok session cookies.

## Running the App

### Development Mode

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## How It Works

### Download Flow

1. User pastes a TikTok URL in the web interface
2. Next.js API route (`/api/download`) calls `tiktok_downloader.py`
3. Python script uses Playwright to:
   - Load the video page with your cookies
   - Extract video metadata from `__UNIVERSAL_DATA_FOR_REHYDRATION__`
   - Download the highest quality no-watermark URL
4. Video is saved to the parent directory
5. Frontend displays download status + metadata

### Upload Flow

1. User clicks "Upload to My TikTok" on a downloaded video
2. Next.js API route (`/api/upload`) calls `tiktok_uploader.py`
3. Python script uses Playwright to:
   - Open TikTok Creator Center with your cookies
   - Upload the video file
   - Fill in caption (if provided)
   - Click "Post" button (after 10-second preview)
4. Frontend displays upload status

## Project Structure

```
tiktok-admin/
├── app/
│   ├── api/
│   │   ├── download/route.ts    # Backend: runs Python downloader
│   │   └── upload/route.ts      # Backend: runs Python uploader
│   ├── page.tsx                 # Frontend: main UI
│   ├── layout.tsx               # App layout
│   └── globals.css              # Global styles
├── public/                      # Static assets
└── package.json

Parent directory (../)
├── tiktok_downloader.py         # Python: downloads videos
├── tiktok_uploader.py           # Python: uploads to TikTok
├── cookies.json                 # Your TikTok session cookies
└── .venv/                       # Python virtual environment
```

## Troubleshooting

### "Could not find Python script"

Make sure the scripts are in the parent directory:
- `../tiktok_downloader.py`
- `../tiktok_uploader.py`
- `../cookies.json`

### "HTTP 403" when downloading

Your cookies may have expired. Update `../cookies.json` with fresh cookies from your browser:

1. Open TikTok in Chrome
2. Press F12 → Application → Cookies → tiktok.com
3. Copy `sessionid`, `msToken`, `s_v_web_id`, etc.
4. Update `cookies.json`

### Upload fails

The uploader opens a visible browser window. Watch for:
- CAPTCHA challenges (solve them manually)
- Login prompts (cookies expired)
- TikTok policy blocks (video flagged)

## Security Notes

- **Never commit `cookies.json`** — it contains your session tokens
- Run this only on your local machine, not on public servers
- Cookies expire every few weeks — refresh them regularly
- The upload script opens a **visible** browser for security (you can review before posting)

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (Node.js)
- **Automation**: Python + Playwright
- **Styling**: Tailwind CSS with gradient theme

## License

MIT
