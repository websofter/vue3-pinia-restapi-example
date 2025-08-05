<template>
  <div class="users-list">
    <div class="header">
      <h2>Список пользователей</h2>
      <button @click="loadUsers" :disabled="loading" class="btn btn-secondary">
        {{ loading ? 'Загрузка...' : 'Обновить' }}
      </button>
    </div>

    <div v-if="error" class="error">
      {{ error }}
      <button @click="clearError" class="btn btn-sm">✕</button>
    </div>

    <div v-if="loading && users.length === 0" class="loading">
      Загрузка пользователей...
    </div>

    <div v-else-if="users.length === 0" class="empty">
      Пользователи не найдены
    </div>

    <div v-else class="users-grid">
      <div v-for="user in users" :key="user.id" class="user-card">
        <div class="user-info">
          <h3>{{ user.name }}</h3>
          <p>{{ user.email }}</p>
          <p v-if="user.phone">{{ user.phone }}</p>
        </div>
        <div class="user-actions">
          <button @click="editUser(user)" class="btn btn-primary btn-sm">
            Редактировать
          </button>
          <button @click="deleteUserConfirm(user.id)" class="btn btn-danger btn-sm" :disabled="loading">
            Удалить
          </button>
        </div>
      </div>
    </div>

    <div class="stats">
      Всего пользователей: {{ usersCount }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useUsersStore, type User } from '../stores/users'

const usersStore = useUsersStore()
const { users, loading, error, usersCount } = storeToRefs(usersStore)

const emit = defineEmits<{
  editUser: [user: User]
}>()

const loadUsers = async () => {
  await usersStore.fetchUsers()
}

const editUser = (user: User) => {
  emit('editUser', user)
}

const deleteUserConfirm = async (userId: number) => {
  if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
    try {
      await usersStore.deleteUser(userId)
    } catch (err) {
      console.error('Ошибка при удалении пользователя:', err)
    }
  }
}

const clearError = () => {
  usersStore.clearError()
}

onMounted(() => {
  if (users.value.length === 0) {
    loadUsers()
  }
})
</script>

<style scoped>
.users-list {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.error {
  background-color: #fee;
  color: #c33;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.loading, .empty {
  text-align: center;
  padding: 40px;
  color: #666;
}

.users-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
}

.user-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.user-info h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.user-info p {
  margin: 5px 0;
  color: #666;
}

.user-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #545b62;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #c82333;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}

.stats {
  margin-top: 20px;
  text-align: center;
  color: #666;
  font-size: 14px;
}
</style>