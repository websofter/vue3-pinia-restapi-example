<script setup lang="ts">
import { ref } from 'vue'
import UsersList from './components/UsersList.vue'
import UserForm from './components/UserForm.vue'
import type { User } from './stores/users'

const showForm = ref(false)
const editingUser = ref<User | null>(null)

const handleAddUser = () => {
  editingUser.value = null
  showForm.value = true
}

const handleEditUser = (user: User) => {
  editingUser.value = user
  showForm.value = true
}

const handleFormCancel = () => {
  showForm.value = false
  editingUser.value = null
}

const handleFormSuccess = () => {
  showForm.value = false
  editingUser.value = null
}
</script>

<template>
  <div id="app">
    <header class="app-header">
      <h1>Управление пользователями</h1>
      <p>Пример CRUD операций с Pinia Composition API</p>
    </header>

    <main class="app-main">
      <div v-if="!showForm">
        <div class="actions">
          <button @click="handleAddUser" class="btn btn-primary">
            + Добавить пользователя
          </button>
        </div>
        <UsersList @edit-user="handleEditUser" />
      </div>

      <div v-else>
        <UserForm
          :user="editingUser"
          @cancel="handleFormCancel"
          @success="handleFormSuccess"
        />
      </div>
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  padding: 40px 20px;
  margin-bottom: 30px;
}

.app-header h1 {
  font-size: 2.5em;
  margin-bottom: 10px;
  font-weight: 300;
}

.app-header p {
  font-size: 1.1em;
  opacity: 0.9;
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.actions {
  text-align: center;
  margin-bottom: 30px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #545b62;
  transform: translateY(-1px);
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #c82333;
  transform: translateY(-1px);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 14px;
}
</style>
