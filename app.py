from flask import Flask, request, jsonify, send_from_directory
from database import init_db, get_db
import datetime

app = Flask(__name__, static_folder='static', static_url_path='')

@app.route('/')
def serve_index():
    return send_from_directory('static', 'index.html')

def calculate_streak(logs):
    if not logs:
        return 0
    
    # logs is a set of date strings 'YYYY-MM-DD'
    today_date = datetime.date.today()
    today_str = today_date.strftime("%Y-%m-%d")
    yesterday_date = today_date - datetime.timedelta(days=1)
    yesterday_str = yesterday_date.strftime("%Y-%m-%d")
    
    streak = 0
    current_date = today_date
    
    if today_str in logs:
        streak += 1
        current_date = today_date - datetime.timedelta(days=1)
    elif yesterday_str in logs:
        current_date = yesterday_date
    else:
        return 0
        
    while current_date.strftime("%Y-%m-%d") in logs:
        streak += 1
        current_date -= datetime.timedelta(days=1)
        
    return streak

@app.route('/api/habits', methods=['GET'])
def get_habits():
    conn = get_db()
    habits = conn.execute("SELECT * FROM habits").fetchall()
    
    result = []
    for h in habits:
        habit_id = h['id']
        logs_rows = conn.execute("SELECT date FROM habit_logs WHERE habit_id = ?", (habit_id,)).fetchall()
        logs = {row['date'] for row in logs_rows}
        
        result.append({
            "id": habit_id,
            "name": h['name'],
            "created_at": h['created_at'],
            "logs": list(logs),
            "streak": calculate_streak(logs)
        })
    conn.close()
    return jsonify(result)

@app.route('/api/habits', methods=['POST'])
def add_habit():
    data = request.json
    name = data.get('name')
    if not name:
        return jsonify({"error": "Name is required"}), 400
        
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO habits (name) VALUES (?)", (name,))
    habit_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return jsonify({"id": habit_id, "name": name, "logs": [], "streak": 0}), 201

@app.route('/api/habits/<int:habit_id>', methods=['PUT'])
def rename_habit(habit_id):
    data = request.json
    name = data.get('name')
    if not name:
        return jsonify({"error": "Name is required"}), 400
        
    conn = get_db()
    conn.execute("UPDATE habits SET name = ? WHERE id = ?", (name, habit_id))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/habits/<int:habit_id>', methods=['DELETE'])
def delete_habit(habit_id):
    conn = get_db()
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("DELETE FROM habits WHERE id = ?", (habit_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/habits/<int:habit_id>/toggle', methods=['POST'])
def toggle_habit(habit_id):
    data = request.json
    date_str = data.get('date') # 'YYYY-MM-DD'
    if not date_str:
        return jsonify({"error": "Date is required"}), 400
        
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if exists
    row = cursor.execute("SELECT 1 FROM habit_logs WHERE habit_id = ? AND date = ?", (habit_id, date_str)).fetchone()
    
    checked = False
    if row:
        cursor.execute("DELETE FROM habit_logs WHERE habit_id = ? AND date = ?", (habit_id, date_str))
    else:
        cursor.execute("INSERT INTO habit_logs (habit_id, date) VALUES (?, ?)", (habit_id, date_str))
        checked = True
        
    conn.commit()
    
    # Recalculate streak
    logs_rows = conn.execute("SELECT date FROM habit_logs WHERE habit_id = ?", (habit_id,)).fetchall()
    logs = {r['date'] for r in logs_rows}
    streak = calculate_streak(logs)
    
    conn.close()
    return jsonify({"checked": checked, "streak": streak})

if __name__ == '__main__':
    init_db()
    app.run(port=5000, debug=True)
