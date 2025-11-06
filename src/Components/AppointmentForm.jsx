import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveDraftRequest, publishAppointmentRequest } from '../redux/slices/appointmentsSlice';
import DoctorsList from './DoctorsList';

function AppointmentForm() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.appointments);
  
  const [formData, setFormData] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    doctorId: '',
    doctorName: '',
  });

  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const handleSelectDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData({
      ...formData,
      doctorId: doctor.id,
      doctorName: doctor.name,
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveDraft = () => {
    if (!formData.patientName || !formData.doctorId) {
      alert('Please fill in patient name and select a doctor');
      return;
    }

    const draftData = {
      ...formData,
      createdAt: new Date().toISOString(),
    };

    dispatch(saveDraftRequest(draftData));
    alert('Draft saved successfully!');
    resetForm();
  };

  const handlePublish = () => {
    if (!formData.patientName || !formData.patientEmail || !formData.appointmentDate || 
        !formData.appointmentTime || !formData.doctorId || !formData.reason) {
      alert('Please fill in all required fields');
      return;
    }

    dispatch(publishAppointmentRequest(formData));
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      appointmentDate: '',
      appointmentTime: '',
      reason: '',
      doctorId: '',
      doctorName: '',
    });
    setSelectedDoctor(null);
  };

  return (
    <div className="appointment-form-container">
      <h2>Book an Appointment</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <DoctorsList 
        onSelectDoctor={handleSelectDoctor} 
        selectedDoctorId={selectedDoctor?.id}
      />

      {selectedDoctor && (
        <div className="selected-doctor-info">
          <strong>Selected Doctor:</strong> {selectedDoctor.name} - {selectedDoctor.specialty}
        </div>
      )}

      <div className="form-section">
        <h3>Patient Information</h3>
        <div className="form-grid">
          <input
            type="text"
            name="patientName"
            placeholder="Patient Name *"
            value={formData.patientName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="patientEmail"
            placeholder="Patient Email *"
            value={formData.patientEmail}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="patientPhone"
            placeholder="Patient Phone"
            value={formData.patientPhone}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Appointment Details</h3>
        <div className="form-grid">
          <input
            type="date"
            name="appointmentDate"
            value={formData.appointmentDate}
            onChange={handleChange}
            required
          />
          <input
            type="time"
            name="appointmentTime"
            value={formData.appointmentTime}
            onChange={handleChange}
            required
          />
        </div>
        <textarea
          name="reason"
          placeholder="Reason for visit *"
          value={formData.reason}
          onChange={handleChange}
          rows="4"
          required
        />
      </div>

      <div className="form-actions">
        <button 
          onClick={handleSaveDraft} 
          disabled={loading}
          className="btn-draft"
        >
          Save as Draft
        </button>
        <button 
          onClick={handlePublish} 
          disabled={loading}
          className="btn-publish"
        >
          {loading ? 'Publishing...' : 'Publish Appointment'}
        </button>
      </div>
    </div>
  );
}

export default AppointmentForm;
