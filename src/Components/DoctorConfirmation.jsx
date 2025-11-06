import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateAppointmentStatusRequest } from '../redux/slices/appointmentsSlice';

function DoctorConfirmation({ appointment, onClose }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.appointments);

  const handleConfirm = () => {
    dispatch(updateAppointmentStatusRequest({ id: appointment.id, status: 'confirmed' }));
    setTimeout(() => {
      alert('Appointment confirmed!');
      onClose();
    }, 500);
  };

  const handleDeny = () => {
    dispatch(updateAppointmentStatusRequest({ id: appointment.id, status: 'denied' }));
    setTimeout(() => {
      alert('Appointment denied!');
      onClose();
    }, 500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content doctor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Doctor Confirmation</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="appointment-info">
            <h4>Appointment Details</h4>
            <p><strong>Patient:</strong> {appointment.patientName}</p>
            <p><strong>Email:</strong> {appointment.patientEmail}</p>
            {appointment.patientPhone && (
              <p><strong>Phone:</strong> {appointment.patientPhone}</p>
            )}
            <p><strong>Doctor:</strong> {appointment.doctorName}</p>
            <p><strong>Date:</strong> {appointment.appointmentDate}</p>
            <p><strong>Time:</strong> {appointment.appointmentTime}</p>
            <p><strong>Reason:</strong> {appointment.reason}</p>
          </div>

          <div className="confirmation-message">
            <p>As the doctor, would you like to accept or deny this appointment?</p>
          </div>
        </div>

        <div className="modal-footer doctor-actions">
          <button 
            onClick={handleDeny} 
            disabled={loading}
            className="btn-deny"
          >
            Deny
          </button>
          <button 
            onClick={handleConfirm} 
            disabled={loading}
            className="btn-confirm"
          >
            {loading ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorConfirmation;
