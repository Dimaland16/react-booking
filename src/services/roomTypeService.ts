import api from './bookingApi';
import type { RoomType, RoomTypePayload, Amenity, BedType } from './types';

export const getAmenities = async (): Promise<Amenity[]> => {
    const response = await api.get<Amenity[]>('/api/amenities');
    return response.data; 
};

export const getBedTypes = async (): Promise<BedType[]> => {
    const response = await api.get<BedType[]>('/api/bed-types');
    return response.data;
};

export const getRoomTypes = async (): Promise<RoomType[]> => {
    const response = await api.get<RoomType[]>('/api/room-types');
    return response.data;
};

export const getRoomTypeById = async (id: number): Promise<RoomType> => {
    const response = await api.get<RoomType>(`/api/room-types/${id}`);
    return response.data;
};

export const addRoomType = async (data: RoomTypePayload): Promise<RoomType> => {
    const response = await api.post<RoomType>('/api/room-types', data);
    return response.data;
};

export const updateRoomType = async (id: number, data: RoomTypePayload): Promise<RoomType> => {
    const response = await api.put<RoomType>(`/api/room-types/${id}`, data);
    return response.data;
};

export const deleteRoomType = async (id: number): Promise<void> => {
    await api.delete(`/api/room-types/${id}`);
};