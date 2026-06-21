import { useState, useEffect } from 'react';
import { FiSearch, FiPlus, FiPhone, FiMail, FiStar } from 'react-icons/fi';
import api from '../api/axios';
import Modal from '../components/Modal';
import '../styles/Patients.css'; // Reuse some layout styles
import '../styles/Doctors.css';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialization: 'Cardiology',
    experience: '',
    consultationFee: ''
  });

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await api.get('/doctors');
      setDoctors(res.data.data || []);
    } catch (error) {
      console.error("Error fetching doctors", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', formData);
      setIsModalOpen(false);
      setFormData({
        firstName: '', lastName: '', email: '', phone: '', 
        specialization: 'Cardiology', experience: '', consultationFee: ''
      });
      fetchDoctors(); // Refresh list
    } catch (error) {
      console.error("Error creating doctor", error);
      alert(error.response?.data?.message || "Error creating doctor");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await api.delete(`/doctors/${id}`);
        fetchDoctors();
      } catch (error) {
        console.error("Error deleting doctor", error);
        alert("Failed to delete doctor. Admin role required.");
      }
    }
  };

  // Filter doctors by search term
  const filteredDoctors = doctors.filter(d => 
    `${d.firstName} ${d.lastName} ${d.specialization}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="doctors-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Directory</h1>
          <p className="page-subtitle">Manage hospital doctors and their availability</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Add New Doctor
        </button>
      </div>

      <div className="table-card" style={{ overflow: 'visible' }}>
        <div className="toolbar" style={{ borderBottom: 'none', borderRadius: '16px' }}>
          <div className="search-box">
            <FiSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search doctors by name or department..." 
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select className="select-input">
              <option value="">All Departments</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>
        </div>
      </div>

      <div className="doctors-grid">
        {loading ? (
          <p style={{padding: '20px'}}>Loading doctors...</p>
        ) : filteredDoctors.length === 0 ? (
          <p style={{padding: '20px'}}>No doctors found.</p>
        ) : filteredDoctors.map((doctor) => (
          <div key={doctor._id} className="doctor-card">
            <div className="card-header"></div>
            
            <div className="card-body">
              <div className="doctor-avatar-container">
                <div className="doctor-avatar">
                  {doctor.lastName.charAt(0)}
                </div>
              </div>
              
              <div className="doctor-info-top">
                <div className="doctor-title-row">
                  <h3 className="doctor-name">Dr. {doctor.firstName} {doctor.lastName}</h3>
                  <p className="doctor-dept">{doctor.specialization}</p>
                  <span className="status-tag tag-available">
                    Available
                  </span>
                </div>
                
                <div className="doctor-stats">
                  <div className="rating">
                    <FiStar className="star-icon" />
                    <span className="rating-val">4.9</span>
                  </div>
                  <div className="dot"></div>
                  <div>{doctor.experience} yrs exp</div>
                </div>

                <div className="contact-info">
                  <div className="contact-item">
                    <FiPhone className="contact-icon" />
                    {doctor.phone}
                  </div>
                  <div className="contact-item">
                    <FiMail className="contact-icon" />
                    <span className="truncate">{doctor.email}</span>
                  </div>
                </div>
                
                <div style={{display: 'flex', gap: '8px', width: '100%', marginTop: '24px'}}>
                  <button className="btn-profile" style={{flex: 1}}>
                    View Profile
                  </button>
                  <button onClick={() => handleDelete(doctor._id)} className="btn-profile" style={{width: 'auto', backgroundColor: '#fef2f2', color: '#ef4444', borderColor: '#fecaca'}}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Doctor Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Doctor"
        onSubmit={handleAddDoctor}
        submitText="Save Doctor"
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
              <label>Specialization</label>
              <select name="specialization" value={formData.specialization} onChange={handleInputChange}>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Dermatology">Dermatology</option>
                <option value="General Practice">General Practice</option>
              </select>
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Years Exp.</label>
              <input type="number" name="experience" required value={formData.experience} onChange={handleInputChange} />
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label>Consult Fee ($)</label>
              <input type="number" name="consultationFee" required value={formData.consultationFee} onChange={handleInputChange} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Doctors;
