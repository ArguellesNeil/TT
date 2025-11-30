<script setup>
const props = defineProps({ users: Array })
const emit = defineEmits(['edit', 'delete', 'refresh'])
</script>

<template>
  <div class="card">
    <div class="toolbar">
      <h2>Users</h2>
      <button @click="$emit('refresh')">Refresh</button>
    </div>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Email</th>
          <th>Age</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.id }}</td>
          <td>{{ u.name }}</td>
          <td>{{ u.email }}</td>
          <td>{{ u.age ?? '' }}</td>
          <td>
            <button @click="$emit('edit', u)">Edit</button>
            <button @click="$emit('delete', u.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.card { background:#fff; color:#222; padding:1rem; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,.06) }
.toolbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:.5rem }
table { width:100%; border-collapse:collapse }
th, td { padding:.5rem; border-bottom:1px solid #eee; text-align:left }
button { background:#111; color:#fff; border:none; border-radius:8px; padding:.35rem .7rem; cursor:pointer }
</style>
