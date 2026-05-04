const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let rawDb = null;

function persist() {
  const data = rawDb.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function prepare(sql) {
  return {
    run(...params) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      stmt.step();
      stmt.free();
      const lastInsertRowid = rawDb.exec('SELECT last_insert_rowid() as id')[0]?.values[0][0];
      const changes = rawDb.getRowsModified();
      persist();
      return { lastInsertRowid, changes };
    },
    get(...params) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      const row = stmt.step() ? stmt.getAsObject() : undefined;
      stmt.free();
      return row;
    },
    all(...params) {
      const stmt = rawDb.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    },
  };
}

function exec(sql) {
  rawDb.exec(sql);
  persist();
}

async function init() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    rawDb = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    rawDb = new SQL.Database();
  }
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  rawDb.exec(schema);
  persist();
}

module.exports = { init, prepare, exec };
