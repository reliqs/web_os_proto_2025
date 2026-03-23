#!/usr/bin/env node

/**
 * This script scans the public/media folder and generates
 * database initialization code for all media files found.
 *
 * Usage: node scripts/generate-media-entries.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mediaDir = path.join(__dirname, '../public/media');

const mimeTypes = {
  // Audio
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  // Video
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  // Images
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
};

const parentIds = {
  music: 'music',
  videos: 'videos',
  images: 'pictures',
};

const icons = {
  music: '🎵',
  videos: '🎬',
  images: '🖼️',
};

const folders = ['music', 'videos', 'images'];

console.log('// Generated media file entries\n');

folders.forEach(folder => {
  const folderPath = path.join(mediaDir, folder);

  if (!fs.existsSync(folderPath)) {
    console.log(`// ${folder} folder not found`);
    return;
  }

  const files = fs.readdirSync(folderPath).filter(file => {
    const ext = path.extname(file).toLowerCase();
    return mimeTypes[ext] !== undefined;
  });

  if (files.length === 0) {
    console.log(`// No ${folder} files found\n`);
    return;
  }

  console.log(`// ${folder.toUpperCase()} FILES`);
  files.forEach((file, index) => {
    const ext = path.extname(file).toLowerCase();
    const mimeType = mimeTypes[ext];
    const fileName = file;
    const id = `${folder}-${index + 1}`;
    const parentId = parentIds[folder];
    const icon = icons[folder];
    const osPath = `/${folder.charAt(0).toUpperCase() + folder.slice(1)}/${fileName}`;
    const contentPath = `/media/${folder}/${fileName}`;

    // Get file size
    const filePath = path.join(folderPath, file);
    const stats = fs.statSync(filePath);
    const size = stats.size;

    console.log(`await db.add('files', {
  id: '${id}',
  name: '${fileName}',
  type: 'file',
  path: '${osPath}',
  parentId: '${parentId}',
  content: '${contentPath}',
  mimeType: '${mimeType}',
  size: ${size},
  createdAt: now,
  modifiedAt: now,
  icon: '${icon}',
});
`);
  });
});

console.log('\n// Copy the code above and paste it into src/lib/fileSystemDB.ts');
console.log('// in the initializeDefaultStructure() function');
