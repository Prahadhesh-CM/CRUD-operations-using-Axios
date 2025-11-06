import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointmentsRequest } from '../redux/slices/appointmentsSlice';
import AppointmentNotes from './AppointmentNotes';
import DoctorConfirmation from './DoctorConfirmation';

function MyAppointments() {
  const dispatch = useDispatch();
  const { published, loading, error, pollingStatus } = useSelector((state) => state.appointments);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);

  useEffect(() => {
    dispatch(fetchAppointmentsRequest());
  }, [dispatch]);

  const handleAddNotes = (appointment) => {
    setSelectedAppointment(appointment);
    setShowNotesModal(true);
  };

  const handleDoctorAction = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDoctorModal(true);
  };

  const getStatusBadge = (appointment) => {
    const status = appointment.status;
    const isPolling = pollingStatus[appointment.id]?.isPolling;
    
    let className = 'status-badge ';
    let text = status;
    
    if (status === 'pending') {
      className += 'status-pending';
      text = isPolling ? 'Pending (Polling...)' : 'Pending';
    } else if (status === 'confirmed') {
      className += 'status-confirmed';
      text = 'Confirmed';
    } else if (status === 'denied') {
      className += 'status-denied';
      text = 'Denied';
    }
    
    return <span className={className}>{text}</span>;
  };

  if (loading && published.length === 0) {
    return <div className="loading">Loading appointments...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="my-appointments">
      <h2>My Appointments</h2>
      
      {published.length === 0 ? (
        <div className="no-appointments">
          <p>No appointments yet. Book your first appointment above!</p>
        </div>
      ) : (
        <div className="appointments-list">
          {published.map((appointment) => (
            <div key={appointment.id} className="appointment-card">
              <div className="appointment-header">
                <h3>{appointment.patientName}</h3>
                {getStatusBadge(appointment)}
              </div>
              
              <div className="appointment-details">
                <div className="detail-row">
                  <strong>Doctor:</strong> {appointment.doctorName}
                </div>
                <div className="detail-row">
                  <strong>Date:</strong> {appointment.appointmentDate}
                </div>
                <div className="detail-row">
                  <strong>Time:</strong> {appointment.appointmentTime}
                </div>
                <div className="detail-row">
                  <strong>Reason:</strong> {appointment.reason}
                </div>
                <div className="detail-row">
                  <strong>Email:</strong> {appointment.patientEmail}
                </div>
                {appointment.patientPhone && (
                  <div className="detail-row">
                    <strong>Phone:</strong> {appointment.patientPhone}
                  </div>
                )}
                {appointment.notes && (
                  <div className="detail-row notes">
                    <strong>Notes:</strong> {appointment.notes}
                  </div>
                )}
              </div>

              <div className="appointment-actions">
                <button 
                  onClick={() => handleAddNotes(appointment)}
                  className="btn-notes"
                >
                  {appointment.notes ? 'Edit Notes' : 'Add Notes'}
                </button>
                
                {appointment.status === 'pending' && (
                  <button 
                    onClick={() => handleDoctorAction(appointment)}
                    className="btn-doctor-action"
                  >
                    Doctor Action
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showNotesModal && selectedAppointment && (
        <AppointmentNotes
          appointment={selectedAppointment}
          onClose={() => {
            setShowNotesModal(false);
            setSelectedAppointment(null);
          }}
        />
      )}

      {showDoctorModal && selectedAppointment && (
        <DoctorConfirmation
          appointment={selectedAppointment}
          onClose={() => {
            setShowDoctorModal(false);
            setSelectedAppointment(null);
          }}
        />
      )}
    </div>
  );
}

export default MyAppointments;
