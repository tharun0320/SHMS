const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let students = [];

let rooms = [
  { roomNo: "101", capacity: 2, occupants: 0 },
  { roomNo: "102", capacity: 2, occupants: 0 },
  { roomNo: "103", capacity: 3, occupants: 0 }
];

let complaints = [];

app.get("/", (req, res) => {
  res.send("Smart Hostel Management API Running");
});

// GET all students (ONE TABLE)
app.get("/api/students", (req, res) => {
  res.json(students);
});

// ADD student (WITH or WITHOUT room)
app.post("/api/students", (req, res) => {
  const {
    name,
    department,
    year,
    age,
    email,
    phone,
    medicalConditions,
    roomNo
  } = req.body;

  let assignedRoom = null;

  // If roomNo is provided, validate & assign
  if (roomNo) {
    const room = rooms.find(r => r.roomNo === roomNo);

    if (!room) {
      return res.status(400).json({ message: "Invalid room number" });
    }

    if (room.occupants >= room.capacity) {
      return res.status(400).json({ message: "Room is full" });
    }

    room.occupants += 1;
    assignedRoom = roomNo;
  }

  const student = {
    id: Date.now().toString(),
    name,
    department,
    year,
    age,
    email,
    phone,
    medicalConditions: medicalConditions || "None",
    roomNo: assignedRoom,
    status: "In Hostel"
  };

  students.push(student);
  res.status(201).json(student);
});

// DELETE student
app.delete("/api/students/:id", (req, res) => {
  const student = students.find(s => s.id === req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  // Free room if assigned
  if (student.roomNo) {
    const room = rooms.find(r => r.roomNo === student.roomNo);
    if (room) room.occupants -= 1;
  }

  students = students.filter(s => s.id !== req.params.id);
  res.json({ message: "Student deleted successfully" });
});

// GET all rooms
app.get("/api/rooms", (req, res) => {
  res.json(rooms);
});

// ASSIGN room later (if not assigned during creation)
app.post("/api/assign-room", (req, res) => {
  const { studentId, roomNo } = req.body;

  const student = students.find(s => s.id === studentId);
  const room = rooms.find(r => r.roomNo === roomNo);

  if (!student || !room) {
    return res.status(404).json({ message: "Student or Room not found" });
  }

  if (student.roomNo) {
    return res.status(400).json({ message: "Student already has a room" });
  }

  if (room.occupants >= room.capacity) {
    return res.status(400).json({ message: "Room is full" });
  }

  student.roomNo = roomNo;
  room.occupants += 1;

  res.json({ message: "Room assigned successfully", student });
});

// GET all complaints
app.get("/api/complaints", (req, res) => {
  res.json(complaints);
});

// ADD complaint
app.post("/api/complaints", (req, res) => {
  const complaint = {
    id: Date.now().toString(),
    studentId: req.body.studentId,
    studentName: req.body.studentName,
    issue: req.body.issue,
    status: "Pending"
  };

  complaints.push(complaint);
  res.status(201).json(complaint);
});

// RESOLVE complaint
app.put("/api/complaints/:id", (req, res) => {
  const complaint = complaints.find(c => c.id === req.params.id);

  if (!complaint) {
    return res.status(404).json({ message: "Complaint not found" });
  }

  complaint.status = "Resolved";
  res.json(complaint);
});

app.get("/api/stats", (req, res) => {
  res.json({
    totalStudents: students.length,
    inHostel: students.filter(s => s.status === "In Hostel").length,
    withRoom: students.filter(s => s.roomNo !== null).length,
    totalComplaints: complaints.length
  });
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
