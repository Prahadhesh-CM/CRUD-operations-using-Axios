import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorsRequest } from '../redux/slices/doctorsSlice';

function DoctorsList({ onSelectDoctor, selectedDoctorId }) {
  const dispatch = useDispatch();
  const { list, loading, error } = useSelector((state) => state.doctors);

  useEffect(() => {
    dispatch(fetchDoctorsRequest());
  }, [dispatch]);

  if (loading) {
    return <div className="loading">Loading doctors...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="doctors-list">
      <h3>Available Doctors</h3>
      <div className="doctors-grid">
        {list.map((doctor) => (
          <div
            key={doctor.id}
            className={`doctor-card ${selectedDoctorId === doctor.id ? 'selected' : ''}`}
            onClick={() => onSelectDoctor(doctor)}
          >
            <h4>{doctor.name}</h4>
            <p className="specialty">{doctor.specialty}</p>
            <p className="email">{doctor.email}</p>
            <span className={`status ${doctor.available ? 'available' : 'unavailable'}`}>
              {doctor.available ? 'Available' : 'Unavailable'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorsList;
