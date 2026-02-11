from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import sqlite3
from datetime import datetime
import json

app = FastAPI(title="Notes API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_NAME = "notes.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            category TEXT,
            tags TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

init_db()

class Note(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    tags: Optional[List[str]] = []

class NoteResponse(Note):
    id: int
    created_at: str
    updated_at: str

def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

@app.get("/")
def root():
    return {"message": "Notes API is running", "version": "1.0.0"}

@app.get("/api/notes", response_model=List[NoteResponse])
def get_all_notes(category: Optional[str] = None, search: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()

    query = "SELECT * FROM notes"
    params = []

    if category:
        query += " WHERE category = ?"
        params.append(category)

    if search:
        if category:
            query += " AND (title LIKE ? OR content LIKE ?)"
        else:
            query += " WHERE (title LIKE ? OR content LIKE ?)"
        search_param = f"%{search}%"
        params.extend([search_param, search_param])

    query += " ORDER BY updated_at DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    notes = []
    for row in rows:
        note = dict(row)
        note['tags'] = json.loads(note['tags']) if note['tags'] else []
        notes.append(note)

    return notes

@app.get("/api/notes/{note_id}", response_model=NoteResponse)
def get_note(note_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Note not found")

    note = dict(row)
    note['tags'] = json.loads(note['tags']) if note['tags'] else []
    return note

@app.post("/api/notes", response_model=NoteResponse, status_code=201)
def create_note(note: Note):
    conn = get_db()
    cursor = conn.cursor()

    now = datetime.now().isoformat()
    tags_json = json.dumps(note.tags)

    cursor.execute('''
        INSERT INTO notes (title, content, category, tags, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (note.title, note.content, note.category, tags_json, now, now))

    note_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return get_note(note_id)

@app.put("/api/notes/{note_id}", response_model=NoteResponse)
def update_note(note_id: int, note: Note):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM notes WHERE id = ?", (note_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Note not found")

    now = datetime.now().isoformat()
    tags_json = json.dumps(note.tags)

    cursor.execute('''
        UPDATE notes 
        SET title = ?, content = ?, category = ?, tags = ?, updated_at = ?
        WHERE id = ?
    ''', (note.title, note.content, note.category, tags_json, now, note_id))

    conn.commit()
    conn.close()

    return get_note(note_id)

@app.delete("/api/notes/{note_id}", status_code=204)
def delete_note(note_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM notes WHERE id = ?", (note_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Note not found")

    cursor.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    conn.commit()
    conn.close()

    return None

@app.get("/api/categories")
def get_categories():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT category FROM notes WHERE category IS NOT NULL")
    rows = cursor.fetchall()
    conn.close()

    categories = [row[0] for row in rows]
    return {"categories": categories}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
