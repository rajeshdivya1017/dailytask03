const API_URL = "http://localhost:5000/api/students";
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const submitBtn = document.getElementById("submitBtn");
const searchInput = document.getElementById("search");
let editId = null;
async function fetchStudents() {

    const response = await fetch(API_URL);

    const students = await response.json();

    displayStudents(students);

    fetchStats();
}
function displayStudents(students) {

    studentTable.innerHTML = "";

    students.forEach(student => {

        studentTable.innerHTML += `
            <tr>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.phone}</td>
                <td>${student.course}</td>
                <td>${student.enrolled_on}</td>

                <td>
                    <button
                        class="edit-btn"
                        onclick="editStudent(${student.id},
                        '${student.name}',
                        '${student.email}',
                        '${student.phone}',
                        '${student.course}')"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteStudent(${student.id})"
                    >
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}
studentForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const course = document.getElementById("course").value;
  
    if(name === "" || email === "" || phone === "" || course === ""){
        alert("All fields are required");
        return;
    }

    if(phone.length < 10){
        alert("Phone number must be 10 digits");
        return;
    }

    const studentData = {
        name,
        email,
        phone,
        course
    };
    if(editId){

        await fetch(`${API_URL}/${editId}`, {
            method:"PUT",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(studentData)
        });

        submitBtn.innerText = "Add Student";

        editId = null;

    }else{
        await fetch(API_URL, {
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(studentData)
        });
    }

    studentForm.reset();

    fetchStudents();
});
function editStudent(id, name, email, phone, course){

    document.getElementById("name").value = name;
    document.getElementById("email").value = email;
    document.getElementById("phone").value = phone;
    document.getElementById("course").value = course;

    editId = id;

    submitBtn.innerText = "Update Student";
}
async function deleteStudent(id){

    const confirmDelete = confirm(
        "Are you sure you want to delete?"
    );

    if(confirmDelete){

        await fetch(`${API_URL}/${id}`, {
            method:"DELETE"
        });

        fetchStudents();
    }
}
searchInput.addEventListener("keyup", async () => {

    const value = searchInput.value;

    const response = await fetch(
        `${API_URL}/search?q=${value}`
    );

    const students = await response.json();

    displayStudents(students);
});
async function fetchStats(){

    const response = await fetch(
        "http://localhost:5000/api/stats"
    );

    const status = await response.json();

    document.getElementById("totalStudents").innerText =
        status.total_students;

    let courseHTML = "";

    status.courses.forEach(course => {

        courseHTML += `
            <p>${course.course}: ${course.count}</p>
        `;
    });

    document.getElementById("coursestatus").innerHTML =
        courseHTML;
}
window.onload = fetchStudents;