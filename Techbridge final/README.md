# TechBridge Intern Management Platform

## Project Description
TechBridge Intern Management Platform is the final Web Development project that combines the internship landing page, learning tracks, roadmap, Challenge Hub, interactive intern dashboard, task management and an Express REST API into one responsive platform.

The platform helps interns track internship progress, access Tasks 1–8, update task statuses, explore practical challenges, search tasks/challenges, and present their practical experience professionally on LinkedIn.

## Technologies Used
- HTML5
- CSS3
- Vanilla JavaScript
- Node.js
- Express.js
- REST API
- JSON data storage
- Font Awesome / Lucide icons

## Main Features
- Professional TechBridge landing page and navigation
- Programs and internship roadmap pages
- Challenge Hub with Data Analytics and Web Development challenges
- Challenge filtering by track and difficulty
- Challenge search and detail modal
- Intern dashboard with Tasks 1–8
- Task search and status filters
- View Task modal without page refresh
- API-backed task data
- Task status updates: Not Started, In Progress and Completed
- Automatic progress, completed and remaining counts
- API loading, connection and error states
- Responsive mobile/tablet/desktop layouts
- LinkedIn portfolio presentation area

## Project Structure
```text
bridgetech/
├── index.html
├── dashboard.html
├── challenge.html
├── program.html
├── roadmap.html
├── experience.html
├── style.css
├── script.js
├── css/
│   └── dashboard.css
├── js/
│   └── dashboard.js
├── image/
│   └── techbridge-logo.png
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .gitignore
│   └── data/
│       └── tasks.json
└── README.md
```

## How to Run
1. Install Node.js.
2. Open a terminal in `backend/`.
3. Install dependencies:

```bash
npm install
```

4. Start the platform:

```bash
npm start
```

5. Open `http://localhost:3000` in your browser.

The Express server serves both the frontend and API from the same application.

## API Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/tasks` | Retrieve all tasks |
| GET | `/api/tasks/:id` | Retrieve one task |
| PUT | `/api/tasks/:id` | Update task status |

Example request body for updating a task:
```json
{
  "status": "Completed"
}
```

Valid statuses are `Not Started`, `In Progress`, and `Completed`.

## Testing Checklist
Before submission, verify: homepage navigation, dashboard loading, API connection, task details, task status updates, progress calculation, Challenge Hub filters/search, loading/error states, mobile navigation and browser console output.

## LinkedIn Presentation
Use the TechBridge LinkedIn presence to present the finished project, screenshots, completed challenges and the practical outcomes achieved during the internship.
