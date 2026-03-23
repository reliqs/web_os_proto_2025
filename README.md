# Web OS v3

A modern, fully-functional web-based operating system built with React, TypeScript, and cutting-edge web technologies.

Demo -> [Web OS](https://reesebowes.com/web-os/)

## Features

### Core System
- **Desktop Environment** - Complete desktop with customizable wallpaper and drag-drop file uploads
- **Window Management** - Draggable, resizable windows with minimize/maximize/close controls
- **Window Snapping** - Smart bento grid snapping with 20px threshold
- **Dock/Taskbar** - Bottom dock displaying running apps, system tray (volume, wifi, battery), and live clock
- **Start Menu** - Application launcher with search functionality and category organization
- **Notifications** - Toast notification system with auto-dismiss timers
- **Theme System** - 9 built-in themes with live switching
- **Context Menus** - Right-click "Open With" menu for file associations

### File System
- **Persistent Storage** - IndexedDB-based file system that survives page refresh
- **File Operations** - Create, delete, rename, and move files and folders
- **File Associations** - Automatic app selection based on MIME types
- **Drag & Drop Upload** - Drop files from your computer onto the desktop
- **File Explorer** - Grid and list views with breadcrumb navigation
- **Media Support** - Bundle MP3, MP4, and image files into the OS

### Applications

**Productivity**
- **File Explorer** - Full-featured file browser with create/delete/rename operations
- **Text Editor** - Simple text editing with save functionality and Ctrl+S support
- **Notes** - Note-taking app with localStorage persistence and search
- **Code Editor** - Monaco editor with syntax highlighting for 20+ languages
- **Calendar** - Event scheduling with date selection, time picker, color coding, and localStorage persistence

**Development**
- **Terminal** - Command-line interface with file system navigation (ls, cd, pwd, cat, mkdir, rm, echo, date, whoami, help)
- **Code Editor** - Full IDE experience with Monaco, language auto-detection, and live editing

**Media**
- **Image Viewer** - View images with zoom, rotation, and fit-to-window controls
- **Audio Player** - MP3 playback with real-time FFT frequency visualizer
- **Video Player** - MP4 playback with standard controls and fullscreen support
- **Browser** - Web browser for viewing HTML files and browsing websites

**Utilities**
- **Calculator** - Full calculator with all basic operations (add, subtract, multiply, divide)
- **Settings** - System configuration including themes, wallpapers, and database reset
- **Paint** - Drawing application with pencil, eraser, shapes (line, rectangle, circle), colors, undo/redo, and export

## Tech Stack

- **React 18.3.1** - UI library (downgraded from 19 for react-draggable compatibility)
- **TypeScript** - Type safety throughout the codebase
- **Vite** - Build tool and development server
- **Tailwind CSS v3** - Utility-first styling
- **Zustand** - Lightweight state management
- **IDB** - IndexedDB wrapper for persistent storage
- **Monaco Editor** - VS Code's editor for the Code Editor app
- **Framer Motion** - Animations
- **Lucide React** - Icon library
- **React Draggable** - Window dragging functionality
- **date-fns** - Date formatting utilities

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd web-os-v3

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

## Usage

### Opening Applications
1. Click the "Start" button in the taskbar
2. Browse or search for applications
3. Click an app to open it in a window

### Window Controls
- **Move** - Drag the title bar
- **Resize** - Drag the bottom-right resize handle
- **Minimize** - Minimize to taskbar
- **Maximize** - Fill screen (minus taskbar height)
- **Close** - Close the window
- **Focus** - Click anywhere on a window to bring it to front

### File Management
1. Open File Explorer from the Start menu
2. Navigate using breadcrumbs or double-click folders
3. Right-click files to choose "Open With" different apps
4. Create new files with the "New File" button
5. Create folders with the "New Folder" button
6. Rename or move files via the context menu
7. Delete selected files with the Delete button
8. Drag files from your computer to upload them

### Adding Media Files
1. Place your MP3/MP4/image files in `public/media/music/`, `videos/`, or `images/`
2. Run `node scripts/generate-media-entries.js` to generate database code
3. Copy the output and paste into `src/lib/fileSystemDB.ts`
4. Open Settings app and click "Reset File System"
5. Your media files now appear in the OS

## Project Structure

```
web-os-v3/
├── public/
│   └── media/              # Static media files
│       ├── music/          # MP3 audio files
│       ├── videos/         # MP4 video files
│       └── images/         # Image files
├── scripts/
│   └── generate-media-entries.js  # Auto-generate database entries
├── src/
│   ├── apps/               # All applications
│   │   ├── AudioPlayer/
│   │   ├── Browser/
│   │   ├── Calculator/
│   │   ├── Calendar/
│   │   ├── CodeEditor/
│   │   ├── FileExplorer/
│   │   ├── ImageViewer/
│   │   ├── Notes/
│   │   ├── Paint/
│   │   ├── Settings/
│   │   ├── Terminal/
│   │   ├── TextEditor/
│   │   └── VideoPlayer/
│   ├── components/         # Core UI components
│   │   ├── Desktop/
│   │   ├── Dock/
│   │   ├── Window/
│   │   ├── Taskbar/
│   │   ├── StartMenu/
│   │   ├── Notification/
│   │   └── ContextMenu/
│   ├── stores/             # Zustand state stores
│   │   ├── fileSystemStore.ts
│   │   ├── windowStore.ts
│   │   ├── notificationStore.ts
│   │   └── settingsStore.ts
│   ├── lib/                # Core libraries
│   │   └── fileSystemDB.ts # IndexedDB implementation
│   ├── utils/              # Helper functions
│   │   ├── appRegistry.tsx
│   │   ├── fileUtils.ts
│   │   ├── mobileUtils.ts
│   │   └── bentoGrid.ts
│   └── types/              # TypeScript type definitions
│       └── index.ts
└── README.md
```

## Features in Detail

### Window System
- Multiple concurrent windows with independent state
- Z-index management for proper focus handling
- Bento grid snapping with 20px threshold
- Maximize fills screen minus taskbar (48px)
- Windows cascade on open for visibility
- Minimum and maximum size constraints per app

### File System
Default folder structure created on first load:
```
/
├── Desktop/           # Desktop folder
│   ├── index.html     # Sample HTML page
│   └── README.md      # Getting started guide
├── Documents/         # Documents folder
│   ├── Welcome.txt    # Welcome message
│   ├── app.js         # Sample JavaScript
│   └── config.json    # Sample JSON config
├── Pictures/          # Images folder
├── Music/             # Audio files folder
├── Videos/            # Video files folder
└── Downloads/         # Downloads folder
```

All files persist in IndexedDB and survive page refreshes.

### Theme System
9 built-in themes with instant live switching and localStorage persistence:
- **Dark** - Default dark mode with blue accents
- **Light** - Light mode with clean colors
- **Ocean** - Deep ocean blues
- **Sunset** - Warm orange and pink tones
- **Forest** - Natural greens
- **Purple Dream** - Rich purples
- **Rose** - Soft rose tones
- **Midnight** - Deep midnight blues
- **Nord** - Arctic, north-bluish color palette

Themes are applied via CSS custom properties and persist across sessions.

### Security Features
- Browser context menu disabled
- Developer tools keyboard shortcuts blocked (F12, Ctrl+Shift+I, etc.)
- View source disabled (Ctrl+U)
- Right-click only triggers OS context menus

## Development

### Building for Production
```bash
npm run build
```

Output will be in the `dist/` folder.

### Code Quality
- Full TypeScript coverage for type safety
- Zustand for predictable state management
- Proper cleanup of event listeners and timers
- IndexedDB transactions for data integrity

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Requires modern browser with support for:
- IndexedDB
- Web Audio API (for audio visualizer)
- ES2022+ features

## Known Limitations

- Some websites block iframe embedding (affects Browser app)
- Audio visualizer requires user interaction to start (Web Audio API policy)
- File system limited by browser's IndexedDB quota
- Developer tools can still be accessed via browser menu

## Roadmap

### Completed
- [x] Desktop environment with wallpaper
- [x] Window management system with bento grid snapping
- [x] File system with IndexedDB persistence
- [x] File Explorer with CRUD operations and "Open With" context menu
- [x] Text Editor with save functionality and Ctrl+S support
- [x] Code Editor with Monaco, 20+ languages, and auto-detection
- [x] Image Viewer with zoom, rotation, and fit controls
- [x] Audio Player with real-time FFT frequency visualizer
- [x] Video Player with controls and fullscreen
- [x] Web Browser for HTML files and web browsing
- [x] Terminal with file system commands (ls, cd, pwd, cat, mkdir, rm, etc.)
- [x] Settings with theme switching and wallpaper customization
- [x] Notes app with localStorage and search
- [x] Calculator with full operations (add, subtract, multiply, divide, decimal)
- [x] Paint app with drawing tools (pencil, eraser, line, rectangle, circle), colors, undo/redo, and export
- [x] Calendar with event scheduling, color coding, and localStorage persistence
- [x] Context menu system for file operations
- [x] Theme system with 9 built-in themes and CSS custom properties
- [x] Media file bundling system with auto-generation script

### Future Enhancements
- [ ] Multi-desktop/workspace support
- [ ] Keyboard shortcuts system
- [ ] Progressive Web App (PWA) support
- [ ] Mobile responsive design
- [ ] File sharing between users
- [ ] Desktop icons
- [ ] System search
- [ ] App permissions system
- [ ] Plugin/extension system
- [ ] Unit and integration tests

## License

MIT - Feel free to use this project for any purpose.

## Credits

Built with modern web technologies:
- React ecosystem
- TypeScript
- Tailwind CSS
- Monaco Editor (VS Code)
- And many other open-source libraries

---

**Note**: This is a demonstration project showcasing what's possible with modern web technologies. It's a fully functional operating system that runs entirely in the browser.
