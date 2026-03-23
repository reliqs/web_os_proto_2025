# Media Files for Web OS

Place your real media files in these folders to make them available in the Web OS.

## Folder Structure

```
public/media/
├── music/      - Place your MP3/audio files here
├── videos/     - Place your MP4/video files here
└── images/     - Place your JPG/PNG/image files here
```

## How to Add Your Files

### Step 1: Copy your files
Copy your actual media files into the appropriate folders:
- **Music**: `public/media/music/your-song.mp3`
- **Videos**: `public/media/videos/your-video.mp4`
- **Images**: `public/media/images/your-photo.jpg`

### Step 2: Update the database initialization
Edit `/src/lib/fileSystemDB.ts` in the `initializeDefaultStructure()` function.

Add entries like this:

```typescript
// For an MP3 file named "my-song.mp3"
await db.add('files', {
  id: 'my-song-id',                    // Unique ID
  name: 'my-song.mp3',                 // Exact filename
  type: 'file',
  path: '/Music/my-song.mp3',
  parentId: 'music',
  content: '/media/music/my-song.mp3', // Path in public folder
  mimeType: 'audio/mpeg',
  size: 3500000,                       // Approximate file size
  createdAt: now,
  modifiedAt: now,
  icon: '🎵',
});

// For an MP4 file named "my-video.mp4"
await db.add('files', {
  id: 'my-video-id',
  name: 'my-video.mp4',
  type: 'file',
  path: '/Videos/my-video.mp4',
  parentId: 'videos',
  content: '/media/videos/my-video.mp4',
  mimeType: 'video/mp4',
  size: 10000000,
  createdAt: now,
  modifiedAt: now,
  icon: '🎬',
});

// For a JPG file named "my-photo.jpg"
await db.add('files', {
  id: 'my-photo-id',
  name: 'my-photo.jpg',
  type: 'file',
  path: '/Pictures/my-photo.jpg',
  parentId: 'pictures',
  content: '/media/images/my-photo.jpg',
  mimeType: 'image/jpeg',
  size: 500000,
  createdAt: now,
  modifiedAt: now,
  icon: '🖼️',
});
```

### Step 3: Clear the database and reload
1. Open browser DevTools (F12)
2. Go to Application → IndexedDB
3. Delete "WebOSFileSystem"
4. Refresh the page
5. Your files will now appear in the Web OS!

## Supported File Types

### Audio
- `.mp3` → `audio/mpeg`
- `.wav` → `audio/wav`
- `.ogg` → `audio/ogg`

### Video
- `.mp4` → `video/mp4`
- `.webm` → `video/webm`
- `.ogg` → `video/ogg`

### Images
- `.jpg`, `.jpeg` → `image/jpeg`
- `.png` → `image/png`
- `.gif` → `image/gif`
- `.webp` → `image/webp`

## Notes
- Files in the `public` folder are served statically by Vite
- The `content` field should be the URL path starting with `/media/`
- The actual file must exist in the `public/media/` folder
- File sizes are approximate and used for display only
