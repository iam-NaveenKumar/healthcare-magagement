import { useState, useEffect } from 'react';
import { FiSearch, FiPlus, FiMoreVertical, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../api/axios';
import Modal from '../components/Modal';
import '../styles/Patients.css';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: 'O+',
    address: ''
  });

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await api.get('/patients');
      setPatients(res.data.data || []);
    } catch (error) {
      console.error("Error fetching patients", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    try {
      await api.post('/patients', formData);
      setIsModalOpen(false);
      setFormData({
        firstName: '', lastName: '', email: '', phone: '', 
        dateOfBirth: '', gender: 'Male', bloodGroup: 'O+', address: ''
      });
      fetchPatients(); // Refresh list
    } catch (error) {
      console.error("Error creating patient", error);
      alert(error.response?.data?.message || "Error creating patient");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await api.delete(`/patients/${id}`);
        fetchPatients();
      } catch (error) {
        console.error("Error deleting patient", error);
        alert("Failed to delete patient. Admin role required.");
      }
    }
  };

  // Filter patients by search term
  const filteredPatients = patients.filter(p => 
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="patients-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Patient Management</h1>
          <p className="page-subtitle">Manage and view patient records</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Add New Patient
        </button>
      </div>

      <div className="table-card">
        <div className="toolbar">
          <div className="search-box">
            <FiSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search patients by name or ID..." 
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <button className="btn-outline">Filter</button>
            <button className="btn-outline">Export</button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Info</th>
                <th>Contact</th>
                <th>Vitals</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>Loading patients...</td></tr>
              ) : filteredPatients.length === 0 ? (
                <tr><td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>No patients found.</td></tr>
              ) : filteredPatients.map((patient) => {
                // Calculate age from DOB
                const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
                
                return (
                <tr key={patient._id} className="table-row">
                  <td>
                    <div className="patient-info">
                      <div className="patient-avatar">
                        {patient.firstName.charAt(0)}
                      </div>
                      <div>
                        <p className="patient-name">{patient.firstName} {patient.lastName}</p>
                        <p className="patient-id">{patient._id.substring(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="text-sm">{patient.phone}</p>
                    <p className="text-xs">{patient.email}</p>
                  </td>
                  <td>
                    <p className="text-sm">{age} yrs • {patient.gender}</p>
                    <p className="text-xs">Blood: <span className="text-red">{patient.bloodGroup}</span></p>
                  </td>
                  <td>
                    <span className="status-badge status-active">
                      Active
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="action-buttons">
                      <button className="action-btn btn-edit"><FiEdit2 /></button>
                      <button className="action-btn btn-delete" onClick={() => handleDelete(patient._id)}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
        
        <div className="pagination">
          <p>Showing {filteredPatients.length} patients</p>
        </div>
      </div>

      {/* Add Patient Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Patient"
        onSubmit={handleAddPatient}
        submitText="Save Patient"
      >
        <div className="form-grid">
          <div style={{display: 'flex', gap: '16px'}}>
            <div className="form-group" style={{flex: 1}}>
              <label>First Name</label>
              <input type="text" name="firstName" required value={formData.firstName} onChange={handleInputChange} />
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Last Name</label>
              <input type="text" name="lastName" required value={formData.lastName} onChange={handleInputChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" required value={formData.email} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange} />
          </div>
          <div style={{display: 'flex', gap: '16px'}}>
            <div className="form-group" style={{flex: 1}}>
              <label>Date of Birth</label>
              <input type="date" name="dateOfBirth" required value={formData.dateOfBirth} onChange={handleInputChange} />
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleInputChange}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Blood Group</label>
              <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange}>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input type="text" name="address" required value={formData.address} onChange={handleInputChange} />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Patients;
