# Backend API

All `/api/*` calls need `Authorization: Bearer <token>` (SSE and nothing else may use `?token=`). Errors are `{code, message}` with HTTP 401 (no/wrong token), 403 (`not_granted`), 404 (`not_found`), 500.

| Method & path | Purpose | Roles |
|---|---|---|
| `GET /api/health` | `{ok:true}` (no token) | any |
| `GET /api/me` | `{id,name,role}` | any |
| `GET /api/events` | Server-Sent Events; each message `{"col":"vouchers"}` after any change to that collection | any |
| `GET /api/db/:col?q=<json>` | List/query. `q = {w:[[field,op,value]], o:[field,'asc'|'desc'], l:limit}`; ops `== != < <= > >= in array-contains`. Returns `{docs:[{id,data}]}` | any |
| `GET /api/db/:col/:id` | One document `{id,exists,data}` (id may contain `/`) | any |
| `PUT /api/db/:col/:id[?merge=1]` | Create / replace (or merge) a document (JSON body) | admin, user |
| `PATCH /api/db/:col/:id` | Update fields; dotted keys like `"pays.0"` allowed; 404 if missing | admin, user |
| `DELETE /api/db/:col/:id` | Delete | admin, user |
| `POST /api/assets` | Raw body upload (max 25 MB), `Content-Type` kept. Returns `{id,url,sizeBytes,contentType}` | admin, user |
| `GET /api/asset/:id` | Download an upload (unguessable id, no token, so `<img src>` works) | public by id |

Server rule: `invites/*` and `access/perms` can be written only by `admin`. `viewer` is read-only.

Document shapes: see `docs/DATABASE.md`.
