// Определяем типы на основе ваших DTO с бэкенда
export interface Amenity { id: number; name: string; }
export interface BedType { id: number; name: string; }
// Тип для ответа от сервера (полная информация)
export interface RoomType {
  id: number; name: string; description: string; basePrice: number;
  maxAdults: number; maxChildren: number; squareMeters: number;
  beds: { bedType: BedType; quantity: number }[];
  amenities: Amenity[];
}

export interface RoomTypePayload {
  name: string; description: string; basePrice: number;
  maxAdults: number; maxChildren: number; squareMeters: number;
  beds: { [key: number]: number }; // { bedTypeId: quantity }
  amenities: number[]; // [amenityId]
}


// Указываем базовый URL вашего Java-сервера (с новым портом!)
const API_BASE_URL = 'http://localhost:8080';

// --- ФУНКЦИИ ДЛЯ ПОЛУЧЕНИЯ СПРАВОЧНИКОВ ---
export const getAmenities = async (): Promise<Amenity[]> => {
  const response = await fetch(`${API_BASE_URL}/api/amenities`);
  if (!response.ok) throw new Error('Failed to fetch amenities');
  return response.json();
};

export const getBedTypes = async (): Promise<BedType[]> => {
  const response = await fetch(`${API_BASE_URL}/api/bed-types`);
  if (!response.ok) throw new Error('Failed to fetch bed types');
  return response.json();
};

// Функция для получения всех типов номеров
export const getRoomTypes = async (): Promise<RoomType[]> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types`);
  if (!response.ok) throw new Error('Failed to fetch room types');
  return response.json();
};

// НОВАЯ ФУНКЦИЯ
export const getRoomTypeById = async (id: number): Promise<RoomType> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types/${id}`);
  if (!response.ok) {
    throw new Error(`Не удалось получить тип номера с ID ${id}`);
  }
  return response.json();
};

// Функция для добавления нового типа номера
export const addRoomType = async (data: RoomTypePayload): Promise<RoomType> => {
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

export const updateRoomType = async (id: number, data: RoomTypePayload): Promise<RoomType> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update room type');
  return response.json();
};

export const deleteRoomType = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/api/room-types/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete room type');
};