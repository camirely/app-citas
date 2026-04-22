<template>
  <div class="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full">
    <div class="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <h3 class="text-lg font-semibold text-slate-900 flex items-center">
        <ListIcon class="w-5 h-5 mr-2 text-blue-600" />
        Listado de Citas
      </h3>
      
      <div class="flex flex-col sm:flex-row gap-3">
        <input type="date" v-model="localFilters.date" @change="applyFilters"
          class="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white" />
          
        <select v-model="localFilters.doctorName" @change="applyFilters"
          class="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
          <option value="">Todos los doctores</option>
          <option>Dr. Garcia</option>
          <option>Dr. Lopez</option>
          <option>Dra. Martinez</option>
        </select>
        
        <select v-model="localFilters.status" @change="applyFilters"
          class="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
          <option value="">Todos los estados</option>
          <option value="scheduled">Programadas</option>
          <option value="completed">Completadas</option>
          <option value="cancelled">Canceladas</option>
        </select>
      </div>
    </div>
    
    <div class="flex-1 overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <th class="px-6 py-4 font-medium">Paciente</th>
            <th class="px-6 py-4 font-medium">Doctor</th>
            <th class="px-6 py-4 font-medium">Fecha y Hora</th>
            <th class="px-6 py-4 font-medium">Estado</th>
            <th class="px-6 py-4 font-medium text-right">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="store.loading" class="bg-white">
            <td colspan="5" class="px-6 py-12 text-center text-slate-500">
              <Loader2Icon class="w-8 h-8 mx-auto animate-spin text-blue-500 mb-2" />
              Cargando citas...
            </td>
          </tr>
          <tr v-else-if="store.appointments.length === 0" class="bg-white">
            <td colspan="5" class="px-6 py-12 text-center text-slate-500">
              <CalendarIcon class="w-12 h-12 mx-auto text-slate-300 mb-3" />
              No se encontraron citas
            </td>
          </tr>
          <tr v-else v-for="app in store.appointments" :key="app._id" class="bg-white hover:bg-slate-50/80 transition-colors group">
            <td class="px-6 py-4">
              <div class="font-medium text-slate-900">{{ app.patientName }}</div>
              <div class="text-xs text-slate-500 mt-0.5 truncate max-w-[150px]">{{ app.reason || 'Sin motivo' }}</div>
            </td>
            <td class="px-6 py-4 text-sm text-slate-700">
              <div class="flex items-center">
                <div class="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold mr-2">
                  {{ app.doctorName.charAt(0) }}
                </div>
                {{ app.doctorName }}
              </div>
            </td>
            <td class="px-6 py-4 text-sm text-slate-600">
              <div class="font-medium text-slate-900">{{ formatDate(app.date) }}</div>
              <div class="text-xs mt-0.5 bg-slate-100 inline-block px-2 py-0.5 rounded text-slate-600">
                {{ app.startTime }} - {{ app.endTime }}
              </div>
            </td>
            <td class="px-6 py-4">
              <span :class="[
                'px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border',
                app.status === 'scheduled' ? 'bg-blue-50 text-blue-700 border-blue-200' : '',
                app.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : '',
                app.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' : ''
              ]">
                {{ statusLabels[app.status] }}
              </span>
            </td>
            <td class="px-6 py-4 text-right text-sm font-medium">
              <div class="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button @click="$emit('edit', app)" class="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                  <EditIcon class="w-4 h-4" />
                </button>
                <button @click="confirmDelete(app._id!)" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                  <Trash2Icon class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ListIcon, CalendarIcon, Loader2Icon, EditIcon, Trash2Icon } from 'lucide-vue-next';
import { useAppointmentStore, type Appointment } from '../stores/appointmentStore';

const store = useAppointmentStore();
const emit = defineEmits(['edit']);

const localFilters = ref({
  date: '',
  doctorName: '',
  status: ''
});

const statusLabels: Record<string, string> = {
  scheduled: 'Programada',
  completed: 'Completada',
  cancelled: 'Cancelada'
};

onMounted(() => {
  store.fetchAppointments();
});

const applyFilters = () => {
  store.setFilters(localFilters.value);
};

const formatDate = (dateString: string | Date) => {
  const d = new Date(dateString);
  return d.toLocaleDateString('es-ES', { 
    timeZone: 'UTC',
    weekday: 'short', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
};

const confirmDelete = async (id: string) => {
  if (confirm('¿Estás seguro de que deseas eliminar esta cita?')) {
    await store.deleteAppointment(id);
  }
};
</script>
