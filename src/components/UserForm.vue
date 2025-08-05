<template>
  <div class="user-form">
    <div class="form-header">
      <h2>{{ isEditing ? 'Редактировать пользователя' : 'Добавить пользователя' }}</h2>
      <button @click="cancel" class="btn btn-secondary">Отмена</button>
    </div>

    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">Имя *</label>
        <input
          id="name"
          v-model="form.name"
          type="text"
          required
          :disabled="loading"
          class="form-control"
          placeholder="Введите имя пользователя"
        />
      </div>

      <div class="form-group">
        <label for="email">Email *</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          required
          :disabled="loading"
          class="form-control"
          placeholder="Введите email"
        />
      </div>

      <div class="form-group">
        <label for="phone">Телефон</label>
        <input
          id="phone"
          v-model="form.phone"
          type="tel"
          :disabled="loading"
          class="form-control"
          placeholder="Введите номер телефона"
        />
      </div>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <div class="form-actions">
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="btn btn-primary"
        >
          {{ loading ? 'Сохранение...' : (isEditing ? 'Обновить' : 'Создать') }}
        </button>
        <button
          type="button"
          @click="resetForm"
          :disabled="loading"
          class="btn btn-secondary"
        >
          Очистить
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useUsersStore, type User } from '../stores/users'

interface Props {
  user?: User | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  cancel: []
  success: []
}>()

const usersStore = useUsersStore()
const { loading, error } = storeToRefs(usersStore)

const form = ref({
  name: '',
  email: '',
  phone: ''
})

const isEditing = computed(() => !!props.user)

const isFormValid = computed(() => {
  return form.value.name.trim() !== '' && 
         form.value.email.trim() !== '' &&
         /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)
})

const resetForm = () => {
  form.value = {
    name: '',
    email: '',
    phone: ''
  }
  usersStore.clearError()
}

const loadUserData = () => {
  if (props.user) {
    form.value = {
      name: props.user.name,
      email: props.user.email,
      phone: props.user.phone || ''
    }
  } else {
    resetForm()
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) return

  try {
    usersStore.clearError()
    
    if (isEditing.value && props.user) {
      await usersStore.updateUser(props.user.id, {
        name: form.value.name.trim(),
        email: form.value.email.trim(),
        phone: form.value.phone.trim() || undefined
      })
    } else {
      await usersStore.createUser({
        name: form.value.name.trim(),
        email: form.value.email.trim(),
        phone: form.value.phone.trim() || undefined
      })
    }
    
    resetForm()
    emit('success')
  } catch (err) {
    console.error('Ошибка при сохранении пользователя:', err)
  }
}

const cancel = () => {
  resetForm()
  emit('cancel')
}

watch(() => props.user, loadUserData, { immediate: true })
</script>

<style scoped>
.user-form {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.form-header h2 {
  margin: 0;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-control:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
}

.form-control:disabled {
  background-color: #f8f9fa;
  opacity: 0.6;
}

.error {
  background-color: #fee;
  color: #c33;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
  min-width: 100px;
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
</style>