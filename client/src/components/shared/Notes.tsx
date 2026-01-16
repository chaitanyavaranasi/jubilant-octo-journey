import React, { useState } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';

export const Notes: React.FC = () => {
  const { campaign, addNote, updateNote, deleteNote } = useCampaign();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '', category: '' });
  const [filter, setFilter] = useState<string>('');

  const handleSubmit = () => {
    if (newNote.title && newNote.content) {
      if (editingId) {
        updateNote(editingId, newNote);
        setEditingId(null);
      } else {
        addNote(newNote);
      }
      setNewNote({ title: '', content: '', category: '' });
      setShowForm(false);
    }
  };

  const handleEdit = (noteId: string) => {
    const note = campaign?.notes.find(n => n.id === noteId);
    if (note) {
      setNewNote({
        title: note.title,
        content: note.content,
        category: note.category || ''
      });
      setEditingId(noteId);
      setShowForm(true);
    }
  };

  const filteredNotes = campaign?.notes.filter(note =>
    !filter || note.category === filter
  ) || [];

  const categories = [...new Set(campaign?.notes.map(n => n.category).filter(Boolean))];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Campaign Notes</h3>
        <button onClick={() => setShowForm(!showForm)} style={styles.addButton}>
          {showForm ? 'Cancel' : 'New Note'}
        </button>
      </div>

      {categories.length > 0 && (
        <div style={styles.filters}>
          <button
            onClick={() => setFilter('')}
            style={{ ...styles.filterButton, ...(filter === '' ? styles.activeFilter : {}) }}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat || '')}
              style={{ ...styles.filterButton, ...(filter === cat ? styles.activeFilter : {}) }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {showForm && (
        <div style={styles.form}>
          <input
            type="text"
            placeholder="Note Title"
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Category (optional)"
            value={newNote.category}
            onChange={(e) => setNewNote({ ...newNote, category: e.target.value })}
            style={styles.input}
          />
          <textarea
            placeholder="Note content..."
            value={newNote.content}
            onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
            style={styles.textarea}
            rows={6}
          />
          <div style={styles.formButtons}>
            <button onClick={handleSubmit} style={styles.submitButton}>
              {editingId ? 'Update' : 'Create'}
            </button>
            <button
              onClick={() => {
                setNewNote({ title: '', content: '', category: '' });
                setEditingId(null);
                setShowForm(false);
              }}
              style={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={styles.notesList}>
        {filteredNotes.map((note) => (
          <div key={note.id} style={styles.noteCard}>
            <div style={styles.noteHeader}>
              <h4 style={styles.noteTitle}>{note.title}</h4>
              {note.category && (
                <span style={styles.noteCategory}>{note.category}</span>
              )}
            </div>
            <div style={styles.noteContent}>
              {note.content}
            </div>
            <div style={styles.noteActions}>
              <button onClick={() => handleEdit(note.id)} style={styles.editButton}>
                Edit
              </button>
              <button onClick={() => deleteNote(note.id)} style={styles.deleteButton}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div style={styles.emptyState}>
          {filter ? 'No notes in this category' : 'No notes yet. Create your first note!'}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: '#2a2a2a',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  title: {
    margin: 0,
    color: '#fff',
    fontSize: '20px'
  },
  addButton: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  filters: {
    display: 'flex',
    gap: '8px',
    marginBottom: '15px',
    flexWrap: 'wrap'
  },
  filterButton: {
    padding: '6px 12px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  activeFilter: {
    background: '#2196F3'
  },
  form: {
    background: '#1a1a1a',
    padding: '15px',
    borderRadius: '4px',
    marginBottom: '15px'
  },
  input: {
    width: '100%',
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    marginBottom: '10px',
    boxSizing: 'border-box'
  },
  textarea: {
    width: '100%',
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    marginBottom: '10px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  formButtons: {
    display: 'flex',
    gap: '10px'
  },
  submitButton: {
    flex: 1,
    padding: '10px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  cancelButton: {
    flex: 1,
    padding: '10px',
    background: '#666',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  notesList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '15px'
  },
  noteCard: {
    background: '#1a1a1a',
    padding: '15px',
    borderRadius: '4px',
    border: '1px solid #333'
  },
  noteHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '10px'
  },
  noteTitle: {
    margin: 0,
    color: '#fff',
    fontSize: '18px'
  },
  noteCategory: {
    background: '#2196F3',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px'
  },
  noteContent: {
    color: '#ccc',
    marginBottom: '15px',
    whiteSpace: 'pre-wrap',
    lineHeight: '1.5'
  },
  noteActions: {
    display: 'flex',
    gap: '8px'
  },
  editButton: {
    flex: 1,
    padding: '8px',
    background: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  deleteButton: {
    flex: 1,
    padding: '8px',
    background: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  emptyState: {
    textAlign: 'center',
    color: '#888',
    padding: '40px'
  }
};
