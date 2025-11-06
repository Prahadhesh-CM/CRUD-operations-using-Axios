import { call, put, takeLatest } from 'redux-saga/effects';
import axios from 'axios';
import {
  fetchDoctorsRequest,
  fetchDoctorsSuccess,
  fetchDoctorsFailure,
} from '../slices/doctorsSlice';

const API_URL = 'http://localhost:5000';

function* fetchDoctorsSaga() {
  try {
    const response = yield call(axios.get, `${API_URL}/doctors`);
    yield put(fetchDoctorsSuccess(response.data));
  } catch (error) {
    yield put(fetchDoctorsFailure(error.message));
  }
}

export default function* doctorsWatcherSaga() {
  yield takeLatest(fetchDoctorsRequest.type, fetchDoctorsSaga);
}
