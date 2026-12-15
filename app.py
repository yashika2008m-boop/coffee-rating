r"""Coffee Rating. Flask API + SQLite.

Run it:
    Windows:        python -m venv .venv
                    .venv\Scripts\python -m pip install -r requirements.txt
                    .venv\Scripts\python app.py
    macOS / Linux:  python3 -m venv .venv
                    .venv/bin/python -m pip install -r requirements.txt
                    .venv/bin/python app.py
Then open http://127.0.0.1:5000
"""
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Flask, jsonify

HERE = Path(__file__).parent
DB_PATH = HERE / "coffee.db"

app = Flask(__name__)


def get_db():
    conn = sqlite3.connect(DB_PATH, timeout=10)   # waits up to 10 s if another request is writing
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with closing(get_db()) as conn, conn:
        conn.executescript((HERE / "schema.sql").read_text(encoding="utf-8"))


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/items")
def list_items():
    with closing(get_db()) as conn:
        rows = conn.execute("SELECT id, name, votes FROM items ORDER BY votes DESC, name").fetchall()
    return jsonify([dict(r) for r in rows])


@app.post("/items/<int:item_id>/vote")
def vote(item_id):
    # One statement: the database reads and adds in a single step, so no vote can be lost.
    with closing(get_db()) as conn, conn:
        cur = conn.execute("UPDATE items SET votes = votes + 1 WHERE id = ?", (item_id,))
        if cur.rowcount == 0:
            return jsonify({"error": "No coffee with that id."}), 404
        row = conn.execute("SELECT id, name, votes FROM items WHERE id = ?", (item_id,)).fetchone()
    return jsonify(dict(row))


init_db()

if __name__ == "__main__":
    app.run(debug=True, port=int(os.environ.get("PORT", "5000")))
