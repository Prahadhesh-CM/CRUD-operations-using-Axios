import { all } from 'redux-saga/effects';
import doctorsWatcherSaga from './doctorsSaga';
import appointmentsWatcherSaga from './appointmentsSaga';

export default function* rootSaga() {
  yield all([
    doctorsWatcherSaga(),
    appointmentsWatcherSaga(),
  ]);
}
