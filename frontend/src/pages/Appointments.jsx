import { useState, useEffect } from 'react';
import { FiCalendar, FiClock, FiSearch, FiFilter, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import api from '../api/axios';
import Modal from '../components/Modal';
import '../styles/Patients.css'; // Reusing page layout styles
import '../styles/Appointments.css';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patientsList, setPatientsList] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    date: '',
    time: '09:00 AM'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [aptRes, patRes, docRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients'),
        api.get('/doctors')
      ]);
      setAppointments(aptRes.data.data || []);
      setPatientsList(patRes.data.data || []);
      setDoctorsList(docRes.data.data || []);
    } catch (error) {
      console.error("Error fetching data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', formData);
      setIsModalOpen(false);
      setFormData({ patient: '', doctor: '', date: '', time: '09:00 AM' });
      fetchData(); // Refresh list
    } catch (error) {
      console.error("Error creating appointment", error);
      alert("Failed to create appointment.");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      fetchData();
    } catch (error) {
      console.error("Error updating status", error);
      alert("Failed to update status.");
    }
  };

  return (
    <div className="appointments-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Manage hospital schedules and bookings</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiCalendar /> Book Appointment
        </button>
      </div>

      <div className="table-card">
        <div className="toolbar">
          <div className="apt-tabs">
            <button className="tab-btn tab-active">Upcoming</button>
            <button className="tab-btn">Pending (12)</button>
            <button className="tab-btn">Past</button>
          </div>
          
          <div className="filter-group" style={{ width: '100%', maxWidth: '350px' }}>
            <div className="search-box">
              <FiSearch className="search-icon" />
              <input type="text" placeholder="Search..." className="search-input" />
            </div>
            <button className="filter-btn"><FiFilter /></button>
          </div>
        </div>

        <div className="apt-list">
          {loading ? (
            <p style={{padding: '24px'}}>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p style={{padding: '24px'}}>No appointments scheduled.</p>
          ) : appointments.map((apt) => {
            const aptDate = new Date(apt.date);
            
            return (
            <div key={apt._id} className="apt-item">
              <div className="apt-info-group">
                <div className="apt-date-box">
                  <span className="apt-day">{aptDate.getDate()}</span>
                  <span className="apt-month">{aptDate.toLocaleString('default', { month: 'short' })}</span>
                </div>
                
                <div className="apt-details">
                  <h3>{apt.patient?.firstName ? `${apt.patient.firstName} ${apt.patient.lastName}` : apt.patient}</h3>
                  <p className="apt-type">Checkup</p>
                  
                  <div className="apt-time-doc">
                    <div className="apt-time">
                      <FiClock className="time-icon" /> {apt.time}
                    </div>
                    <div className="dot"></div>
                    <div className="apt-doc">
                      With Dr. {apt.doctor?.lastName || apt.doctor}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="apt-actions-group">
                <span className={`apt-status ${
                  apt.status === 'Confirmed' ? 'status-active' : 
                  apt.status === 'Pending' ? 'status-default' : 
                  apt.status === 'Cancelled' ? 'status-critical' : 
                  'status-default'
                }`}>
                  {apt.status}
                </span>
                
                <div className="apt-action-btns">
                  <button onClick={() => updateStatus(apt._id, 'Confirmed')} className="apt-btn btn-confirm" title="Confirm">
                    <FiCheckCircle className="icon-lg" />
                  </button>
                  <button onClick={() => updateStatus(apt._id, 'Cancelled')} className="apt-btn btn-cancel" title="Cancel">
                    <FiXCircle className="icon-lg" />
                  </button>
                </div>
              </div>
            </div>
          )})}
        </div>
      </div>

      {/* Book Appointment Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Book Appointment"
        onSubmit={handleAddAppointment}
        submitText="Book Now"
      >
        <div className="form-grid">
          <div className="form-group">
            <label>Select Patient</label>
            <select name="patient" required value={formData.patient} onChange={handleInputChange}>
              <option value="">-- Select Patient --</option>
              {patientsList.map(p => (
                <option key={p._id} value={p._id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Select Doctor</label>
            <select name="doctor" required value={formData.doctor} onChange={handleInputChange}>
              <option value="">-- Select Doctor --</option>
              {doctorsList.map(d => (
                <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName} ({d.specialization})</option>
              ))}
            </select>
          </div>
          <div style={{display: 'flex', gap: '16px'}}>
            <div className="form-group" style={{flex: 1}}>
              <label>Date</label>
              <input type="date" name="date" required value={formData.date} onChange={handleInputChange} />
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Time</label>
              <select name="time" required value={formData.time} onChange={handleInputChange}>
                <option value="09:00 AM">09:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="01:00 PM">01:00 PM</option>
                <option value="02:00 PM">02:00 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="04:00 PM">04:00 PM</option>
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Appointments;
