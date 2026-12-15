# Coffee Rating

A small web app where coffee lovers vote for their favourite coffee. Each coffee has an icon, a short description and a Vote button, and the list re-sorts so the leader is always on top. Votes are stored in SQLite, so they survive a server restart.

![Screenshot](screenshot.png)

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (fetch)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/items` | All coffees with their votes, highest first |
| POST | `/items/<id>/vote` | Add one vote and return the saved item `{id, name, votes}`; 404 `{"error": ...}` if the id does not exist |

## How I tested it
Start the server, then run `python check_votes.py` in another terminal. Then restart the server and run `python check_votes.py --after-restart`.

```
PASS  GET /items answers 200 with a list
PASS  there are 4 to 6 items
PASS  every item has id, name and votes
PASS  POST /items/<id>/vote answers 200
PASS  the vote reply holds the saved count
...sending 100 votes at the same moment
PASS  all 100 fast votes were answered with 200
PASS  all 100 fast votes were counted
PASS  voting for an item that does not exist answers 404

7 passed, 0 failed
```
After restarting the server:
```
PASS  GET /items answers 200 with a list
PASS  the votes are the same after the restart

2 passed, 0 failed
```

## Project structure
```
app.py            Flask server and API routes
schema.sql        Table and the six coffees (safe to run on every start)
check_votes.py    Concurrency and persistence checker
static/           index.html, app.js, style.css, icons/
```

## What I learned
- "Read the count, add one, write it back" loses votes when requests arrive together. One `UPDATE items SET votes = votes + 1 WHERE id = ?` lets the database do it as a single step, so 100 simultaneous votes are all counted.
- `cursor.rowcount == 0` is a simple way to detect an id that does not exist and answer 404.
- The browser shows the count the server saved, not a number it counted itself, so the page can never drift from the database.
- Names are put on the page with `textContent`, never `innerHTML`, so they cannot inject HTML.

## Credits
- Coffee-cup icons and starter project: VirtualWorks internship practice files..
