<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({ editing: Object })
const emit = defineEmits(['save', 'cancel'])

const form = reactive({ id: null, name: '', email: '', age: '' })

watch(
  () => props.editing,
  (val) => {
    if (val) {
      form.id = val.id
      form.name = val.name || ''
      form.email = val.email || ''
      form.age = val.age ?? ''
    } else {
      form.id = null
      form.name = ''
      form.email = ''
      form.age = ''
    }
  },
  { immediate: true }
)

function submit() {
  const payload = {
    id: form.id,
    name: form.name.trim(),
    email: form.email.trim(),
    age: form.age ? Number(form.age) : null,
  }
  emit('save', payload)
}
</script>

<template>
  <form class="card" @submit.prevent="submit">
    <h2>{{ form.id ? 'Edit User' : 'Add User' }}</h2>
    <label>
      Name
      <input v-model="form.name" required />
    </label>
    <label>
      Email
      <input v-model="form.email" type="email" required />
    </label>
    <label>
      Age
      <input v-model.number="form.age" type="number" min="0" />
    </label>
    <div class="actions">
      <button type="submit">{{ form.id ? 'Update' : 'Create' }}</button>
      <button v-if="form.id" type="button" @click="$emit('cancel')">Cancel</button>
    </div>
  </form>
  
</template>

<style scoped>
.card { background:#fff; color:#222; padding:1rem; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,.06)}
label { display:block; margin:.5rem 0 }
input { width:100%; padding:.5rem; margin-top:.25rem }
.actions { display:flex; gap:.5rem; justify-content:center; margin-top:.75rem }
button { background:#111; color:#fff; border:none; border-radius:8px; padding:.45rem .8rem; cursor:pointer }
</style>
