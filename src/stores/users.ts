// Импорты из Pinia и Vue для создания реактивного store
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// Интерфейс пользователя - определяет структуру данных
export interface User {
  id: number
  name: string
  email: string
  phone?: string // Опциональное поле (может отсутствовать)
}

// Создаем Pinia store с использованием Composition API
export const useUsersStore = defineStore('users', () => {
  // Реактивное состояние - массив пользователей
  const users = ref<User[]>([])
  
  // Состояние загрузки для показа индикаторов загрузки в UI
  const loading = ref(false)
  
  // Состояние ошибки для отображения сообщений об ошибках
  const error = ref<string | null>(null)

  // Вычисляемое свойство - автоматически пересчитывается при изменении users
  const usersCount = computed(() => users.value.length)

  // READ - Функция для получения списка пользователей с сервера
  const fetchUsers = async () => {
    // Устанавливаем состояние загрузки и очищаем предыдущие ошибки
    loading.value = true
    error.value = null
    
    try {
      // Делаем HTTP GET запрос к JSONPlaceholder API
      const response = await fetch('https://jsonplaceholder.typicode.com/users')
      
      // Проверяем успешность запроса
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      // Парсим JSON ответ
      const data = await response.json()
      
      // Мапим данные в нужный формат и сохраняем в состояние
      users.value = data.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }))
    } catch (err) {
      // Обрабатываем ошибки и сохраняем сообщение об ошибке
      error.value = err instanceof Error ? err.message : 'Произошла ошибка при получении пользователей'
    } finally {
      // Всегда отключаем индикатор загрузки
      loading.value = false
    }
  }

  // CREATE - Функция для создания нового пользователя
  const createUser = async (userData: Omit<User, 'id'>) => {
    // Устанавливаем состояние загрузки
    loading.value = true
    error.value = null

    try {
      // Отправляем POST запрос для создания пользователя
      const response = await fetch('https://jsonplaceholder.typicode.com/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // Указываем тип контента
        },
        body: JSON.stringify(userData), // Конвертируем данные в JSON
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Получаем ответ с новым пользователем
      const newUser = await response.json()
      
      // Создаем объект пользователя с ID (fallback на timestamp если API не вернет ID)
      const userWithId = {
        ...userData,
        id: newUser.id || Date.now()
      }
      
      // Добавляем нового пользователя в локальный массив
      users.value.push(userWithId)
      return userWithId
    } catch (err) {
      // Обрабатываем и сохраняем ошибку
      error.value = err instanceof Error ? err.message : 'Произошла ошибка при создании пользователя'
      throw err // Перебрасываем ошибку для обработки в компоненте
    } finally {
      loading.value = false
    }
  }

  // UPDATE - Функция для обновления существующего пользователя
  const updateUser = async (id: number, userData: Partial<Omit<User, 'id'>>) => {
    loading.value = true
    error.value = null

    try {
      // Отправляем PUT запрос для обновления пользователя
      const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, ...userData }), // Включаем ID в тело запроса
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Находим индекс пользователя в локальном массиве
      const userIndex = users.value.findIndex(user => user.id === id)
      if (userIndex !== -1) {
        // Обновляем пользователя в локальном состоянии (мержим существующие и новые данные)
        users.value[userIndex] = { ...users.value[userIndex], ...userData }
        return users.value[userIndex]
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Произошла ошибка при обновлении пользователя'
      throw err
    } finally {
      loading.value = false
    }
  }

  // DELETE - Функция для удаления пользователя
  const deleteUser = async (id: number) => {
    loading.value = true
    error.value = null

    try {
      // Отправляем DELETE запрос для удаления пользователя
      const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Удаляем пользователя из локального массива (фильтруем по ID)
      users.value = users.value.filter(user => user.id !== id)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Произошла ошибка при удалении пользователя'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Вспомогательная функция для поиска пользователя по ID
  const getUserById = (id: number) => {
    return users.value.find(user => user.id === id)
  }

  // Функция для очистки ошибок (используется в компонентах)
  const clearError = () => {
    error.value = null
  }

  // Возвращаем все состояния и функции для использования в компонентах
  return {
    // Состояния
    users,          // Массив пользователей
    loading,        // Флаг загрузки
    error,          // Сообщение об ошибке
    usersCount,     // Количество пользователей (computed)
    
    // CRUD операции
    fetchUsers,     // Получить всех пользователей
    createUser,     // Создать пользователя
    updateUser,     // Обновить пользователя
    deleteUser,     // Удалить пользователя
    
    // Вспомогательные функции
    getUserById,    // Найти пользователя по ID
    clearError      // Очистить ошибки
  }
})