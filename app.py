from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector

app = Flask(__name__, static_folder="static")
CORS(app)
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="$Divya@1010",
    database="student_db"
)

cursor = db.cursor(dictionary=True)
cursor.execute("""
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(15),
    course VARCHAR(100),
    enrolled_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
""")

db.commit()
@app.route("/")
def home():
    return send_from_directory("static", "stud.html")
@app.route("/api/students", methods=["GET"])
def get_students():

    query = "SELECT * FROM students ORDER BY id DESC"

    cursor.execute(query)

    students = cursor.fetchall()

    return jsonify(students)
@app.route("/api/students", methods=["POST"])
def add_student():

    data = request.json

    query = """
    INSERT INTO students (name, email, phone, course)
    VALUES (%s, %s, %s, %s)
    """

    values = (
        data["name"],
        data["email"],
        data["phone"],
        data["course"]
    )

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "Student Added Successfully"
    })
@app.route("/api/students/<int:id>", methods=["PUT"])
def update_student(id):

    data = request.json

    query = """
    UPDATE students
    SET
        name=%s,
        email=%s,
        phone=%s,
        course=%s
    WHERE id=%s
    """

    values = (
        data["name"],
        data["email"],
        data["phone"],
        data["course"],
        id
    )

    cursor.execute(query, values)

    db.commit()

    return jsonify({
        "message": "Student Updated Successfully"
    })
@app.route("/api/students/<int:id>", methods=["DELETE"])
def delete_student(id):

    query = "DELETE FROM students WHERE id=%s"

    cursor.execute(query, (id,))

    db.commit()

    return jsonify({
        "message": "Student Deleted Successfully"
    })
@app.route("/api/students/search", methods=["GET"])
def search_student():

    keyword = request.args.get("q")

    search = f"%{keyword}%"

    query = """
    SELECT * FROM students
    WHERE
        name LIKE %s
        OR email LIKE %s
        OR course LIKE %s
    """

    cursor.execute(query, (search, search, search))

    students = cursor.fetchall()

    return jsonify(students)
@app.route("/api/stats", methods=["GET"])
def dashboard_stats():
    cursor.execute(
        "SELECT COUNT(*) AS total FROM students"
    )

    total = cursor.fetchone()["total"]

    # COURSE COUNTS

    cursor.execute("""
    SELECT course, COUNT(*) AS count
    FROM students
    GROUP BY course
    """)

    courses = cursor.fetchall()

    return jsonify({
        "total_students": total,
        "courses": courses
    })
if __name__ == "__main__":
    app.run(debug=True)