// Определяем типы на основе ваших DTO с бэкенда

// Тип для ответа от сервера (полная информация)
export interface RoomType {
  id: number;
  name: string;
  description: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  squareMeters: number;
  beds: unknown[]; // Упрощаем для лабы
  amenities: unknown[]; // Упрощаем для лабы
}

// Тип для создания новой записи (упрощенный)
export interface RoomTypeCreate {
  name: string;
  description: string;
  basePrice: number;
  maxAdults: number;
}

// Указываем базовый URL вашего Java-сервера (с новым портом!)
const API_BASE_URL = 'http://localhost:8080';

// Функция для получения всех типов номеров
export const getRoomTypes = async (): Promise<RoomType[]> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types`);
  if (!response.ok) {
    throw new Error('Не удалось получить список типов номеров');
  }
  return response.json();
};

// Функция для добавления нового типа номера
export const addRoomType = async (data: RoomTypeCreate): Promise<RoomType> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Не удалось добавить тип номера');
  }
  return response.json();
};