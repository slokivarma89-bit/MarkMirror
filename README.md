# MarkMirror - ResultRadar Rush

## Run in VS Code
1. Open this folder in VS Code (File > Open Folder).
2. Open the terminal (Ctrl + `) and run:
   npm install
   npm start
3. Open http://localhost:3000 in your browser.

Dev mode with auto-restart: npm run dev
Regenerate dataset: delete data/students.json and restart (or npm run seed).

Demo hall tickets: 22CSE104 (SGPA 8.85, distinction), 22IT110, 22ECE115, 21CSE120.

## API
GET /api/student/:hallTicket
GET /api/search?q=
GET /api/analytics?batch=2022&branch=CSE|ALL
GET /api/toppers?batch=&branch=&n=10
GET /api/compare
POST /api/reeval  {hallTicket, subjects:[codes]}
