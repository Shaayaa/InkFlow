# 📖 InkFlow — Manhua & Manhwa Reader

A full-stack manga/manhua/manhwa reader app built with:
- **Frontend**: Angular 17+ (standalone components) + Angular Material
- **Backend**: Node.js + Express
- **Database**: SQLite (via better-sqlite3) for your local library
- **API**: MangaDex API (free, no key required)

---

## 🛠️ Prerequisites — Install These First

### 1. Node.js (v18 or higher)
Download from https://nodejs.org/ → choose the **LTS** version.

Verify install:
```bash
node --version   # should show v18.x.x or higher
npm --version    # should show 9.x.x or higher
```

### 2. Angular CLI
```bash
npm install -g @angular/cli
```

Verify:
```bash
ng version
```

### 3. Git (optional but recommended)
Download from https://git-scm.com/

---

## 🚀 Setup & Running the Project

### Step 1 — Clone or download the project
```bash
# If using git:
git clone <your-repo-url>
cd inkflow

# Or just cd into the folder:
cd inkflow
```

### Step 2 — Set up the Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs on → http://localhost:3000

### Step 3 — Set up the Frontend (new terminal)
```bash
cd frontend
npm install
ng serve
```
Frontend runs on → http://localhost:4200

Open http://localhost:4200 in your browser!

---

## 📂 Project Structure

```
inkflow/
├── backend/
│   ├── server.js              # Express entry point
│   ├── db/
│   │   └── database.js        # SQLite setup
│   ├── routes/
│   │   ├── manga.js           # MangaDex proxy routes
│   │   └── library.js         # User library CRUD
│   └── package.json
│
└── frontend/
    ├── src/app/
    │   ├── components/
    │   │   ├── navbar/        # Top navigation
    │   │   ├── home/          # Landing page (trending/popular)
    │   │   ├── search/        # Search manga
    │   │   ├── manga-detail/  # Manga info + chapters
    │   │   ├── reader/        # Chapter reader
    │   │   ├── library/       # Saved library
    │   │   └── card/          # Reusable manga card
    │   ├── services/
    │   │   ├── manga.service.ts    # API calls to backend
    │   │   └── library.service.ts  # Library state
    │   ├── models/
    │   │   └── manga.model.ts      # TypeScript interfaces
    │   └── app.routes.ts           # Routing config
    └── angular.json
```

---

## 🌐 Free Database / Content Source

This project uses the **MangaDex API** (https://api.mangadex.org):
- ✅ Completely free
- ✅ No API key required
- ✅ Massive library: 50,000+ titles
- ✅ Includes Manhua (Chinese), Manhwa (Korean), Manga (Japanese)
- ✅ Official scanlation support

---

## 📚 Adding to Your Library

- Browse or search for any title
- Click the **bookmark icon** on any manga card
- It saves to your local SQLite database
- Access your collection under the **Library** tab
- Track reading progress per chapter

---

## 🔧 Environment Variables (optional)

Create `backend/.env` for custom config:
```env
PORT=3000
MANGADEX_BASE_URL=https://api.mangadex.org
CORS_ORIGIN=http://localhost:4200
```
