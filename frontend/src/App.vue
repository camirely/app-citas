<template>
  <div class="min-h-screen bg-slate-100 font-sans">
    <header class="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div class="flex items-center">
          <div class="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
            <CalendarHeartIcon class="w-6 h-6 text-white" />
          </div>
          <h1 class="ml-3 text-2xl font-bold text-slate-900 tracking-tight">MediCitas</h1>
        </div>
        <div class="text-sm font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          Panel de Gestión
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div class="lg:col-span-1 lg:sticky lg:top-24">
          <AppointmentForm 
            :initial-data="editingAppointment" 
            @saved="onSaved" 
            @cancel="onCancel" 
          />
        </div>
        <div class="lg:col-span-2">
          <AppointmentList @edit="onEdit" />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CalendarHeartIcon } from 'lucide-vue-next';
import AppointmentForm from './components/AppointmentForm.vue';
import AppointmentList from './components/AppointmentList.vue';
import type { Appointment } from './stores/appointmentStore';

const editingAppointment = ref<Appointment | null>(null);

const onEdit = (app: Appointment) => {
  editingAppointment.value = app;
  // Scroll to top on mobile
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const onSaved = () => {
  editingAppointment.value = null;
};

const onCancel = () => {
  editingAppointment.value = null;
};
</script>
