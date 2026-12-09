
import { useEffect, useState } from "react";
import "./App.css";


const today = () => {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const initialPatients = [
  { id: 1, name: "Aarav Sharma", age: 32, room: "R-101", status: "Admitted" },
  { id: 2, name: "Priya Patel", age: 27, room: "R-102", status: "Admitted" },
  { id: 3, name: "Rahul Mehta", age: 41, room: "R-103", status: "Admitted" },
];

function App() {
  const [patients, setPatients] = useState(() =>
    JSON.parse(localStorage.getItem("vitacare-patients")) || initialPatients
  );

  const [records, setRecords] = useState(() =>
    JSON.parse(localStorage.getItem("vitacare-records")) || []
  );

  const [activePage, setActivePage] = useState("temperature");

  const [selectedPatient, setSelectedPatient] = useState("");
  const [temperature, setTemperature] = useState("");
  const [nurseNote, setNurseNote] = useState("");
  const [doctorNote, setDoctorNote] = useState("");

  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState("");
  const [newRoom, setNewRoom] = useState("");

  useEffect(() => {
    localStorage.setItem("vitacare-patients", JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem("vitacare-records", JSON.stringify(records));
  }, [records]);

  const activePatients = patients.filter(
    (patient) => patient.status === "Admitted"
  );

  const todaysRecords = records.filter((record) => record.date === today());

  const pendingReviews = todaysRecords.filter(
    (record) => !record.reviewed
  );

  function addPatient(e) {
    e.preventDefault();

    if (!newName.trim() || !newAge || !newRoom.trim()) {
      alert("Please fill in all patient details.");
      return;
    }

    if (patients.some((p) => p.room.toLowerCase() === newRoom.trim().toLowerCase() && p.status === "Admitted")) {
      alert("This room is already occupied.");
      return;
    }

    setPatients([
      ...patients,
      {
        id: Date.now(),
        name: newName.trim(),
        age: Number(newAge),
        room: newRoom.trim(),
        status: "Admitted",
      },
    ]);

    setNewName("");
    setNewAge("");
    setNewRoom("");
  }

  function saveTemperature(e) {
    e.preventDefault();

    const patientId = Number(selectedPatient);

    if (!patientId || !temperature || Number(temperature) < 30 || Number(temperature) > 45) {
      alert("Please select a patient and enter a valid temperature.");
      return;
    }

    const alreadyRecorded = records.some(
      (record) =>
        record.patientId === patientId && record.date === today()
    );

    if (alreadyRecorded) {
      alert("Today's temperature has already been recorded for this patient.");
      return;
    }

    setRecords([
      ...records,
      {
        id: Date.now(),
        patientId,
        temperature: Number(temperature),
        date: today(),
        nurseNote,
        reviewed: false,
        doctorNote: "",
        recoveryApproved: false,
      },
    ]);

    setTemperature("");
    setNurseNote("");
    setSelectedPatient("");

    alert("Temperature saved. The doctor can now review this patient.");
  }

  function getPatient(patientId) {
    return patients.find((p) => p.id === patientId);
  }

  function getFeverFreeDays(patientId) {
    const patientRecords = records
      .filter((r) => r.patientId === patientId)
      .sort((a, b) => b.date.localeCompare(a.date));

    let streak = 0;
    let expectedDate = new Date(`${today()}T12:00:00`);

    for (const record of patientRecords) {
      
function getFeverFreeDays(patientId) {
  const patientRecords = records
    .filter((r) => r.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));

  let streak = 0;
  let expectedDate = new Date(`${today()}T12:00:00`);

  for (const record of patientRecords) {
    if (
      record.date !== expectedDate.toISOString().slice(0, 10) ||
      record.temperature >= 37.5
    ) {
      break;
    }

    streak++;
    expectedDate.setDate(expectedDate.getDate() - 1);
  }

  return streak;
}


      if (
        record.date !== expectedDate.toISOString().slice(0, 10) ||
        record.temperature >= 37.5
      ) {
        break;
      }

      streak++;
      expectedDate.setDate(expectedDate.getDate() - 1);
    }

    return streak;
  }

  function reviewRecord(recordId) {
    if (!doctorNote.trim()) {
      alert("Please enter a doctor review note.");
      return;
    }

    setRecords((previous) =>
      previous.map((record) =>
        record.id === recordId
          ? { ...record, reviewed: true, doctorNote }
          : record
      )
    );

    setDoctorNote("");
  }

  function approveRecovery(patientId) {
    const eligible = getFeverFreeDays(patientId) >= 3;

    if (!eligible) {
      alert("Patient needs three consecutive fever-free days.");
      return;
    }

    const latestRecord = records
      .filter((r) => r.patientId === patientId)
      .sort((a, b) => b.date.localeCompare(a.date))[0];

    if (!latestRecord?.reviewed) {
      alert("The latest temperature must be reviewed by the doctor first.");
      return;
    }

    setRecords((previous) =>
      previous.map((record) =>
        record.id === latestRecord.id
          ? { ...record, recoveryApproved: true }
          : record
      )
    );

    alert("Recovery approved by doctor. Staff can now discharge the patient.");
  }

  function dischargePatient(patientId) {
    const approved = records.some(
      (r) => r.patientId === patientId && r.recoveryApproved
    );

    if (!approved) {
      alert("Doctor approval is required before discharge.");
      return;
    }

    setPatients((previous) =>
      previous.map((patient) =>
        patient.id === patientId
          ? { ...patient, status: "Discharged" }
          : patient
      )
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>✚ VitaCare</h1>
          <p>Quarantine & Patient Management</p>
        </div>
        <span className="role-label">Facility Staff Portal</span>
      </header>

      <section className="summary">
        <div className="summary-card">
          <span>Total Capacity</span>
          <h2>74</h2>
        </div>
        <div className="summary-card">
          <span>Occupied Beds</span>
          <h2>{activePatients.length}</h2>
        </div>
        <div className="summary-card">
          <span>Available Beds</span>
          <h2>{74 - activePatients.length}</h2>
        </div>
        <div className="summary-card">
          <span>Pending Reviews</span>
          <h2>{pendingReviews.length}</h2>
        </div>
      </section>

      <nav className="navigation">
        <button
          className={activePage === "temperature" ? "selected" : ""}
          onClick={() => setActivePage("temperature")}
        >
          🌡 Temperature Records
        </button>

        <button
          className={activePage === "doctor" ? "selected" : ""}
          onClick={() => setActivePage("doctor")}
        >
          🩺 Doctor Reviews
        </button>

        <button
          className={activePage === "patients" ? "selected" : ""}
          onClick={() => setActivePage("patients")}
        >
          👥 Patients & Discharge
        </button>
      </nav>

      <main className="content">
        {activePage === "temperature" && (
          <section>
            <h2>Nurse Temperature Recording</h2>
            <p className="muted">
              Record one temperature reading per patient per day.
            </p>

            <form className="panel form" onSubmit={saveTemperature}>
              <label>Select Patient</label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                required
              >
                <option value="">Choose patient</option>
                {activePatients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} — {patient.room}
                  </option>
                ))}
              </select>

              <label>Date</label>
              <input type="date" value={today()} disabled />

              <label>Body Temperature (°C)</label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="45"
                placeholder="Example: 37.2"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                required
              />

              <label>Nurse Notes</label>
              <textarea
                placeholder="Enter symptoms, observations or notes..."
                value={nurseNote}
                onChange={(e) => setNurseNote(e.target.value)}
              />

              <button className="primary-button" type="submit">
                Save Temperature
              </button>
            </form>

            <h3>Today's Temperature Records</h3>
            <div className="panel">
              {todaysRecords.length === 0 ? (
                <p className="muted">No temperature readings recorded today.</p>
              ) : (
                todaysRecords.map((record) => (
                  <div className="record-row" key={record.id}>
                    <div>
                      <strong>{getPatient(record.patientId)?.name || "Patient"}</strong>
                      <p className="muted">{record.date} · {record.nurseNote || "No notes"}</p>
                    </div>
                    <strong>{record.temperature} °C</strong>
                    <span className={record.reviewed ? "status green" : "status orange"}>
                      {record.reviewed ? "Reviewed" : "Awaiting doctor"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activePage === "doctor" && (
          <section>
            <h2>Doctor Review</h2>
            <p className="muted">
              Patients appear here after their nurse records today's temperature.
            </p>

            <div className="panel">
              <h3>Pending Reviews ({pendingReviews.length})</h3>

              {pendingReviews.length === 0 ? (
                <p className="muted">No pending doctor reviews today.</p>
              ) : (
                pendingReviews.map((record) => (
                  <div className="review-card" key={record.id}>
                    <h3>{getPatient(record.patientId)?.name}</h3>
                    <p>Temperature: <strong>{record.temperature} °C</strong></p>
                    <p>Date: {record.date}</p>
                    <p>Nurse note: {record.nurseNote || "No notes"}</p>

                    <label>Doctor's Review</label>
                    <textarea
                      placeholder="Enter medical observations and treatment advice..."
                      value={doctorNote}
                      onChange={(e) => setDoctorNote(e.target.value)}
                    />

                    <button
                      className="primary-button"
                      onClick={() => reviewRecord(record.id)}
                    >
                      Submit Review
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activePage === "patients" && (
          <section>
            <h2>Patient Management</h2>
            <p className="muted">Register patients and manage discharge.</p>

            <form className="panel form" onSubmit={addPatient}>
              <h3>Admit New Patient</h3>

              <label>Patient Name</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name"
                required
              />

              <label>Age</label>
              <input
                type="number"
                min="0"
                value={newAge}
                onChange={(e) => setNewAge(e.target.value)}
                placeholder="Age"
                required
              />

              <label>Room Number</label>
              <input
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                placeholder="Example: R-104"
                required
              />

              <button className="primary-button" type="submit">
                Add Patient
              </button>
            </form>

            <div className="panel">
              <h3>Patient List</h3>

              {patients.map((patient) => {
                const days = getFeverFreeDays(patient.id);
                const latest = records
                  .filter((r) => r.patientId === patient.id)
                  .sort((a, b) => b.date.localeCompare(a.date))[0];

                return (
                  <div className="patient-row" key={patient.id}>
                    <div>
                      <strong>{patient.name}</strong>
                      <p className="muted">
                        Age {patient.age} · Room {patient.room} · {patient.status}
                      </p>
                      <p className="muted">
                        Consecutive fever-free days: {days}/3
                      </p>
                      {latest?.recoveryApproved && (
                        <span className="status green">Doctor approved recovery</span>
                      )}
                    </div>

                    {patient.status === "Admitted" && (
                      <div className="actions">
                        {days >= 3 && latest?.reviewed && !latest.recoveryApproved && (
                          <button
                            className="secondary-button"
                            onClick={() => approveRecovery(patient.id)}
                          >
                            Approve Recovery
                          </button>
                        )}

                        {records.some(
                          (r) => r.patientId === patient.id && r.recoveryApproved
                        ) && (
                          <button
                            className="primary-button"
                            onClick={() => dischargePatient(patient.id)}
                          >
                            Complete Discharge
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
