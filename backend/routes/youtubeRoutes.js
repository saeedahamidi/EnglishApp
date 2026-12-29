const express = require('express');
const axios = require('axios');
const { exec } = require('child_process');
const util = require('util');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const execPromise = util.promisify(exec);


// ========== تابع استخراج ویدیو از پلی‌لیست واقعی ==========
async function extractRealPlaylistVideos(playlistId) {
  console.log(`📚 Extracting REAL videos from YouTube playlist: ${playlistId}`);
  
  // روش 1: استفاده از Invidious API
  try {
    const invidiousUrl = `https://inv.tux.pizza/api/v1/playlists/${playlistId}`;
    console.log(`🌐 Fetching from Invidious: ${invidiousUrl}`);
    
    const response = await axios.get(invidiousUrl, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    
    if (response.data && response.data.videos && response.data.videos.length > 0) {
      const videos = response.data.videos.map(video => ({
        id: video.videoId,
        title: video.title,
        description: video.description || '',
        duration: video.lengthSeconds ? formatDuration(parseInt(video.lengthSeconds)) : 'N/A',
        channel: video.author || 'YouTube Channel',
        thumbnail: `https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${video.videoId}`,
        embedUrl: `https://www.youtube.com/embed/${video.videoId}`,
        views: video.viewCount ? formatViews(video.viewCount) : 'N/A',
        position: (video.index || 0) + 1
      }));
      
      console.log(`✅ Extracted ${videos.length} REAL videos from playlist via Invidious`);
      return videos;
    }
  } catch (invidiousError) {
    console.log('⚠️ Invidious API failed:', invidiousError.message);
  }
  
  // روش 2: استفاده از RSS feed
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;
    const response = await axios.get(rssUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    
    const xml = response.data;
    const videoMatches = xml.match(/<video:videoId>(.*?)<\/video:videoId>/g);
    const titleMatches = xml.match(/<title>(.*?)<\/title>/g);
    const authorMatches = xml.match(/<author>(.*?)<\/author>/g);
    
    if (videoMatches && videoMatches.length > 0) {
      const videos = [];
      for (let i = 0; i < videoMatches.length; i++) {
        const videoId = videoMatches[i].replace(/<\/?video:videoId>/g, '');
        let title = `Video ${i + 1}`;
        if (titleMatches && titleMatches[i + 1]) {
          title = titleMatches[i + 1].replace(/<\/?title>/g, '');
        }
        let channel = 'YouTube Channel';
        if (authorMatches && authorMatches[0]) {
          channel = authorMatches[0].replace(/<\/?author>/g, '');
        }
        
        videos.push({
          id: videoId,
          title: title,
          description: '',
          duration: 'N/A',
          channel: channel,
          thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
          views: 'N/A',
          position: i + 1
        });
      }
      
      if (videos.length > 0) {
        console.log(`✅ Extracted ${videos.length} REAL videos from playlist via RSS`);
        return videos;
      }
    }
  } catch (rssError) {
    console.log('⚠️ RSS feed failed:', rssError.message);
  }
  
  throw new Error(`Unable to extract videos from playlist. Make sure you entered a valid YouTube PLAYLIST URL (should contain 'list=' parameter).`);
}

// ========== تابع استخراج اطلاعات یک ویدیوی تکی ==========
async function extractSingleVideoInfo(videoId, videoUrl) {
  console.log(`📹 Extracting single video info: ${videoId}`);
  
  try {
    // استفاده از Invidious برای اطلاعات ویدیو
    const invidiousUrl = `https://inv.tux.pizza/api/v1/videos/${videoId}`;
    const response = await axios.get(invidiousUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    
    if (response.data) {
      return [{
        id: videoId,
        title: response.data.title || 'Video',
        description: response.data.description || '',
        duration: response.data.lengthSeconds ? formatDuration(parseInt(response.data.lengthSeconds)) : 'N/A',
        channel: response.data.author || 'YouTube Channel',
        thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
        url: videoUrl,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        views: response.data.viewCount ? formatViews(response.data.viewCount) : 'N/A',
        position: 1
      }];
    }
  } catch (error) {
    console.log('⚠️ Failed to get video info:', error.message);
  }
  
  // اطلاعات پایه ویدیو
  return [{
    id: videoId,
    title: 'YouTube Video',
    description: '',
    duration: 'N/A',
    channel: 'YouTube',
    thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
    url: videoUrl,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    views: 'N/A',
    position: 1
  }];
}

// ========== پردازش لینک (هم پلی‌لیست و هم ویدیو) ==========
router.post('/process-playlist', async (req, res) => {
  try {
    const { playlistUrl } = req.body;
    
    if (!playlistUrl || playlistUrl.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'URL is required'
      });
    }

    console.log(`📚 Processing URL: ${playlistUrl}`);

    // بررسی آیا لینک شامل پارامتر list= است (پلی‌لیست)
    const hasListParam = playlistUrl.includes('list=');
    
    // استخراج Playlist ID
    let playlistId = extractPlaylistId(playlistUrl);
    
    // استخراج Video ID
    const videoId = extractVideoId(playlistUrl);
    
    // اگر لینک پلی‌لیست است (دارای list=)
    if (hasListParam && playlistId) {
      console.log(`✅ This is a PLAYLIST. ID: ${playlistId}`);
      
      try {
        const playlistVideos = await extractRealPlaylistVideos(playlistId);
        
        if (!playlistVideos || playlistVideos.length === 0) {
          return res.status(404).json({
            success: false,
            message: 'No videos found in this playlist. The playlist might be empty, private, or deleted.'
          });
        }
        
        console.log(`✅ Extracted ${playlistVideos.length} videos from playlist`);
        
        return res.json({
          success: true,
          type: 'playlist',
          playlistId: playlistId,
          videos: playlistVideos,
          totalVideos: playlistVideos.length,
          message: `Successfully extracted ${playlistVideos.length} videos from playlist`
        });
        
      } catch (error) {
        console.error('❌ Playlist extraction error:', error);
        return res.status(500).json({
          success: false,
          message: error.message || 'Failed to extract videos from playlist'
        });
      }
    }
    
    // اگر لینک ویدیوی تکی است
    else if (videoId) {
      console.log(`✅ This is a SINGLE VIDEO. ID: ${videoId}`);
      
      const videoInfo = await extractSingleVideoInfo(videoId, playlistUrl);
      
      return res.json({
        success: true,
        type: 'video',
        videos: videoInfo,
        totalVideos: 1,
        message: `Successfully added video`
      });
    }
    
    // اگر نه پلی‌لیست است و نه ویدیو
    else {
      return res.status(400).json({
        success: false,
        message: 'Invalid YouTube URL. Please enter a valid YouTube video or playlist URL.'
      });
    }

  } catch (error) {
    console.error('❌ Processing error:', error);
    
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process URL',
      videos: [],
      totalVideos: 0
    });
  }
});

// توابع کمکی
function extractPlaylistId(url) {
  if (!url) return null;
  
  const patterns = [
    /[&?]list=([^&]+)/,
    /youtube\.com\/playlist\?list=([^&]+)/,
    /youtu\.be\/[^?]+\?list=([^&]+)/,
    /youtube\.com\/embed\/videoseries\?list=([^&]+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1].split('&')[0];
    }
  }
  
  return null;
}

function extractVideoId(url) {
  if (!url) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /youtube\.com\/v\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/
  ];
  
  for (let pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1].split('&')[0];
    }
  }
  return null;
}

// مسیر yt-dlp.exe
const YTDLP_PATH = path.join(__dirname, '..', 'yt-dlp.exe');

// بررسی وجود فایل yt-dlp.exe
if (!fs.existsSync(YTDLP_PATH)) {
  console.error(`❌ yt-dlp.exe not found at: ${YTDLP_PATH}`);
}

// توابع کمکی
function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return 'N/A';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function formatViews(views) {
  if (!views) return 'N/A';
  if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
  if (views >= 1000) return `${Math.floor(views / 1000)}K views`;
  return `${views} views`;
}

// جستجو با yt-dlp.exe
async function searchWithYtDlp(query, maxResults) {
  console.log(`🔍 Searching with yt-dlp: ${query}`);
  
  if (!fs.existsSync(YTDLP_PATH)) {
    return { success: false, videos: [], error: 'yt-dlp.exe not found. Please download it from GitHub.' };
  }
  
  try {
    const searchQuery = encodeURIComponent(query);
    const command = `"${YTDLP_PATH}" --flat-playlist --dump-json --max-downloads ${maxResults} "ytsearch${maxResults}:${searchQuery}"`;
    
    console.log(`🖥️ Searching YouTube...`);
    
    const { stdout, stderr } = await execPromise(command, {
      maxBuffer: 10 * 1024 * 1024,
      timeout: 60000
    });
    
    if (stderr && !stderr.includes('WARNING')) {
      console.log('⚠️ yt-dlp stderr:', stderr);
    }
    
    const lines = stdout.trim().split('\n').filter(line => line.trim());
    const videos = [];
    
    for (const line of lines) {
      try {
        const videoInfo = JSON.parse(line);
        const videoId = videoInfo.id;
        
        videos.push({
          id: videoId,
          title: videoInfo.title || 'Untitled',
          description: videoInfo.description || '',
          duration: videoInfo.duration ? formatDuration(videoInfo.duration) : 'N/A',
          channel: videoInfo.channel || videoInfo.uploader || 'YouTube Channel',
          thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
          views: videoInfo.view_count ? formatViews(videoInfo.view_count) : 'N/A'
        });
      } catch (e) {
        console.error('Error parsing video:', e);
      }
    }
    
    console.log(`✅ Found ${videos.length} videos`);
    return { success: true, videos };
    
  } catch (error) {
    console.error('❌ yt-dlp search error:', error.message);
    return { success: false, videos: [], error: error.message };
  }
}

// ========== مسیر جستجو ==========
router.post('/search-english', async (req, res) => {
  try {
    const { query, maxResults = 20 } = req.body;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
        results: [],
        total: 0
      });
    }

    console.log(`🎬 Searching: ${query}`);
    const result = await searchWithYtDlp(query, maxResults);
    
    if (!result.success || result.videos.length === 0) {
      return res.status(503).json({
        success: false,
        message: result.error || 'No videos found. Please try a different search term.',
        results: [],
        total: 0
      });
    }
    
    res.json({
      success: true,
      results: result.videos,
      total: result.videos.length,
      source: 'yt-dlp'
    });
    
  } catch (error) {
    console.error('❌ Search error:', error);
    res.status(503).json({
      success: false,
      message: error.message,
      results: [],
      total: 0
    });
  }
});

// ========== مسیر ویدیوهای پیشنهادی ==========
router.get('/recommended', async (req, res) => {
  try {
    const result = await searchWithYtDlp('English learning conversation', 12);
    
    if (!result.success || result.videos.length === 0) {
      return res.status(503).json({
        success: false,
        message: result.error || 'Unable to fetch recommended videos',
        videos: [],
        total: 0
      });
    }
    
    res.json({
      success: true,
      videos: result.videos,
      total: result.videos.length,
      source: 'yt-dlp'
    });
    
  } catch (error) {
    console.error('❌ Recommended error:', error);
    res.status(503).json({
      success: false,
      message: error.message,
      videos: [],
      total: 0
    });
  }
});

// ========== مسیر سلامت ==========
router.get('/health', (req, res) => {
  const exists = fs.existsSync(YTDLP_PATH);
  res.json({
    success: true,
    message: 'YouTube routes are working with yt-dlp',
    ytDlpExists: exists,
    ytDlpPath: YTDLP_PATH,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;









