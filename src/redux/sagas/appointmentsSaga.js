import { call, put, takeLatest, takeEvery, delay, race, take } from 'redux-saga/effects';
import axios from 'axios';
import {
  saveDraftRequest,
  saveDraftSuccess,
  saveDraftFailure,
  fetchDraftsRequest,
  fetchDraftsSuccess,
  fetchDraftsFailure,
  publishAppointmentRequest,
  publishAppointmentSuccess,
  publishAppointmentFailure,
  fetchAppointmentsRequest,
  fetchAppointmentsSuccess,
  fetchAppointmentsFailure,
  startPolling,
  updatePollingStatus,
  stopPolling,
  updateAppointmentStatusRequest,
  updateAppointmentStatusSuccess,
  updateAppointmentStatusFailure,
  saveNotesRequest,
  saveNotesSuccess,
  saveNotesFailure,
} from '../slices/appointmentsSlice';

const API_URL = 'http://localhost:5000';

// Save draft saga
function* saveDraftSaga(action) {
  try {
    const response = yield call(axios.post, `${API_URL}/appointmentDrafts`, action.payload);
    yield put(saveDraftSuccess(response.data));
  } catch (error) {
    yield put(saveDraftFailure(error.message));
  }
}

// Fetch drafts saga
function* fetchDraftsSaga() {
  try {
    const response = yield call(axios.get, `${API_URL}/appointmentDrafts`);
    yield put(fetchDraftsSuccess(response.data));
  } catch (error) {
    yield put(fetchDraftsFailure(error.message));
  }
}

// Publish appointment with retry and exponential backoff
function* publishAppointmentSaga(action) {
  const maxRetries = 3;
  const baseDelay = 1000; // 1 second
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const appointmentData = {
        ...action.payload,
        status: 'pending',
        createdAt: new Date().toISOString(),
        notes: '',
      };
      
      const response = yield call(axios.post, `${API_URL}/appointments`, appointmentData);
      
      // Also create status entry for polling
      yield call(axios.post, `${API_URL}/appointmentStatus`, {
        appointmentId: response.data.id,
        status: 'pending',
        updatedAt: new Date().toISOString(),
      });
      
      yield put(publishAppointmentSuccess(response.data));
      
      // Start polling for confirmation
      yield put(startPolling({ appointmentId: response.data.id }));
      
      return; // Success, exit retry loop
    } catch (error) {
      if (attempt === maxRetries - 1) {
        // Last attempt failed
        yield put(publishAppointmentFailure(error.message));
      } else {
        // Wait with exponential backoff before retry
        const delayTime = baseDelay * Math.pow(2, attempt);
        yield delay(delayTime);
      }
    }
  }
}

// Fetch appointments saga
function* fetchAppointmentsSaga() {
  try {
    const response = yield call(axios.get, `${API_URL}/appointments`);
    yield put(fetchAppointmentsSuccess(response.data));
  } catch (error) {
    yield put(fetchAppointmentsFailure(error.message));
  }
}

// Poll appointment status saga
function* pollAppointmentStatusSaga(action) {
  const { appointmentId } = action.payload;
  
  while (true) {
    try {
      // Wait 5 seconds before polling
      yield delay(5000);
      
      // Fetch appointment status
      const response = yield call(axios.get, `${API_URL}/appointments/${appointmentId}`);
      const status = response.data.status;
      
      yield put(updatePollingStatus({ appointmentId, status }));
      
      // Stop polling if status is confirmed or denied
      if (status === 'confirmed' || status === 'denied') {
        yield put(stopPolling({ appointmentId }));
        break;
      }
    } catch (error) {
      console.error('Polling error:', error);
      // Continue polling even on error
    }
  }
}

// Update appointment status (for doctor confirmation)
function* updateAppointmentStatusSaga(action) {
  try {
    const { id, status } = action.payload;
    
    // Update appointment
    const appointmentResponse = yield call(axios.get, `${API_URL}/appointments/${id}`);
    const updatedAppointment = {
      ...appointmentResponse.data,
      status,
    };
    yield call(axios.put, `${API_URL}/appointments/${id}`, updatedAppointment);
    
    // Update status tracking
    const statusResponse = yield call(axios.get, `${API_URL}/appointmentStatus`);
    const statusEntry = statusResponse.data.find(s => s.appointmentId === id);
    
    if (statusEntry) {
      yield call(axios.put, `${API_URL}/appointmentStatus/${statusEntry.id}`, {
        ...statusEntry,
        status,
        updatedAt: new Date().toISOString(),
      });
    }
    
    yield put(updateAppointmentStatusSuccess({ id, status }));
    yield put(updatePollingStatus({ appointmentId: id, status }));
  } catch (error) {
    yield put(updateAppointmentStatusFailure(error.message));
  }
}

// Save notes saga
function* saveNotesSaga(action) {
  try {
    const { id, notes } = action.payload;
    
    // Fetch current appointment
    const response = yield call(axios.get, `${API_URL}/appointments/${id}`);
    const updatedAppointment = {
      ...response.data,
      notes,
    };
    
    // Update appointment with notes
    yield call(axios.put, `${API_URL}/appointments/${id}`, updatedAppointment);
    
    yield put(saveNotesSuccess({ id, notes }));
  } catch (error) {
    yield put(saveNotesFailure(error.message));
  }
}

export default function* appointmentsWatcherSaga() {
  yield takeLatest(saveDraftRequest.type, saveDraftSaga);
  yield takeLatest(fetchDraftsRequest.type, fetchDraftsSaga);
  yield takeLatest(publishAppointmentRequest.type, publishAppointmentSaga);
  yield takeLatest(fetchAppointmentsRequest.type, fetchAppointmentsSaga);
  yield takeEvery(startPolling.type, pollAppointmentStatusSaga);
  yield takeLatest(updateAppointmentStatusRequest.type, updateAppointmentStatusSaga);
  yield takeLatest(saveNotesRequest.type, saveNotesSaga);
}
