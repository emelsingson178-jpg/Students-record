
// NAVIGATION + ACTIVE HIGHLIGHT
function navigate(sectionId, el) {
  document.querySelectorAll('.section').forEach(sec => sec.style.display = 'none');
  document.getElementById(sectionId).style.display = 'block';

  document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
  el.classList.add('active');

  displayStudents();
  updateDashboard();
}

// ADD STUDENT
function addStudent() {
  let inputs = document.querySelectorAll(".form-grid input");
  let isValid = true;

  inputs.forEach(input => {
    let value = input.value.trim();

    if (value === "") {
      input.classList.add("invalid");
      input.classList.remove("valid");
      input.setAttribute("data-error", "Required field");
      isValid = false;
    } else {
      input.classList.remove("invalid");
      input.classList.add("valid");
      input.removeAttribute("data-error");
    }
  });

  // 🚨 STOP kapag may error
  if (!isValid) {
    alert("Please fill all fields!");
    return; // <-- VERY IMPORTANT
  }

  // ✅ SAVE DATA LANG PAG VALID
  let student = {
    id: document.getElementById("studentId").value,
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastName").value,
    gender: document.getElementById("gender").value,
    grade: document.getElementById("grade").value,
    section: document.getElementById("section").value,
    birthdate: document.getElementById("birthdate").value,
    age: document.getElementById("age").value,
    father: document.getElementById("fatherName").value,
    mother: document.getElementById("motherName").value,
    address: document.getElementById("address").value,
    contact: document.getElementById("contact").value,
    status: "active"
  };

  let students = JSON.parse(localStorage.getItem("students")) || [];
  students.push(student);
  localStorage.setItem("students", JSON.stringify(students));

  alert("Student Added Successfully!");

  // clear form
  document.querySelectorAll(".form-grid input").forEach(input => {
    input.value = "";
    input.classList.remove("valid");
  });
}

// DISPLAY
function displayStudents() {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  let activeList = document.getElementById('studentList');
  let allList = document.getElementById('allStudents');

  if(activeList) activeList.innerHTML = '';
  if(allList) allList.innerHTML = '';

  students.forEach((s, index) => {
    let li = document.createElement('li');

    li.innerHTML = `
      ${s.name} - ${s.grade} 
      <button onclick="toggleStatus(${index})">
        ${s.status === 'active' ? 'Deactivate' : 'Activate'}
      </button>
    `;

    if(allList) allList.appendChild(li);

    if(s.status === 'active' && activeList){
      activeList.appendChild(li.cloneNode(true));
    }
  });
}

function toggleStatus(index) {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  students[index].status = 
    students[index].status === 'active' ? 'inactive' : 'active';

  localStorage.setItem('students', JSON.stringify(students));

  displayStudents();
  updateDashboard();
  renderChart();
}

function updateDashboard() {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  let active = students.filter(s => s.status === 'active').length;
  let inactive = students.filter(s => s.status === 'inactive').length;

  document.getElementById('totalStudents').textContent = students.length;
  document.getElementById('totalActive').textContent = active;
  document.getElementById('totalReports').textContent = inactive;
}

// REPORT
function generateReport() {
  let students = JSON.parse(localStorage.getItem('students')) || [];
  document.getElementById('report').textContent = 'Total Students: ' + students.length;
}

// DASHBOARD COUNTS
function updateDashboard() {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  document.getElementById('totalStudents').textContent = students.length;
  document.getElementById('totalActive').textContent = students.length;
  document.getElementById('totalReports').textContent = students.length > 0 ? 1 : 0;
}

// LOGOUT
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

window.onload = function() {
  displayStudents();
  loadStudents();   // 🔥 ADD THIS
  updateDashboard();
  renderChart();
};

// REGISTER
function register() {
  let name = document.getElementById("regName").value;
  let email = document.getElementById("regEmail").value;
  let password = document.getElementById("regPassword").value;

  if (!name || !email || !password) {
    alert("Please fill all fields!");
    return;
  }

  let user = {
    name: name,
    email: email,
    password: password
  };

  localStorage.setItem("user", JSON.stringify(user));

  alert("Registered Successfully!");
  window.location.href = "index.html";
}

// LOGIN
function login() {
  let email = document.getElementById("loginEmail").value;
  let password = document.getElementById("loginPassword").value;

  let user = JSON.parse(localStorage.getItem(email));

  if (user && user.password === password) {
    localStorage.setItem("currentUser", email);
    alert("Login Successful!");
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid email or password!");
  }
}

// FORGOT PASSWORD
function forgotPassword() {
  let email = prompt("Enter your email:");
  let user = JSON.parse(localStorage.getItem(email));

  if (user) {
    alert("Your password is: " + user.password);
  } else {
    alert("Email not found!");
  }
}

let chart;

// CREATE / UPDATE GRAPH
function renderChart() {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  let active = students.filter(s => s.status === 'active').length;
  let inactive = students.filter(s => s.status === 'inactive').length;

  let ctx = document.getElementById('studentChart');

  if (!ctx) return;

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Active', 'Inactive'],
      datasets: [{
        label: 'Student Status',
        data: [active, inactive],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true
    }
  });
}

function loadStudents() {
  let students = JSON.parse(localStorage.getItem('students')) || [];
  let table = document.getElementById('studentTable');

  if (!table) return;

  table.innerHTML = '';

  students.forEach((s, index) => {
    let row = `
      <tr>
        <td>${index + 1}</td>
        <td>${s.firstName ? s.firstName + " " + s.lastName : s.name}</td>
        <td>${s.grade} ${s.section ? "- " + s.section : ""}</td>
        <td class="${s.status === 'active' ? 'active-status' : 'inactive-status'}">
          ${s.status}
        </td>
        <td>
         <button class="action-btn view" onclick="viewStudent(${index})">View</button>
          <button class="action-btn edit" onclick="editStudent(${index})">Edit</button>
          <button class="action-btn delete" onclick="deleteStudent(${index})">Delete</button>
        </td>
      </tr>
    `;
    table.innerHTML += row;
  });
}

// SEARCH FUNCTION - STUDENTS
function searchStudent() {
  let input = document.getElementById("searchInput").value.toLowerCase();
  let rows = document.querySelectorAll("#studentTable tr");

  rows.forEach(row => {
    let name = row.children[1].textContent.toLowerCase();
    row.style.display = name.includes(input) ? "" : "none";
  });
}
// VIEW FUNCTION
function viewStudent(index) {
  let students = JSON.parse(localStorage.getItem("students")) || [];
  let s = students[index];

  alert(
    "Student Info:\n\n" +
    "Name: " + s.firstName + " " + s.lastName + "\n" +
    "Grade: " + s.grade + " - " + s.section + "\n" +
    "Gender: " + s.gender + "\n" +
    "Age: " + s.age + "\n" +
    "Status: " + s.status
  );
}

//EDIT FUNCTION
function editStudent(index) {
  localStorage.setItem("editIndex", index);
  window.location.href = "add.html";
}



// DELETE FUNCTION - ACTIONS
function deleteStudent(index) {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  if(confirm("Delete this student?")) {
    students.splice(index, 1);
    localStorage.setItem('students', JSON.stringify(students));
    loadStudents();
  }
}

// Calculate age
function calculateAge() {
  let birthdate = document.getElementById("birthdate").value;

  if (!birthdate) return;

  let today = new Date();
  let birth = new Date(birthdate);

  let age = today.getFullYear() - birth.getFullYear();
  let m = today.getMonth() - birth.getMonth();

  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  let ageInput = document.getElementById("age");
  ageInput.value = age;

  // mark valid
  ageInput.classList.add("valid");
  ageInput.classList.remove("invalid");
}

function validateField(input) {
  let value = input.value.trim();

  if (value === "") {
    input.classList.add("invalid");
    input.classList.remove("valid");
    input.setAttribute("data-error", "Required field");
    return false;
  } else {
    input.classList.remove("invalid");
    input.classList.add("valid");
    input.removeAttribute("data-error");
    return true;
  }
}

// Active Students
function loadActiveStudents() {
  let students = JSON.parse(localStorage.getItem("students")) || [];
  let table = document.getElementById("activeTable");
  let emptyMsg = document.getElementById("emptyMessage");
  let countText = document.getElementById("activeCount");

  if (!table) return;

  table.innerHTML = "";

  let activeStudents = students.filter(s => s.status === "active");

  // ✅ UPDATE COUNTER
  countText.innerText = activeStudents.length + " Active Students";

  if (activeStudents.length === 0) {
    emptyMsg.style.display = "block";
    return;
  } else {
    emptyMsg.style.display = "none";
  }

  activeStudents.forEach((s, index) => {
    let row = `
      <tr>
        <td>${index + 1}</td>
        <td>${s.firstName} ${s.lastName}</td>
        <td>${s.grade} - ${s.section}</td>
        <td><span class="status active">Active</span></td>
      </tr>
    `;
    table.innerHTML += row;
  });
}

// Search function

function searchActive() {
  let input = document.getElementById("searchActive").value.toLowerCase();
  let rows = document.querySelectorAll("#activeTable tr");

  rows.forEach(row => {
    let name = row.children[1].innerText.toLowerCase();
    row.style.display = name.includes(input) ? "" : "none";
  });
}

// Auto Load

if (document.getElementById("activeTable")) {
  loadActiveStudents();
}

// Generate report 
function generateReport() {
  let students = JSON.parse(localStorage.getItem('students')) || [];

  let active = students.filter(s => s.status === 'active').length;
  let inactive = students.length - active;

  let html = `
    <h2 style="text-align:center;">Student Report</h2>
    <hr>
    <p><b>Total Students:</b> ${students.length}</p>
    <p><b>Active Students:</b> ${active}</p>
    <p><b>Inactive Students:</b> ${inactive}</p>

    <br>

    <table border="1" width="100%" cellpadding="10">
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Grade</th>
        <th>Status</th>
      </tr>
  `;

  students.forEach((s, i) => {
  html += `
    <tr>
      <td>${i + 1}</td>
      <td>${s.firstName} ${s.lastName}</td>
      <td>${s.grade}</td>
      <td>${s.status}</td>
    </tr>
  `;
});

  html += `</table>`;

  document.getElementById("reportPreview").innerHTML = html;
}

// register
function togglePassword(id, icon) {
  let input = document.getElementById(id);

  if (input.type === "password") {
    input.type = "text";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  } else {
    input.type = "password";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  }
}

// Reset password
function resetPassword() {
  let username = document.getElementById("fpUsername").value;
  let oldPass = document.getElementById("oldPassword").value;
  let newPass = document.getElementById("newPassword").value;

  let user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    alert("No user found!");
    return;
  }

  // CHECK USERNAME + OLD PASSWORD
  if (user.name === username && user.password === oldPass) {
    user.password = newPass;
    localStorage.setItem("user", JSON.stringify(user));

    alert("Password updated successfully!");
    window.location.href = "index.html";
  } else {
    alert("Invalid username or old password!");
  }
}