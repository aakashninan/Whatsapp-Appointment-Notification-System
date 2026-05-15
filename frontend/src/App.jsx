import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // Ensure the CSS you provided is in this file

function App() {
  const [user, setUser] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({ patientName: '', phoneNumber: '', date: '' });

  const API_URL = "http://localhost:5001/api/appointments";

  useEffect(() => {
    if (user?.role === 'admin') fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(API_URL);
      setAppointments(res.data);
    } catch (err) { console.error(err); }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const role = emailInput.endsWith('@hospital.com') ? 'admin' : 'patient';
    setUser({ email: emailInput, role });
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, formData);
      alert("✅ Appointment Booked!");
      setFormData({ patientName: '', phoneNumber: '', date: '' });
    } catch (err) { alert("❌ Booking failed."); }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`${API_URL}/approve/${id}`);
      alert("📲 WhatsApp Notification Sent!");
      fetchAppointments();
    } catch (err) { alert("❌ Approval failed."); }
  };

  // Common UI Styles using your CSS Variables
  const cardStyle = {
    background: 'var(--bg)',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow)',
    borderRadius: '12px',
    padding: '24px'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    margin: '8px 0',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    background: 'var(--bg)',
    color: 'var(--text)',
    boxSizing: 'border-box'
  };

  const btnPrimary = {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '500',
    marginTop: '16px'
  };

  // --- LOGIN VIEW ---
  if (!user) {
    return (
      <div id="root" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ ...cardStyle, width: '400px' }}>
          <h1 style={{ fontSize: '42px', lineHeight: '1.2', margin: '0 0 10px 0' }}>
          Notification System</h1><br></br>
          <p style={{ marginBottom: '24px' }}>Please sign in to continue</p>
          <form onSubmit={handleLogin}>
            <input 
              style={inputStyle}
              type="email" 
              placeholder="emailid"
              required 
              onChange={(e) => setEmailInput(e.target.value)} 
            />
            <button type="submit" style={btnPrimary}>Login</button>
          </form>
        </div>
      </div>
    );
  }

  // --- PATIENT VIEW ---
  if (user.role === 'patient') {
    return (
      <div id="root">
        <header style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
          <h2>Patient Portal</h2>
          <button onClick={() => setUser(null)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>Logout</button>
        </header>
        <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
          <div style={{ ...cardStyle, width: '100%', maxWidth: '500px' }}>
            <h2>New Appointment</h2>
            <form onSubmit={handleBooking}>
              <input style={inputStyle} placeholder="Patient Name" value={formData.patientName} onChange={e => setFormData({...formData, patientName: e.target.value})} />
              <input style={inputStyle} placeholder="WhatsApp Phone (+91...)" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
              <input style={inputStyle} type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              <button type="submit" style={btnPrimary}>Request Appointment</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- ADMIN VIEW ---
  return (
    <div id="root">
      <header style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Hospital Admin</h2>
        <button onClick={() => setUser(null)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>Logout</button>
      </header>
      <main style={{ padding: '40px' }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>Incoming Requests</h2>
            <code className="counter">{appointments.length} total</code>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '12px' }}>Patient</th>
                <th style={{ padding: '12px' }}>Contact</th>
                <th style={{ padding: '12px' }}>Date</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(appt => (
                <tr key={appt._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px', color: 'var(--text-h)' }}>{appt.patientName}</td>
                  <td style={{ padding: '12px' }}><code>{appt.phoneNumber}</code></td>
                  <td style={{ padding: '12px' }}>{appt.date}</td>
                  <td style={{ padding: '12px' }}>
                    {appt.status === 'pending' ? (
                      <button 
                        onClick={() => handleApprove(appt._id)}
                        style={{ ...btnPrimary, marginTop: 0, padding: '8px 16px', fontSize: '14px' }}
                      >
                        Approve
                      </button>
                    ) : (
                      <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Approved ✅</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default App;