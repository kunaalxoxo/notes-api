const API_URL = 'https://notes-api-2x8u.onrender.com/api/notes';
let currentCategory = null;

async function loadNotes() {
    try {
        let url = `${API_URL}/notes`;
        if (currentCategory) {
            url += `?category=${encodeURIComponent(currentCategory)}`;
        }

        const response = await fetch(url);
        const notes = await response.json();

        renderNotes(notes);
        loadCategories();
    } catch (error) {
        console.error('Error loading notes:', error);
    }
}

function renderNotes(notes) {
    const notesList = document.getElementById('notesList');
    const emptyState = document.getElementById('emptyState');

    if (notes.length === 0) {
        notesList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    notesList.style.display = 'grid';
    emptyState.style.display = 'none';

    notesList.innerHTML = notes.map(note => `
        <div class="note-card">
            <h3>${note.title}</h3>
            <div class="note-content">${note.content}</div>
            ${note.category ? `<span class="note-category">${note.category}</span>` : ''}
            ${note.tags && note.tags.length > 0 ? `
                <div class="tags">
                    ${note.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
                </div>
            ` : ''}
            <div class="note-meta">
                <span>${new Date(note.updated_at).toLocaleDateString()}</span>
            </div>
            <div class="note-actions">
                <button class="edit-btn" onclick="editNote(${note.id})">Edit</button>
                <button class="delete-btn" onclick="deleteNote(${note.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();

        const categoriesList = document.getElementById('categoriesList');
        categoriesList.innerHTML = `
            <button onclick="filterByCategory(null)" class="category-btn ${!currentCategory ? 'active' : ''}">
                All Notes
            </button>
            ${data.categories.map(cat => `
                <button onclick="filterByCategory('${cat}')" class="category-btn ${currentCategory === cat ? 'active' : ''}">
                    ${cat}
                </button>
            `).join('')}
        `;
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

function filterByCategory(category) {
    currentCategory = category;
    loadNotes();
}

function showCreateModal() {
    document.getElementById('modalTitle').textContent = 'Create Note';
    document.getElementById('noteForm').reset();
    document.getElementById('noteId').value = '';
    document.getElementById('noteModal').style.display = 'block';
}

async function editNote(id) {
    try {
        const response = await fetch(`${API_URL}/notes/${id}`);
        const note = await response.json();

        document.getElementById('modalTitle').textContent = 'Edit Note';
        document.getElementById('noteId').value = note.id;
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('noteCategory').value = note.category || '';
        document.getElementById('noteTags').value = note.tags ? note.tags.join(', ') : '';
        document.getElementById('noteContent').value = note.content;
        document.getElementById('noteModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading note:', error);
    }
}

async function saveNote(event) {
    event.preventDefault();

    const noteId = document.getElementById('noteId').value;
    const title = document.getElementById('noteTitle').value;
    const category = document.getElementById('noteCategory').value || null;
    const tagsInput = document.getElementById('noteTags').value;
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];
    const content = document.getElementById('noteContent').value;

    const noteData = { title, category, tags, content };

    try {
        if (noteId) {
            await fetch(`${API_URL}/notes/${noteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData)
            });
        } else {
            await fetch(`${API_URL}/notes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData)
            });
        }

        closeModal();
        loadNotes();
    } catch (error) {
        console.error('Error saving note:', error);
    }
}

async function deleteNote(id) {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
        await fetch(`${API_URL}/notes/${id}`, {
            method: 'DELETE'
        });
        loadNotes();
    } catch (error) {
        console.error('Error deleting note:', error);
    }
}

async function searchNotes() {
    const searchTerm = document.getElementById('searchInput').value;

    try {
        let url = `${API_URL}/notes?search=${encodeURIComponent(searchTerm)}`;
        if (currentCategory) {
            url += `&category=${encodeURIComponent(currentCategory)}`;
        }

        const response = await fetch(url);
        const notes = await response.json();
        renderNotes(notes);
    } catch (error) {
        console.error('Error searching notes:', error);
    }
}

function closeModal() {
    document.getElementById('noteModal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('noteModal');
    if (event.target === modal) {
        closeModal();
    }
}

loadNotes();
