import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveNotesRequest } from '../redux/slices/appointmentsSlice';

function AppointmentNotes({ appointment, onClose }) {
  const dispatch = useDispatch();
  const { savingNotes, notesError } = useSelector((state) => state.appointments);
  const [notes, setNotes] = useState(appointment.notes || '');

  const handleSave = () => {
    if (!notes.trim()) {
      alert('Please enter some notes');
      return;
    }

    dispatch(saveNotesRequest({ id: appointment.id, notes }));
    
    setTimeout(() => {
      if (!notesError) {
        alert('Notes saved successfully!');
        onClose();
      }
    }, 500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Patient Notes</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="appointment-info">
            <p><strong>Patient:</strong> {appointment.patientName}</p>
            <p><strong>Doctor:</strong> {appointment.doctorName}</p>
            <p><strong>Date:</strong> {appointment.appointmentDate} at {appointment.appointmentTime}</p>
          </div>

          {notesError && <div className="error-message">{notesError}</div>}

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter patient notes here..."
            rows="8"
            className="notes-textarea"
          />
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn-cancel">
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            disabled={savingNotes}
            className="btn-save"
          >
            {savingNotes ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppointmentNotes;
