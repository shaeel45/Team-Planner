# Team Planner

A responsive Kanban workspace for managing Personal and Team tasks with role-based access control, free-tier task limits, simulated network latency/errors, and persistent browser storage.

## Preview

- **Personal Workspace:** Isolated task board with quick status controls, drag-and-drop card reordering, and a 5-task free tier counter (`4/5 free tasks`).
<img width="1367" height="943" alt="image" src="https://github.com/user-attachments/assets/f589548f-2162-4a9d-90a6-1a01a822753a" />

- **Team Workspace:** Dedicated team board featuring overdue tracking, an interactive **Role Selector** (`Owner`, `Member`, `Guest`), and isolated task state.
<img width="1361" height="944" alt="image" src="https://github.com/user-attachments/assets/444abbba-8cb6-427a-a847-bd9fcc314fd8" />


## Features

1. **Isolated Workspaces (`Personal` & `Team`)**
   - Instant workspace switcher in the top navigation bar.
   - Tasks are completely separated between **Personal** and **Team** spaces and never overlap.

2. **Full Task Management & Kanban Board**
   - **Statuses:** Three-column Kanban workflow (**To do**, **Doing**, **Done**).
   - **CRUD Operations:** Create, edit, move across columns (via drag-and-drop or quick-move arrows), mark complete, and delete tasks.
   - **Task Fields:** Title, due date (with smart labels like `Today`, `Tomorrow`, and overdue alerts), and status.

3. **Role-Based Access Control (Team Space)**
   - Built-in **Role Selector** dropdown in the Team workspace header to test permissions live:
     - **Owner:** Full permissions (create, edit, move, and delete tasks).
     - **Member:** Can create, edit, and move tasks, but cannot delete them.
     - **Guest:** Read-only access (view-only mode).

4. **Free Tier Task Limit**
   - Enforces a maximum of **5 tasks per space** (`Personal` and `Team` tracked independently).
   - Attempting to add a 6th task triggers an **Upgrade** prompt.

5. **Simulated API Behavior**
   - **1-second latency** on data operations to mimic real network requests.
   - **20% simulated failure rate** to test resilience.
   - Dedicated **Loading**, **Empty State**, and **Error State with Retry** UI flows.

6. **Persistent State**
   - All workspace tasks, ordering, and state changes persist across page refreshes via browser storage.

7. **Responsive Design**
   - Clean, editorial Kanban UI designed to adapt across desktop and mobile viewports.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Language:** TypeScript
- **State & Persistence:** Client-side state with browser persistence (`localStorage`)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone [https://github.com/shaeel45/Team-Planner.git](https://github.com/shaeel45/Team-Planner.git)
   cd Team-Planner
