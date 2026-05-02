CREATE TABLE IF NOT EXISTS users (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT    NOT NULL,
  email     TEXT    NOT NULL UNIQUE,
  password  TEXT    NOT NULL,
  createdAt TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  description TEXT,
  ownerId     INTEGER NOT NULL REFERENCES users(id),
  createdAt   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS project_members (
  projectId INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  userId    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (projectId, userId)
);

CREATE TABLE IF NOT EXISTS tickets (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT    NOT NULL,
  description    TEXT,
  status         TEXT    NOT NULL DEFAULT 'pending',
  projectId      INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  assignedUserId INTEGER REFERENCES users(id),
  createdAt      TEXT    NOT NULL DEFAULT (datetime('now'))
);
