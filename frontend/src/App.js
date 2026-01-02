import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState(null);

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [complaintStudent, setComplaintStudent] = useState("");
  const [complaintIssue, setComplaintIssue] = useState("");

  const fetchStudents = () => {
    axios.get("http://localhost:5000/api/students")
      .then(res => setStudents(res.data));
  };

  const fetchRooms = () => {
    axios.get("http://localhost:5000/api/rooms")
      .then(res => setRooms(res.data));
  };

  const fetchStats = () => {
    axios.get("http://localhost:5000/api/stats")
      .then(res => setStats(res.data));
  };

  useEffect(() => {
    fetchStudents();
    fetchRooms();
    fetchStats();
  }, []);

  const addStudent = () => {
    if (!name || !department) return alert("Fill all fields");
    axios.post("http://localhost:5000/api/students", { name, department })
      .then(() => {
        setName("");
        setDepartment("");
        fetchStudents();
        fetchStats();
      });
  };

  const addComplaint = () => {
    if (!complaintStudent || !complaintIssue) return alert("Fill all fields");
    axios.post("http://localhost:5000/api/complaints", {
      studentName: complaintStudent,
      issue: complaintIssue
    }).then(() => {
      setComplaintStudent("");
      setComplaintIssue("");
      fetchStats();
      alert("Complaint Registered");
    });
  };

  return (
    <div className="container">
      <h1>🏠 Smart Hostel Management System</h1>

      <div className="card">
        <h2>📊 Dashboard</h2>
        {stats && (
          <div className="stat-box">
            <div className="stat">Students<br />{stats.totalStudents}</div>
            <div className="stat">In Hostel<br />{stats.inHostel}</div>
            <div className="stat">Complaints<br />{stats.totalComplaints}</div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>➕ Add Student</h2>
        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        <input placeholder="Department" value={department} onChange={e => setDepartment(e.target.value)} />
        <button onClick={addStudent}>Add</button>
      </div>

      <div className="card">
        <h2>👨‍🎓 Students</h2>
        <ul>
          {students.map(s => (
            <li key={s.id}>{s.name} | {s.department} | {s.status}</li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2>🛏️ Rooms</h2>
        <ul>
          {rooms.map(r => (
            <li key={r.roomNo}>Room {r.roomNo}: {r.occupants}/{r.capacity}</li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2>📝 Complaint</h2>
        <input placeholder="Student Name" value={complaintStudent} onChange={e => setComplaintStudent(e.target.value)} />
        <input placeholder="Issue" value={complaintIssue} onChange={e => setComplaintIssue(e.target.value)} />
        <button onClick={addComplaint}>Submit</button>
      </div>
    </div>
  );
}

export default App;
