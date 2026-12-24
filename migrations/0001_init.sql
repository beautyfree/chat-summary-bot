CREATE TABLE IF NOT EXISTS messages (
  chat_id TEXT NOT NULL,
  message_id INTEGER NOT NULL,
  sent_at INTEGER NOT NULL,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  reply_to INTEGER,
  PRIMARY KEY (chat_id, message_id)
);
CREATE INDEX IF NOT EXISTS messages_chat_date ON messages(chat_id, sent_at);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, status TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS throttles (scope TEXT PRIMARY KEY, at INTEGER NOT NULL);
