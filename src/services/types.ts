// Этот файл содержит все общие типы (интерфейсы),
// используемые в сервисах и компонентах.

export interface Amenity {
    id: number;
    name: string;
}

export interface BedType {
    id: number;
    name: string;
}

// Тип для ответа от сервера (полная информация)
export interface RoomType {
    id: number;
    name: string;
    description: string;
    basePrice: number;
    maxAdults: number;
    maxChildren: number;
    squareMeters: number;
    beds: { bedTypeId: number; bedTypeName: string; quantity: number }[];
    amenities: Amenity[];
}

// Тип для отправки данных на сервер (создание/обновление)
export interface RoomTypePayload {
    id?: number;
    name: string;
    description: string;
    basePrice: number;
    maxAdults: number;
    maxChildren: number;
    squareMeters: number;
    beds: { [key: number]: number }; // { bedTypeId: quantity }
    amenities: number[]; // [amenityId]
}