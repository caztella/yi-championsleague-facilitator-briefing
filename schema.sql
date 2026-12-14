CREATE TABLE IF NOT EXISTS attempts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, uuid TEXT UNIQUE NOT NULL,
 person TEXT NOT NULL, name TEXT NOT NULL, contact TEXT, date TEXT NOT NULL,
 seconds INTEGER, score INTEGER NOT NULL, cleared INTEGER, number INTEGER,
 modules TEXT, wrong TEXT
);
CREATE INDEX IF NOT EXISTS by_person ON attempts(person,id);
