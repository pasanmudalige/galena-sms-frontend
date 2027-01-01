<template>
  <q-page padding>
    <div class="wrap">
      <div class="row items-center justify-between">
        <h4 class="q-my-md text-weight-bold">Live classes</h4>
        <q-btn flat round icon="refresh" aria-label="Refresh" @click="load" />
      </div>
      <p class="text-grey-8">
        Sri Lanka time · Personal Zoom links open one hour before class. Please do not share or
        record.
      </p>
      <q-banner v-if="error" class="bg-red-1 text-negative">{{ error }}</q-banner>
      <q-banner v-else-if="!items.length" class="bg-blue-1">{{
        loading ? 'Checking your schedule…' : 'No upcoming online sessions.'
      }}</q-banner>
      <q-card v-for="m in items" :key="m.id" flat bordered class="q-mb-md q-pa-lg">
        <q-badge :color="Date.parse(m.start) <= now ? 'teal' : 'primary'">{{
          Date.parse(m.start) <= now ? 'Scheduled now' : 'Upcoming'
        }}</q-badge>
        <div class="text-h6 q-mt-sm">{{ m.topic }}</div>
        <p>
          {{
            new Date(m.start).toLocaleString('en-GB', {
              dateStyle: 'full',
              timeStyle: 'short',
              timeZone: 'Asia/Colombo',
            })
          }}
        </p>
        <div v-if="!m.allowed" class="text-negative">{{ m.reason }}</div>
        <template v-else>
          <p v-if="m.deferred" class="text-orange-10">Payment pending · Grace period applies</p>
          <q-btn
            unelevated
            color="primary"
            icon="videocam"
            label="Join live class"
            :loading="joining === m.id"
            :disable="Date.parse(m.start) > now + 3600000"
            @click="join(m.id)"
          />
        </template>
      </q-card>
    </div>
  </q-page>
</template>
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from 'src/boot/axios'
const items = ref([]),
  error = ref(''),
  loading = ref(true),
  joining = ref(null),
  now = ref(Date.now())
let timer
async function load() {
  now.value = Date.now()
  try {
    items.value = (await api.get('/zoom/mine')).data
    error.value = ''
  } catch (e) {
    error.value = e.response?.data?.message || 'Unable to load classes.'
  } finally {
    loading.value = false
  }
}
async function join(id) {
  joining.value = id
  try {
    const { data } = await api.post('/zoom/mine/' + id)
    window.location.assign(data.link)
  } catch (e) {
    error.value = e.response?.data?.message || 'Unable to join. Contact the administrator.'
  } finally {
    joining.value = null
  }
}
onMounted(() => {
  load()
  timer = setInterval(load, 30000)
})
onUnmounted(() => clearInterval(timer))
</script>
<style scoped>
.wrap {
  max-width: 780px;
  margin: auto;
}
</style>
