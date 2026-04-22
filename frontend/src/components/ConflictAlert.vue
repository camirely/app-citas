<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-red-100">
      <div class="bg-red-50 p-5 flex items-center">
        <div class="flex-shrink-0 bg-red-100 rounded-full p-2 ring-4 ring-red-50">
          <AlertTriangleIcon class="w-6 h-6 text-red-600" />
        </div>
        <div class="ml-4">
          <h3 class="text-lg font-semibold text-red-900">Conflicto de Horarios</h3>
        </div>
      </div>
      <div class="p-6 max-h-[60vh] overflow-y-auto">
        <p class="text-sm text-slate-600 mb-5">
          La cita que intentas programar se solapa con las siguientes citas existentes:
        </p>
        <div class="space-y-4">
          <div v-for="conflict in conflicts" :key="conflict._id" class="bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <div class="font-semibold text-slate-900">{{ conflict.doctorName }}</div>
            <div class="text-sm text-slate-600 mt-2 flex items-center">
              <CalendarIcon class="w-4 h-4 mr-2 text-slate-400" />
              {{ new Date(conflict.date).toLocaleDateString() }}
            </div>
            <div class="text-sm text-slate-600 mt-1 flex items-center">
              <ClockIcon class="w-4 h-4 mr-2 text-slate-400" />
              {{ conflict.startTime }} - {{ conflict.endTime }}
            </div>
            <div class="text-sm mt-3 text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-100 font-medium">
              Paciente: {{ conflict.patientName }}
            </div>
          </div>
        </div>
      </div>
      <div class="bg-slate-50 px-6 py-4 flex flex-row-reverse border-t border-slate-200">
        <button type="button" class="inline-flex justify-center rounded-xl border border-transparent px-5 py-2.5 bg-red-600 text-sm font-semibold text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors" @click="$emit('close')">
          Entendido, cambiaré la hora
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertTriangleIcon, CalendarIcon, ClockIcon } from 'lucide-vue-next';
import type { Appointment } from '../stores/appointmentStore';

defineProps<{
  show: boolean;
  conflicts: Appointment[];
}>();

defineEmits(['close']);
</script>
