<template>
  <q-page padding>
    <div class="online">
      <header class="row items-center justify-between q-mb-md">
        <div>
          <div class="text-overline text-primary">GALENA · ZOOM PRO</div>
          <h4 class="q-ma-none text-weight-bold">Online classes</h4>
        </div>
        <div>
          <q-btn flat icon="refresh" label="Refresh" @click="run(load)" /><q-btn
            color="primary"
            unelevated
            icon="add"
            label="Schedule"
            :disable="!state.configured"
            @click="schedule = true"
          />
        </div>
      </header>
      <q-banner v-if="!state.configured" rounded class="bg-orange-1 q-mb-md"
        >Zoom is not connected. Configure the backend credentials, alias domain and encryption key
        first.</q-banner
      >
      <q-card flat bordered class="q-mb-md">
        <q-expansion-item label="Connection, scheduling and payment rules" icon="tune">
          <q-card-section class="q-gutter-sm">
            <q-btn outline color="primary" label="Test host connection" @click="run(testHost)" />
            <p>
              Disable and lock computer and cloud recording in Zoom before the first class. All
              times are Sri Lanka time.
            </p>
            <q-select
              outlined
              dense
              label="Policy"
              :options="[{ id: 0, class_name: 'Global default' }, ...state.classes]"
              v-model="policyId"
              option-label="class_name"
              option-value="id"
              emit-value
              map-options
              @update:model-value="readPolicy"
            />
            <q-input
              outlined
              dense
              v-model="grace"
              type="number"
              min="0"
              max="31"
              label="Allow unpaid access through day (0 disables grace)"
              :hint="policyId ? 'Leave blank to inherit the global setting.' : 'Default is day 7.'"
            />
            <q-toggle
              v-if="policyId"
              v-model="automatic"
              label="Create the next seven days of meetings from weekly schedules with end times"
            />
            <q-btn color="primary" unelevated label="Save rules" @click="run(savePolicy)" />
          </q-card-section>
        </q-expansion-item>
      </q-card>
      <q-select
        outlined
        bg-color="white"
        label="Class session · Sri Lanka time"
        :options="state.meetings"
        :option-label="label"
        option-value="id"
        map-options
        emit-value
        v-model="id"
        @update:model-value="() => run(refresh)"
      />
      <div v-if="!session" class="q-pa-xl text-center text-grey-8">
        Schedule a class to manage personal links and online access.
      </div>
      <template v-else>
        <div class="row q-col-gutter-sm q-my-md">
          <div v-for="[title, value] in stats" :key="title" class="col-6 col-md-3">
            <q-card flat bordered class="q-pa-md"
              ><div class="text-grey-8">{{ title }}</div>
              <div class="text-h5 text-weight-bold">{{ value }}</div></q-card
            >
          </div>
        </div>
        <q-banner v-if="eligible >= 80" class="bg-orange-1"
          >Capacity warning · Allow space for the host and other devices within the 100-person
          limit.</q-banner
        >
        <div class="row q-gutter-sm items-center q-mb-md">
          <q-btn
            outline
            color="primary"
            icon="open_in_new"
            :href="'https://zoom.us/meeting/' + session.remote"
            target="_blank"
            label="Open in Zoom"
          />
          <q-btn flat label="Emergency backup" :disable="ended" @click="backupDialog = true" />
          <q-btn flat label="Sync report" :disable="!ended" @click="run(report)" />
          <q-btn flat label="Access history" @click="historyDialog = true" />
          <q-btn
            flat
            color="negative"
            label="Cancel session"
            :disable="Date.parse(session.start) <= Date.now()"
            @click="cancelDialog = true"
          />
        </div>
        <q-card flat bordered>
          <div class="row q-gutter-sm q-pa-sm items-center">
            <q-input
              class="col-grow"
              dense
              outlined
              clearable
              v-model="search"
              placeholder="Student name, ID or phone"
              ><template #prepend><q-icon name="search" /></template
            ></q-input>
            <q-select
              dense
              outlined
              v-model="mode"
              :options="['physical', 'online', 'both']"
              label="Mode"
              style="min-width: 120px"
            />
            <q-btn
              unelevated
              color="primary"
              :disable="!selected.length"
              :label="'Apply to ' + selected.length"
              @click="run(setMode)"
            />
          </div>
          <q-table
            flat
            :rows="rows"
            :columns="columns"
            row-key="id"
            selection="multiple"
            v-model:selected="selected"
            :filter="search"
            :filter-method="filterRows"
            :pagination="{ rowsPerPage: 25 }"
            no-data-label="No enrolled students"
          >
            <template #body-cell-name="p"
              ><q-td :props="p"
                ><b>{{ p.row.name }}</b
                ><br />{{ p.row.code }} · {{ p.row.phone }}</q-td
              ></template
            >
            <template #body-cell-paid="p"
              ><q-td :props="p"
                ><span :class="p.row.paid ? 'text-positive' : 'text-negative'">{{
                  p.row.card === 'free_card'
                    ? 'Free card'
                    : p.row.paid
                      ? 'Paid'
                      : p.row.deferred
                        ? 'Unpaid · grace'
                        : 'Unpaid'
                }}</span
                ><br /><q-btn
                  flat
                  dense
                  size="sm"
                  :label="p.row.extension || 'Extend grace'"
                  @click="showExtension(p.row)" /></q-td
            ></template>
            <template #body-cell-allowed="p"
              ><q-td :props="p">
                <q-badge :color="p.row.allowed ? 'teal' : 'grey-7'">{{
                  p.row.decision === 'block'
                    ? 'Revoked'
                    : p.row.decision === 'allow'
                      ? 'Override'
                      : p.row.allowed
                        ? 'Eligible'
                        : 'Restricted'
                }}</q-badge>
                <div v-if="p.row.warnings.length">{{ p.row.warnings.join(' · ') }}</div>
                <div class="text-negative" v-if="p.row.error">{{ p.row.error }}</div>
              </q-td></template
            >
            <template #body-cell-minutes="p"
              ><q-td :props="p" :class="{ 'text-negative': p.row.physical && p.row.joined }"
                >{{ p.row.physical ? 'Physical ' : ''
                }}{{ p.row.live ? 'Online now' : p.row.joined ? p.row.minutes + ' min' : '—'
                }}{{ p.row.physical && p.row.joined ? ' · Review' : '' }}</q-td
              ></template
            >
            <template #body-cell-actions="p"
              ><q-td :props="p">
                <q-btn
                  v-if="!ended"
                  flat
                  dense
                  color="primary"
                  :label="!p.row.allowed ? 'Grant access' : p.row.ready ? 'Share' : 'Generate link'"
                  @click="choose(p.row, p.row.allowed ? 'link' : 'allow')"
                />
                <q-btn v-if="!ended" flat round icon="more_vert" aria-label="Access options"
                  ><q-menu
                    ><q-list>
                      <q-item clickable v-close-popup @click="choose(p.row, 'block')"
                        ><q-item-section>Revoke access</q-item-section></q-item
                      >
                      <q-item clickable v-close-popup @click="choose(p.row, 'reset')"
                        ><q-item-section>Restore class rules</q-item-section></q-item
                      >
                    </q-list></q-menu
                  ></q-btn
                >
              </q-td></template
            >
          </q-table>
        </q-card>
        <p class="text-caption q-mt-sm">
          Modes apply to the entire enrolment. Access overrides apply only to this session. Physical
          scans are checked from one hour before class. Attendance depends on Zoom reporting.
        </p>
      </template>
      <q-dialog v-model="schedule"
        ><q-card class="panel"
          ><q-card-section class="q-gutter-md">
            <div class="text-h6">Schedule live class</div>
            <q-select
              outlined
              label="Class"
              v-model="classId"
              :options="state.classes.filter((c) => c.status === 'active')"
              option-label="class_name"
              option-value="id"
              emit-value
              map-options
            />
            <q-input
              outlined
              type="datetime-local"
              label="Start in Sri Lanka"
              stack-label
              v-model="start"
            />
            <q-input outlined type="number" label="Minutes" v-model.number="minutes" />
            <q-btn
              color="primary"
              label="Create meeting"
              :disable="!start || !classId"
              @click="run(create)"
            /> </q-card-section></q-card
      ></q-dialog>
      <q-dialog v-model="accessDialog" aria-labelledby="access-title" :persistent="busy">
        <q-card class="invite access" :class="{ revoking: action === 'block' }">
          <div class="row items-center no-wrap">
            <q-avatar rounded size="44px" class="camera"
              ><q-icon :name="accessCopy.icon" size="24px"
            /></q-avatar>
            <div class="col q-mx-md">
              <div class="kicker">Zoom · This session only</div>
              <h2 id="access-title">{{ accessCopy.title }}</h2>
            </div>
            <q-btn
              flat
              round
              dense
              icon="close"
              color="grey-7"
              aria-label="Close"
              :disable="busy"
              v-close-popup
            />
          </div>
          <section class="lesson">
            <div class="student-line">
              <strong>{{ focus.name }}</strong
              ><span>{{ focus.code }}</span>
            </div>
            <div class="when">{{ label(session) }}</div>
            <div class="flags">
              <span>{{
                { physical: 'Physical only', online: 'Online only', both: 'Physical & online' }[
                  focus.mode
                ]
              }}</span>
              <span :class="focus.paid ? 'cleared' : 'attention'">{{
                focus.card === 'free_card'
                  ? 'Free card'
                  : focus.paid
                    ? 'Paid'
                    : focus.deferred
                      ? 'Unpaid · Grace period'
                      : 'Unpaid'
              }}</span>
              <span class="attention" v-for="warning in extraWarnings" :key="warning">{{
                warning
              }}</span>
            </div>
          </section>
          <p class="access-note">{{ accessCopy.note }}</p>
          <label class="reason-title" for="access-reason">Reason <span>Required</span></label>
          <q-input
            id="access-reason"
            outlined
            type="textarea"
            rows="2"
            v-model="reason"
            maxlength="500"
            :placeholder="accessCopy.example"
            :readonly="busy"
          />
          <div class="access-actions">
            <q-btn
              unelevated
              no-caps
              class="secondary"
              label="Cancel"
              :disable="busy"
              v-close-popup
            />
            <q-btn
              unelevated
              no-caps
              :color="action === 'block' ? 'red-9' : 'primary'"
              :loading="busy"
              :disable="!reason.trim()"
              :label="accessCopy.button"
              @click="run(change)"
            />
          </div>
        </q-card>
      </q-dialog>
      <q-dialog v-model="share" aria-labelledby="share-title" @hide="link = ''">
        <q-card class="invite">
          <div class="row items-center no-wrap">
            <q-avatar rounded size="44px" class="camera"
              ><q-icon name="videocam" size="26px"
            /></q-avatar>
            <div class="col q-mx-md">
              <div class="kicker">Personal Zoom link</div>
              <h2 id="share-title">{{ focus.name }}</h2>
            </div>
            <q-btn flat round dense icon="close" color="grey-7" aria-label="Close" v-close-popup />
          </div>
          <section class="lesson">
            <strong>{{ session?.topic }}</strong>
            <div class="when">
              <q-icon name="schedule" size="16px" /> {{ date(session.start) }} · Sri Lanka
            </div>
            <div class="copy-actions">
              <q-btn
                unelevated
                no-caps
                icon="content_copy"
                color="primary"
                label="Copy link"
                @click="run(() => copy(link))"
              />
              <q-btn
                unelevated
                no-caps
                icon="description"
                class="secondary"
                label="Copy message"
                @click="run(() => copy(message))"
              />
            </div>
            <details>
              <summary>Preview message</summary>
              <div class="preview">{{ message.replace(link, '［Personal Zoom link］') }}</div>
            </details>
          </section>
          <template v-if="focus.phone || focus.parent">
            <div class="kicker">Share with</div>
            <template
              v-for="(phone, type) in { Student: focus.phone, Parent: focus.parent }"
              :key="type"
            >
              <div v-if="phone" class="recipient">
                <div class="contact">
                  <strong>{{ type }}</strong
                  ><span>{{ phone }}</span>
                </div>
                <q-btn
                  no-caps
                  unelevated
                  class="whatsapp"
                  :icon="mdiWhatsapp"
                  label="WhatsApp"
                  :aria-label="'WhatsApp ' + type"
                  target="_blank"
                  rel="noopener noreferrer"
                  :href="'https://wa.me/' + number(phone) + '?text=' + encodeURIComponent(message)"
                />
                <q-btn
                  no-caps
                  unelevated
                  class="secondary"
                  icon="sms"
                  label="SMS"
                  :aria-label="'SMS ' + type"
                  :href="'sms:+' + number(phone) + '?body=' + encodeURIComponent(message)"
                />
              </div>
            </template>
          </template>
          <div v-else class="when">No phone numbers saved. Use the copy buttons above.</div>
        </q-card>
      </q-dialog>
      <q-dialog v-model="extendDialog"
        ><q-card class="panel q-pa-md q-gutter-md"
          ><div>Payment extension · {{ focus.name }}</div>
          <q-input
            outlined
            type="date"
            v-model="extension"
            hint="Clear the date to remove this extension." /><q-btn
            label="Save"
            color="primary"
            @click="run(extend)" /></q-card
      ></q-dialog>
      <q-dialog v-model="historyDialog"
        ><q-card class="panel q-pa-md"
          ><div class="text-h6">Latest session changes</div>
          <p v-if="!audit.length">No access overrides yet.</p>
          <q-item v-for="a in audit" :key="a.id"
            ><q-item-section
              >{{ rows.find((r) => r.id === a.enrollment)?.name }} · {{ a.action }} ·
              {{ a.detail.reason || a.detail.count
              }}<q-item-label caption
                >{{ date(a.createdAt) }} · Admin #{{ a.actor }}</q-item-label
              ></q-item-section
            ></q-item
          ></q-card
        ></q-dialog
      >
      <q-dialog v-model="cancelDialog"
        ><q-card class="panel q-pa-md"
          ><p>Cancel this Zoom meeting and invalidate all links?</p>
          <q-btn color="negative" label="Cancel meeting" @click="run(cancel)" /></q-card
      ></q-dialog>
      <q-dialog v-model="backupDialog" @hide="password = ''"
        ><q-card class="panel q-pa-md q-gutter-md"
          ><div>
            Save ready links only. Keep the password separately. Open the HTML file offline and
            delete it after class.
          </div>
          <q-input
            outlined
            type="password"
            label="Password · at least 14 characters"
            v-model="password" /><q-btn
            color="primary"
            label="Download encrypted list"
            :disable="password.length < 14"
            @click="run(backup)" /></q-card
      ></q-dialog>
      <q-inner-loading :showing="busy" />
    </div>
  </q-page>
</template>
<script setup>
import { mdiWhatsapp } from '@quasar/extras/mdi-v7'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useQuasar, copyToClipboard, exportFile } from 'quasar'
import { api } from 'src/boot/axios'
import template from './zoom-backup.html?raw'
const q = useQuasar()
const state = ref({ meetings: [], classes: [], policies: [] }),
  rows = ref([]),
  audit = ref([]),
  selected = ref([]),
  id = ref(null),
  busy = ref(false)
const mode = ref('online'),
  search = ref(''),
  grace = ref(7),
  automatic = ref(false),
  policyId = ref(0)
const classId = ref(null),
  minutes = ref(120),
  start = ref(''),
  schedule = ref(false)
const focus = ref({}),
  reason = ref(''),
  action = ref(''),
  extension = ref(''),
  password = ref(''),
  link = ref('')
const accessDialog = ref(false),
  extendDialog = ref(false),
  backupDialog = ref(false),
  cancelDialog = ref(false),
  historyDialog = ref(false),
  share = ref(false)
const session = computed(() => state.value.meetings.find((m) => m.id === id.value))
const ended = computed(() => Date.parse(session.value?.end) <= Date.now())
const eligible = computed(() => rows.value.filter((r) => r.allowed).length)
const stats = computed(() => [
  ['Eligible', eligible.value],
  ['Links ready', rows.value.filter((r) => r.allowed && r.ready).length],
  ['Joined', rows.value.filter((r) => r.joined).length],
  ['Online now', rows.value.filter((r) => r.live).length],
])
const columns = ['name', 'mode', 'paid', 'allowed', 'minutes', 'actions'].map((name, i) => ({
  name,
  field: name,
  label: ['Student', 'Mode', 'Payment', 'Access', 'Attendance', 'Actions'][i],
  align: 'left',
  sortable: i < 5,
}))
const filterRows = (list, value) =>
  list.filter((r) =>
    [r.name, r.phone, r.parent, r.code].join(' ').toLowerCase().includes(value.toLowerCase()),
  )
const date = (value) =>
  new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Colombo',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
const label = (m) => (m ? m.topic + ' · ' + date(m.start) : '')
const message = computed(() =>
  [
    'Galena · ' + label(session.value),
    'Hello ' + focus.value.name + ', your personal Zoom link is',
    link.value,
    'Please do not share or record this class.',
  ].join('\n'),
)
const number = (phone) => phone.replace(/\D/g, '').replace(/^0/, '94')
const notify = (message) => q.notify({ message, color: 'teal' })
const post = async (path, data) => (await api.post('/zoom/' + path, data)).data
async function run(fn) {
  if (busy.value) return
  busy.value = true
  try {
    await fn()
  } catch (e) {
    q.notify({
      message: e.response?.data?.message || e.message || 'Operation failed',
      color: 'negative',
    })
  } finally {
    busy.value = false
  }
}
async function refresh() {
  selected.value = []
  rows.value = []
  audit.value = []
  if (!id.value) return
  const { data } = await api.get('/zoom/' + id.value + '/roster')
  rows.value = data.rows
  audit.value = data.audit
}
async function load() {
  state.value = (await api.get('/zoom')).data
  if (!session.value)
    id.value = (
      state.value.meetings.find((m) => Date.parse(m.end) > Date.now()) ||
      state.value.meetings.at(-1)
    )?.id
  readPolicy()
  await refresh()
}
function readPolicy() {
  const p = state.value.policies.find((p) => p.classId === policyId.value)
  grace.value = p?.grace ?? (policyId.value ? '' : 7)
  automatic.value = !!p?.automatic
}
async function savePolicy() {
  await post('policy', {
    classId: policyId.value,
    automatic: automatic.value,
    grace: grace.value === '' && policyId.value ? null : Number(grace.value),
  })
  await load()
  notify('Rules saved')
}
async function testHost() {
  notify((await post('test')).message)
}
async function create() {
  const m = await post('meetings', {
    classId: classId.value,
    start: start.value + '+05:30',
    minutes: minutes.value,
  })
  schedule.value = false
  id.value = m.id
  await load()
}
async function cancel() {
  await post(id.value + '/cancel')
  cancelDialog.value = false
  await load()
}
async function report() {
  const data = await post(id.value + '/report')
  await refresh()
  notify('Unmatched participants including host: ' + data.unmatched)
}
async function setMode() {
  await post('modes', { ids: selected.value.map((r) => r.id), mode: mode.value })
  await refresh()
  notify('Enrolment modes saved')
}
function showExtension(row) {
  focus.value = row
  extension.value = row.extension || ''
  extendDialog.value = true
}
async function extend() {
  await post('modes', { ids: [focus.value.id], extension: extension.value || null })
  extendDialog.value = false
  await refresh()
}
const extraWarnings = computed(() =>
  (focus.value.warnings || []).filter((w) => !['Physical only', 'Unpaid'].includes(w)),
)
const accessCopy = computed(() => {
  if (action.value === 'block')
    return {
      title: 'Revoke access',
      icon: 'block',
      button: 'Revoke access',
      note: 'The personal link will stop working. If the student has already joined, remove them in Zoom.',
      example: 'Why are you revoking access?',
    }
  if (action.value === 'allow')
    return {
      title: 'Grant access',
      icon: 'person_add_alt',
      button: 'Grant access & get link',
      note: 'This student can join this class once you share their link. Their enrolment mode and payment record will stay the same.',
      example: 'For example, the student is ill and requested online access.',
    }
  return {
    title: 'Restore class rules',
    icon: 'restore',
    button: 'Restore rules',
    note: focus.value.warnings?.length
      ? 'Removing the override will block access under the current class rules.'
      : 'Removing the override will allow access under the current class rules.',
    example: 'Why are you removing the override?',
  }
})

function choose(row, type) {
  focus.value = row
  action.value = type
  reason.value = ''
  if (type === 'link') run(change)
  else accessDialog.value = true
}
async function change() {
  const data = await post(id.value + '/pass/' + focus.value.id, {
    action: action.value,
    reason: reason.value,
  })
  accessDialog.value = false
  if (data.link) {
    link.value = data.link
    share.value = true
  }
  await refresh()
}
async function copy(value) {
  await copyToClipboard(value)
  notify('Copied')
}
async function backup() {
  const { content } = await post(id.value + '/backup')
  const encode = (s) => new TextEncoder().encode(s)
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await crypto.subtle.importKey('raw', encode(password.value), 'PBKDF2', false, [
    'deriveKey',
  ])
  const aes = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, hash: 'SHA-256', iterations: 600000 },
    key,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  )
  const bytes = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, encode(content))
  const payload = btoa(
    [...salt, ...iv, ...new Uint8Array(bytes)].map((b) => String.fromCharCode(b)).join(''),
  )
  if (
    exportFile(
      'galena-' + id.value + '.html',
      template.replace('BACKUP_PAYLOAD', payload),
      'text/html',
    ) !== true
  )
    throw Error('Download failed')
  backupDialog.value = false
}
let timer
onMounted(() => {
  run(load)
  timer = setInterval(async () => {
    if (!id.value || busy.value || selected.value.length || document.hidden) return
    const current = id.value
    try {
      const { data } = await api.get('/zoom/' + current + '/roster')
      if (current === id.value && !busy.value) {
        rows.value = data.rows
        audit.value = data.audit
      }
    } catch {
      /* Keep the last successful roster until manual refresh. */
    }
  }, 30000)
})
onUnmounted(() => clearInterval(timer))
</script>
<style scoped>
.online {
  max-width: 1280px;
  margin: 0 auto;
  padding: 12px 0;
}
.panel {
  width: 460px;
  max-width: 94vw;
}
.q-card {
  border-radius: 14px;
}
.q-card.invite {
  width: 480px;
  max-width: 94vw;
  padding: clamp(16px, 4vw, 24px);
  border-radius: 20px;
  color: #152747;
  overflow-wrap: anywhere;
  box-shadow: 0 18px 70px #091c4030;
}
.camera {
  background: #e8efff;
  color: #2855b3;
  border-radius: 13px;
}
.kicker {
  color: #596d8a;
  font-size: 11px;
  line-height: 18px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  font-weight: 700;
}
.invite h2 {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.45px;
  line-height: 1.25;
  margin: 3px 0 0;
}
.lesson {
  margin: 20px 0;
  padding: 16px;
  border-radius: 14px;
  background: #f2f6fc;
}
.lesson strong {
  font-size: 16px;
}
.when,
.contact span,
.preview {
  font-size: 13px;
  color: #526580;
}
.when {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.copy-actions {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 8px;
  margin-top: 16px;
}
.invite .q-btn {
  font-weight: 600;
  letter-spacing: 0;
  font-size: 13px;
}
.invite .q-btn:not(.q-btn--round) {
  border-radius: 10px;
  min-height: 40px;
  padding: 0 12px;
}
.invite :deep(.q-btn .q-icon) {
  font-size: 18px;
  margin-right: 6px;
}
.invite :deep(.q-btn--round .q-icon) {
  margin: 0;
  font-size: 22px;
}
.secondary {
  background: white;
  color: #28436d;
  box-shadow: inset 0 0 0 1px #d3ddeb;
}
.whatsapp {
  background: #def7eb;
  color: #096746;
}
.lesson summary {
  cursor: pointer;
  color: #355886;
  font-size: 13px;
  margin-top: 13px;
  width: fit-content;
}
.preview {
  white-space: pre-line;
  line-height: 1.6;
  margin-top: 10px;
}
.recipient {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 8px;
  padding: 14px 0;
}
.recipient + .recipient {
  border-top: 1px solid #e7ecf4;
  padding-bottom: 0;
}
.contact {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
@media (max-width: 420px) {
  .copy-actions {
    grid-template-columns: 1fr;
  }
  .recipient {
    grid-template-columns: 1.4fr 1fr;
  }
  .contact {
    grid-column: 1/-1;
    flex-direction: row;
    justify-content: space-between;
  }
}
.revoking .camera {
  background: #fff0ee;
  color: #b42318;
}
.access .lesson {
  margin-bottom: 14px;
}
.student-line,
.flags,
.access-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}
.student-line {
  justify-content: space-between;
  row-gap: 2px;
}
.student-line span,
.reason-title span {
  font-size: 12px;
  font-weight: 400;
  color: #526580;
}
.flags {
  margin-top: 12px;
}
.flags span {
  border-radius: 6px;
  background: #e1e9f6;
  color: #2e4b77;
  padding: 4px 9px;
  font-size: 12px;
  font-weight: 600;
}
.flags .attention {
  background: #ffedca;
  color: #844600;
}
.flags .cleared {
  background: #d7f4e8;
  color: #106044;
}
.access-note {
  color: #40516b;
  line-height: 1.55;
  margin: 0 0 18px;
}
.reason-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-weight: 600;
}
.access :deep(.q-field__control) {
  border-radius: 10px;
}
.access :deep(textarea) {
  resize: vertical;
  line-height: 1.5;
}
.access-actions {
  justify-content: flex-end;
  margin-top: 22px;
}
.access-actions .q-btn {
  min-width: 90px;
}
@media (max-width: 380px) {
  .access-actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }
}
</style>
