# Personal Notes API

A full-stack notes application with RESTful API, SQLite database, and a clean web interface.

## Features
- Create, read, update, and delete notes
- Organize notes by categories
- Add tags to notes
- Search functionality
- Filter by category
- Persistent SQLite storage
- RESTful API with FastAPI
- Clean, modern UI

## Tech Stack
- Backend: Python + FastAPI
- Database: SQLite
- Frontend: HTML, CSS, JavaScript

## Setup Instructions

### Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the FastAPI server:
   ```bash
   python main.py
   ```
   OR using uvicorn directly:
   ```bash
   uvicorn main:app --reload
   ```

   Server will run on http://localhost:8000
   API documentation available at http://localhost:8000/docs

### Frontend
1. Open `frontend/index.html` in your browser
   OR use a simple HTTP server:
   ```bash
   cd frontend
   python -m http.server 8080
   ```
   Then visit http://localhost:8080

## API Endpoints

### Notes
- `GET /api/notes` - Get all notes
  - Query params: `category`, `search`
- `GET /api/notes/{id}` - Get specific note
- `POST /api/notes` - Create new note
- `PUT /api/notes/{id}` - Update note
- `DELETE /api/notes/{id}` - Delete note

### Categories
- `GET /api/categories` - Get all categories

## Project Structure
```
notes-api/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── notes.db (created automatically)
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```

## API Request Examples

### Create a note:
```bash
curl -X POST http://localhost:8000/api/notes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Note",
    "content": "This is the content",
    "category": "Personal",
    "tags": ["important", "todo"]
  }'
```

### Get all notes:
```bash
curl http://localhost:8000/api/notes
```

## Future Enhancements
- User authentication and multi-user support
- Rich text editor
- File attachments
- Note sharing
- Markdown support
- Export notes to PDF/JSON
- Dark mode
- Mobile app
