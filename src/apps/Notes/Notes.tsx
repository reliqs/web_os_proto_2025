import React, { useState, useEffect } from 'react';
import { useNotificationStore } from '../../stores/notificationStore';
import { Plus, Trash2, Search, Save, StickyNote } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<{ title: string; content: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  const addNotification = useNotificationStore((state) => state.addNotification);

  // Load notes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('webos-notes');
    if (saved) {
      const parsed = JSON.parse(saved);
      setNotes(parsed.map((n: any) => ({
        ...n,
        createdAt: new Date(n.createdAt),
        updatedAt: new Date(n.updatedAt),
      })));
    } else {
      // Create a welcome note
      const welcomeNote: Note = {
        id: 'welcome',
        title: 'Welcome to Notes',
        content: 'This is your notes app! Create, edit, and organize your notes.\n\nFeatures:\n- Auto-save to localStorage\n- Search notes\n- Delete notes\n- Persistent across sessions',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setNotes([welcomeNote]);
      localStorage.setItem('webos-notes', JSON.stringify([welcomeNote]));
      setSelectedNoteId('welcome');
    }
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('webos-notes', JSON.stringify(notes));
    }
  }, [notes]);

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  useEffect(() => {
    if (selectedNote && !editingNote) {
      setEditingNote({ title: selectedNote.title, content: selectedNote.content });
    }
  }, [selectedNote]);

  useEffect(() => {
    if (editingNote && selectedNote) {
      setHasChanges(
        editingNote.title !== selectedNote.title || editingNote.content !== selectedNote.content
      );
    }
  }, [editingNote, selectedNote]);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: 'New Note',
      content: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
    setEditingNote({ title: newNote.title, content: newNote.content });
  };

  const handleSaveNote = () => {
    if (!editingNote || !selectedNoteId) return;

    setNotes(notes.map((n) =>
      n.id === selectedNoteId
        ? { ...n, ...editingNote, updatedAt: new Date() }
        : n
    ));
    setHasChanges(false);
    addNotification({
      title: 'Note Saved',
      message: `"${editingNote.title}" has been saved`,
      type: 'success',
      duration: 2000,
    });
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (selectedNoteId === id) {
      setSelectedNoteId(notes.length > 1 ? notes[0].id : null);
      setEditingNote(null);
    }
    addNotification({
      title: 'Note Deleted',
      message: 'Note has been deleted',
      type: 'success',
      duration: 2000,
    });
  };

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSaveNote();
    }
  };

  return (
    <div className="flex h-full bg-theme-background overflow-hidden">
      {/* Sidebar */}
      <div className="w-48 md:w-64 border-r border-theme-border flex flex-col flex-shrink-0">
        <div className="p-2 md:p-3 border-b border-theme-border">
          <button
            onClick={handleCreateNote}
            className="w-full px-2 md:px-3 py-2 bg-theme-primary hover:bg-theme-secondary rounded flex items-center justify-center gap-2 text-xs md:text-sm font-medium transition-colors"
          >
            <Plus size={14} className="md:w-4 md:h-4" />
            <span className="hidden sm:inline">New Note</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>

        <div className="p-2 md:p-3 border-b border-theme-border">
          <div className="relative">
            <Search size={14} className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 text-theme-text-secondary md:w-4 md:h-4" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-7 md:pl-9 pr-2 md:pr-3 py-1.5 bg-theme-surface border border-theme-border rounded text-xs md:text-sm text-theme-text placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <div className="p-2 md:p-4 text-center text-theme-text-secondary text-xs md:text-sm">No notes found</div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => {
                  setSelectedNoteId(note.id);
                  setEditingNote({ title: note.title, content: note.content });
                }}
                className={`p-2 md:p-3 border-b border-theme-border cursor-pointer hover:bg-theme-surface transition-colors ${
                  selectedNoteId === note.id ? 'bg-theme-surface' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-1 md:gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs md:text-sm font-medium text-theme-text truncate">{note.title}</h4>
                    <p className="text-xs text-theme-text-secondary line-clamp-2 mt-0.5 md:mt-1 hidden sm:block">{note.content}</p>
                    <p className="text-xs text-theme-text-secondary mt-0.5 md:mt-1">
                      {note.updatedAt.toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNote(note.id);
                    }}
                    className="p-1 hover:bg-red-600 rounded transition-colors flex-shrink-0"
                    title="Delete note"
                  >
                    <Trash2 size={12} className="text-theme-text-secondary hover:text-white md:w-3.5 md:h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedNote && editingNote ? (
          <>
            <div className="p-2 md:p-4 border-b border-theme-border flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <StickyNote size={18} className="text-yellow-500 flex-shrink-0 md:w-5 md:h-5" />
                <input
                  type="text"
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  onKeyDown={handleKeyDown}
                  className="flex-1 min-w-0 bg-transparent text-base md:text-lg font-medium text-theme-text focus:outline-none"
                  placeholder="Note title"
                />
                {hasChanges && <span className="text-xs text-yellow-500 flex-shrink-0">● Unsaved</span>}
              </div>
              <button
                onClick={handleSaveNote}
                disabled={!hasChanges}
                className="px-2 md:px-3 py-1.5 bg-theme-primary hover:bg-theme-secondary disabled:bg-theme-border disabled:cursor-not-allowed rounded flex items-center gap-2 text-xs md:text-sm transition-colors flex-shrink-0"
                title="Save (Ctrl+S)"
              >
                <Save size={14} className="md:w-4 md:h-4" />
                <span className="hidden sm:inline">Save</span>
              </button>
            </div>

            <textarea
              value={editingNote.content}
              onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
              onKeyDown={handleKeyDown}
              placeholder="Start writing..."
              className="flex-1 p-2 md:p-4 bg-theme-background text-theme-text text-sm md:text-base resize-none focus:outline-none"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-theme-text-secondary">
            <div className="text-center px-4">
              <StickyNote size={36} className="mx-auto mb-3 opacity-50 md:w-12 md:h-12" />
              <p className="text-sm md:text-base">Select a note or create a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notes;
