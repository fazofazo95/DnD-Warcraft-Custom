# DnD Webapp - Todo List

## Stack
- Backend: Go (Chi + gorilla/websocket)
- Frontend: React + TypeScript (Vite)
- Database: SQLite
- Deploy: Render

---

## Phase 1 - Project Setup
- [ ] Initialize Go module and folder structure
- [ ] Initialize React + TypeScript project (Vite)
- [ ] Set up Tailwind CSS
- [ ] Configure Go to serve React static files
- [ ] Set up SQLite with sqlc
- [ ] Basic "hello world" deploy on Render

## Phase 2 - Auth
- [ ] Users table (id, email, password_hash, role)
- [ ] Register / Login endpoints
- [ ] JWT generation and validation middleware
- [ ] Role-based route guards (player / dm / admin)
- [ ] Frontend login page
- [ ] Frontend auth state (store JWT, redirect on login/logout)

## Phase 3 - Characters
- [ ] Characters table (id, user_id, name, class, race, level, hp, max_hp, stats...)
- [ ] Create / edit / delete character (player)
- [ ] View own characters (player)
- [ ] Character sheet page (frontend)

## Phase 4 - Inventory
- [ ] Items table (id, name, description, weight, value...)
- [ ] Character inventory table (character_id, item_id, quantity)
- [ ] Add / remove items from inventory (player)
- [ ] Inventory UI on character sheet

## Phase 5 - DM View (Real-time)
- [ ] Sessions / campaigns table (id, dm_user_id, name)
- [ ] Link players/characters to a session
- [ ] WebSocket endpoint for live updates
- [ ] DM dashboard: see all players in a session, their HP and status live
- [ ] Player actions (update HP, use item) broadcast to DM via WebSocket

## Phase 6 - Admin
- [ ] Admin dashboard: manage users, sessions
- [ ] Promote/demote user roles
- [ ] Delete characters or sessions if needed

## Phase 7 - Polish & Deploy
- [ ] Error handling and form validation throughout
- [ ] Responsive design (mobile-friendly for players at the table)
- [ ] Final deploy on Render with custom domain (optional)
- [ ] Basic README with setup instructions
