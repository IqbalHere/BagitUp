# BagitUp Hero Video — TODO

This directory should contain the hero background video used on the landing/hero page.

## Required Files

| File | Description | Max Size |
|------|-------------|----------|
| `hero.mp4` | Primary video (H.264) | < 5 MB |
| `hero.webm` | WebM version (VP9) | < 4 MB |
| `hero-poster.jpg` | Poster/fallback image | < 200 KB |

## Sourcing the Video

**Option A — Pexels (Recommended, free)**

1. Visit https://www.pexels.com/videos/ and search for "travel aerial city"
2. Download an HD clip (≤ 1080p, 30fps)
3. Compress with ffmpeg:

```bash
# MP4 (H.264)
ffmpeg -i input.mp4 \
  -vf scale=1920:-2 \
  -c:v libx264 -crf 28 -preset slow \
  -an \
  -movflags +faststart \
  hero.mp4

# WebM (VP9)
ffmpeg -i input.mp4 \
  -vf scale=1920:-2 \
  -c:v libvpx-vp9 -crf 35 -b:v 0 \
  -an \
  hero.webm

# Poster (first frame)
ffmpeg -i hero.mp4 -vframes 1 -q:v 2 hero-poster.jpg
```

**Option B — Free stock sites**
- https://coverr.co (free travel videos)
- https://pixabay.com/videos/ (search "travel landscape")
- https://www.videvo.net/ (free tier)

## Attribution

If using Pexels, include photographer credit. The component automatically
shows credits if a `credit` prop is passed.

## Notes

- Video is muted, autoplay, loop, playsInline — no audio needed
- Automatically disabled when `prefers-reduced-motion: reduce` or on slow connections
- On mobile data-saver, shows the poster image instead
- Keep the video under 5 MB for fast LCP
