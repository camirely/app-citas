<template>
  <div class="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
    <div class="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
      <h3 class="text-lg font-semibold text-slate-900 flex items-center">
        <CalendarPlusIcon class="w-5 h-5 mr-2 text-blue-600" />
        {{ isEditing ? 'Editar Cita' : 'Nueva Cita' }}
      </h3>
    </div>
    
    <form @submit.prevent="submitForm" class="p-6 space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Paciente</label>
          <input v-model="form.patientName" type="text" required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white"
            placeholder="Nombre del paciente" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Doctor</label>
          <select v-model="form.doctorName" required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white">
            <option value="" disabled>Seleccione un doctor</option>
            <option>Dr. Garcia</option>
            <option>Dr. Lopez</option>
            <option>Dra. Martinez</option>
          </select>
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-slate-700 mb-1">Fecha</label>
          <input v-model="form.date" type="date" required :min="minDate"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Hora Inicio</label>
          <input v-model="form.startTime" type="time" required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Hora Fin</label>
          <input v-model="form.endTime" type="time" required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white" />
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-slate-700 mb-1">Motivo</label>
          <textarea v-model="form.reason" rows="2"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none bg-slate-50/50 focus:bg-white"
            placeholder="Breve motivo de la consulta"></textarea>
        </div>
        
        <div class="md:col-span-2" v-if="isEditing">
          <label class="block text-sm font-medium text-slate-700 mb-1">Estado</label>
          <select v-model="form.status"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-slate-50/50 focus:bg-white">
            <option value="scheduled">Programada</option>
            <option value="completed">Completada</option>
            <option value="cancelled">Cancelada</option>
          </select>
        </div>
      </div>

      <div v-if="timeError" class="text-sm text-red-600 flex items-center bg-red-50 p-3.5 rounded-xl border border-red-100">
        <AlertCircleIcon class="w-4 h-4 mr-2 flex-shrink-0" />
        {{ timeError }}
      </div>

      <div class="pt-5 flex justify-end space-x-3 border-t border-slate-100 mt-2">
        <button v-if="isEditing" type="button" @click="$emit('cancel')"
          class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors">
          Cancelar
        </button>
        <button type="submit" :disabled="loading"
          class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-200 flex items-center disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5">
          <Loader2Icon v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
          {{ isEditing ? 'Guardar Cambios' : 'Agendar Cita' }}
        </button>
      </div>
    </form>
    
    <ConflictAlert :show="showConflict" :conflicts="conflictData" @close="showConflict = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { CalendarPlusIcon, AlertCircleIcon, Loader2Icon } from 'lucide-vue-next';
import { useAppointmentStore, type Appointment } from '../stores/appointmentStore';
import ConflictAlert from './ConflictAlert.vue';

const props = defineProps<{
  initialData?: Appointment | null
}>();

const emit = defineEmits(['saved', 'cancel']);

const store = useAppointmentStore();
const loading = ref(false);
const showConflict = ref(false);
const conflictData = ref<Appointment[]>([]);
const timeError = ref('');

const defaultForm: Appointment = {
  patientName: '',
  doctorName: '',
  date: '',
  startTime: '',
  endTime: '',
  reason: '',
  status: 'scheduled'
};

const form = ref<Appointment>({ ...defaultForm });

const isEditing = computed(() => !!props.initialData?._id);

const minDate = computed(() => {
  const today = new Date();
  return today.toISOString().split('T')[0];
});

watch(() => props.initialData, (newVal) => {
  if (newVal) {
    const d = new Date(newVal.date);
    form.value = { 
      ...newVal, 
      date: d.toISOString().split('T')[0]
    };
  } else {
    form.value = { ...defaultForm };
  }
}, { immediate: true });

const submitForm = async () => {
  timeError.value = '';
  
  if (form.value.startTime >= form.value.endTime) {
    timeError.value = 'La hora de fin debe ser posterior a la hora de inicio.';
    return;
  }
  
  loading.value = true;
  try {
    if (isEditing.value && form.value._id) {
      await store.updateAppointment(form.value._id, form.value);
    } else {
      await store.createAppointment(form.value);
      form.value = { ...defaultForm }; // reset
    }
    emit('saved');
  } catch (err: any) {
    if (err.response?.status === 409 && err.response.data.conflicts) {
      conflictData.value = err.response.data.conflicts;
      showConflict.value = true;
    } else {
      timeError.value = err.response?.data?.error || 'Error al guardar la cita.';
    }
  } finally {
    loading.value = false;
  }
};
</script>
