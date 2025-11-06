import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  drafts: [],
  published: [],
  loading: false,
  error: null,
  optimisticAppointment: null,
  pollingStatus: {},
  savingNotes: false,
  notesError: null,
};

const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    // Draft actions
    saveDraftRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    saveDraftSuccess: (state, action) => {
      state.loading = false;
      state.drafts.push(action.payload);
      state.error = null;
    },
    saveDraftFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Fetch drafts
    fetchDraftsRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDraftsSuccess: (state, action) => {
      state.loading = false;
      state.drafts = action.payload;
    },
    fetchDraftsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Publish appointment actions
    publishAppointmentRequest: (state, action) => {
      state.loading = true;
      state.error = null;
      // Optimistic update
      state.optimisticAppointment = {
        ...action.payload,
        id: `temp-${Date.now()}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      state.published.push(state.optimisticAppointment);
    },
    publishAppointmentSuccess: (state, action) => {
      state.loading = false;
      // Replace optimistic appointment with real one
      const index = state.published.findIndex(
        (apt) => apt.id === state.optimisticAppointment?.id
      );
      if (index !== -1) {
        state.published[index] = action.payload;
      }
      // Remove from drafts
      state.drafts = state.drafts.filter(
        (draft) => draft.id !== action.payload.draftId
      );
      state.optimisticAppointment = null;
      state.error = null;
    },
    publishAppointmentFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      // Rollback optimistic update
      if (state.optimisticAppointment) {
        state.published = state.published.filter(
          (apt) => apt.id !== state.optimisticAppointment.id
        );
        state.optimisticAppointment = null;
      }
    },

    // Fetch published appointments
    fetchAppointmentsRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAppointmentsSuccess: (state, action) => {
      state.loading = false;
      state.published = action.payload;
    },
    fetchAppointmentsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Polling status actions
    startPolling: (state, action) => {
      state.pollingStatus[action.payload.appointmentId] = {
        isPolling: true,
        status: 'pending',
      };
    },
    updatePollingStatus: (state, action) => {
      const { appointmentId, status } = action.payload;
      state.pollingStatus[appointmentId] = {
        isPolling: status === 'pending',
        status,
      };
      // Update appointment status in published list
      const appointment = state.published.find((apt) => apt.id === appointmentId);
      if (appointment) {
        appointment.status = status;
      }
    },
    stopPolling: (state, action) => {
      const { appointmentId } = action.payload;
      if (state.pollingStatus[appointmentId]) {
        state.pollingStatus[appointmentId].isPolling = false;
      }
    },

    // Update appointment status (for doctor confirmation)
    updateAppointmentStatusRequest: (state) => {
      state.loading = true;
    },
    updateAppointmentStatusSuccess: (state, action) => {
      state.loading = false;
      const { id, status } = action.payload;
      const appointment = state.published.find((apt) => apt.id === id);
      if (appointment) {
        appointment.status = status;
      }
    },
    updateAppointmentStatusFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Notes actions
    saveNotesRequest: (state) => {
      state.savingNotes = true;
      state.notesError = null;
    },
    saveNotesSuccess: (state, action) => {
      state.savingNotes = false;
      const { id, notes } = action.payload;
      const appointment = state.published.find((apt) => apt.id === id);
      if (appointment) {
        appointment.notes = notes;
      }
      state.notesError = null;
    },
    saveNotesFailure: (state, action) => {
      state.savingNotes = false;
      state.notesError = action.payload;
    },
  },
});

export const {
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
} = appointmentsSlice.actions;

export default appointmentsSlice.reducer;
