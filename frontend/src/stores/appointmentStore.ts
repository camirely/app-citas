import { defineStore } from 'pinia';
import api from '../services/api';

export interface Appointment {
  _id?: string;
  patientName: string;
  doctorName: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export const useAppointmentStore = defineStore('appointments', {
  state: () => ({
    appointments: [] as Appointment[],
    loading: false,
    error: null as string | null,
    filters: {
      doctorName: '',
      date: '',
      status: '',
    }
  }),
  actions: {
    async fetchAppointments() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        if (this.filters.doctorName) params.append('doctorName', this.filters.doctorName);
        if (this.filters.date) params.append('date', this.filters.date);
        if (this.filters.status) params.append('status', this.filters.status);
        
        const response = await api.get(`/appointments?${params.toString()}`);
        this.appointments = response.data;
      } catch (err: any) {
        this.error = err.response?.data?.error || err.message;
      } finally {
        this.loading = false;
      }
    },
    async createAppointment(appointment: Appointment) {
      try {
        const response = await api.post('/appointments', appointment);
        await this.fetchAppointments();
        return response.data;
      } catch (err: any) {
        throw err;
      }
    },
    async updateAppointment(id: string, appointment: Partial<Appointment>) {
      try {
        const response = await api.put(`/appointments/${id}`, appointment);
        await this.fetchAppointments();
        return response.data;
      } catch (err: any) {
        throw err;
      }
    },
    async deleteAppointment(id: string) {
      try {
        await api.delete(`/appointments/${id}`);
        await this.fetchAppointments();
      } catch (err: any) {
        throw err;
      }
    },
    setFilters(filters: any) {
      this.filters = { ...this.filters, ...filters };
      this.fetchAppointments();
    }
  }
});
