# Ink & Ideas — Blog Application (Assignment 9)

A responsive React blog application with Create, Read, Update, Delete (CRUD), keyword search, optional image/video links, and a 1,000-word content limit.

## Tech stack
- React.js + Vite
- Axios
- JSON Server (mock REST API)
- CSS
- Lucide React icons

## Requirements
Install Node.js (LTS) and npm.

## Setup
1. Extract the ZIP file.
2. Open the extracted `blog-application-assignment-9` folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start both the React app and JSON Server:

   ```bash
   npm start
   ```

6. Open the Vite URL shown in the terminal (normally http://localhost:5173).

The React frontend runs on port **5173** and JSON Server runs on **3001**.

## Available commands
- `npm start` — starts JSON Server and Vite together.
- `npm run dev` — starts only the React frontend.
- `npm run server` — starts only JSON Server.
- `npm run build` — creates a production build.

## API endpoints
| Operation | HTTP method | Endpoint |
|---|---|---|
| View all blogs | GET | `http://localhost:3001/blogs` |
| View one blog | GET | `http://localhost:3001/blogs/:id` |
| Add blog | POST | `http://localhost:3001/blogs` |
| Update blog | PUT | `http://localhost:3001/blogs/:id` |
| Delete blog | DELETE | `http://localhost:3001/blogs/:id` |

## Assignment requirements covered
- Add, view, edit and delete blog posts
- Search by keyword across title, author, category and content
- Optional image URL and video URL
- Maximum 1,000 words in blog content (counter + validation)
- Loading indicator while fetching
- API error message and retry
- Empty-state message when there are no matching blogs
- JSON Server database in `db.json`

## Notes
- Keep the terminal running while using the app.
- Blog data is stored in `db.json` by JSON Server.
- Image and video fields accept URLs. The video link is displayed in the blog detail view.
- If the API cannot be reached, check that port 3001 is free and run `npm run server`.
