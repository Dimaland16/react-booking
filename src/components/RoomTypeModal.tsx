// src/components/RoomTypeModal.tsx
import { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
    FormGroup, FormControlLabel, Checkbox, Typography, CircularProgress, Box
} from '@mui/material';
import { getAmenities, getBedTypes, addRoomType, updateRoomType } from '../services/roomTypeService';
import type { RoomType, RoomTypePayload, Amenity, BedType } from '../services/types';

// Определяем, какие свойства принимает компонент
interface RoomTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (roomType: RoomType) => void;
  initialData?: RoomType | null; // Данные для режима редактирования
}

// Начальное состояние для пустой формы
const getInitialFormData = () => ({
  name: '',
  description: '',
  basePrice: '', // Используем строки для полей ввода
  maxAdults: '',
  maxChildren: '',
  squareMeters: '',
});
 
export function RoomTypeModal({ open, onClose, onSuccess, initialData }: RoomTypeModalProps) {
  // Состояние для текстовых полей формы
  const [formData, setFormData] = useState(getInitialFormData());
  // Состояние для кроватей { bedTypeId: count }
  const [beds, setBeds] = useState<{ [key: number]: number }>({});
  // Состояние для удобств (набор ID)
  const [amenities, setAmenities] = useState<Set<number>>(new Set());
  
  // Списки доступных удобств и кроватей
  const [availableAmenities, setAvailableAmenities] = useState<Amenity[]>([]);
  const [availableBedTypes, setAvailableBedTypes] = useState<BedType[]>([]);
  const [loading, setLoading] = useState(true);

  const isEditMode = initialData != null;

  // Эффект для загрузки справочников (удобства, кровати)
  useEffect(() => {
    if (open) {
      setLoading(true);
      Promise.all([getAmenities(), getBedTypes()])
        .then(([amenitiesData, bedTypesData]) => {
          setAvailableAmenities(amenitiesData);
          setAvailableBedTypes(bedTypesData);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [open]);

  // Эффект для заполнения формы данными при редактировании
  useEffect(() => {
    if (open && initialData) {
      // Заполняем текстовые поля
      setFormData({
        name: initialData.name,
        description: initialData.description,
        basePrice: String(initialData.basePrice),
        maxAdults: String(initialData.maxAdults),
        maxChildren: String(initialData.maxChildren),
        squareMeters: String(initialData.squareMeters),
      });
      // Заполняем кровати
      const bedsMap = initialData.beds.reduce((acc, b) => ({ ...acc, [b.bedTypeId]: b.quantity }), {});
      setBeds(bedsMap);
      // Заполняем удобства
      const amenitiesSet = new Set(initialData.amenities.map(a => a.id));
      setAmenities(amenitiesSet);
    } else {
      // Сбрасываем форму, если это режим создания
      setFormData(getInitialFormData());
      setBeds({});
      setAmenities(new Set());
    }
  }, [initialData, open]);

  // Обработчик для текстовых полей
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
};

  // Обработчик для полей с количеством кроватей
  const handleBedChange = (bedTypeId: number, quantityStr: string) => {
    const quantity = parseInt(quantityStr, 10);
    setBeds(prev => ({ ...prev, [bedTypeId]: isNaN(quantity) ? 0 : Math.max(0, quantity) }));
  };

  // Обработчик для чекбоксов удобств
const handleAmenityChange = (amenityId: number) => {
  setAmenities(prev => {
    const newSet = new Set(prev);

    // FIX: Replaced the ternary operator with an if/else statement
    if (newSet.has(amenityId)) {
      newSet.delete(amenityId);
    } else {
      newSet.add(amenityId);
    }
    
    return newSet;
  });
};

  // Обработчик отправки формы
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

      // Проверяем, в каком мы режиме, и есть ли данные для редактирования
    if (isEditMode && !initialData) {
      // Эта проверка на случай, если что-то пошло не так. Прерываем выполнение.
      console.error("Режим редактирования, но данные отсутствуют!");
      return;
    }

        // Преобразуем цену в число более надежным способом
    const priceAsString = String(formData.basePrice).replace(',', '.'); // 1. Заменяем запятую на точку
    const finalPrice = parseFloat(priceAsString); // 2. Теперь преобразуем

        // Создаем базовый объект с данными из формы
    const basePayload = {
      name: formData.name,
      description: formData.description,
      basePrice: isNaN(finalPrice) ? 0 : finalPrice, // 3. Если результат не число (NaN), отправляем 0
      maxAdults: parseInt(String(formData.maxAdults), 10) || 0, // || 0 также защищает от NaN
      maxChildren: parseInt(String(formData.maxChildren), 10) || 0,
      squareMeters: parseInt(String(formData.squareMeters), 10) || 0,
      beds,
      amenities: Array.from(amenities),
    };

    try {
      let result: RoomType;

      if (isEditMode) {
        const updatePayload: RoomTypePayload = {
          ...basePayload,
          id: initialData.id, 
        };
        result = await updateRoomType(initialData.id, updatePayload);
      } else {
        const createPayload: RoomTypePayload = basePayload;
        result = await addRoomType(createPayload);
      }

      onSuccess(result); 
      onClose();

    } catch (error) {
      console.error('Ошибка при сохранении:', error);
    }
  };
    
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditMode ? 'Редактировать тип номера' : 'Создать новый тип номера'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {loading ? <CircularProgress /> : (
            // Используем Box с flex-контейнером для простой вертикальной верстки
            <Box display="flex" flexDirection="column" gap={2} sx={{ pt: 1 }}>
              <TextField name="name" label="Название" value={formData.name} onChange={handleInputChange} fullWidth required />
              <TextField name="description" label="Описание" value={formData.description} onChange={handleInputChange} fullWidth multiline rows={3} />
              <TextField name="basePrice" label="Цена за ночь (руб)" type="number" value={formData.basePrice} onChange={handleInputChange} fullWidth required />
              <TextField name="maxAdults" label="Макс. взрослых" type="number" value={formData.maxAdults} onChange={handleInputChange} fullWidth required />
              <TextField name="maxChildren" label="Макс. детей" type="number" value={formData.maxChildren} onChange={handleInputChange} fullWidth required />
              <TextField name="squareMeters" label="Площадь (м²)" type="number" value={formData.squareMeters} onChange={handleInputChange} fullWidth required />
              
              <Box mt={1}>
                <Typography variant="h6">Кровати</Typography>
                <Box sx={{ border: '1px solid #ccc', borderRadius: 1, p: 2, mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {availableBedTypes.map(bedType => (
                    <TextField
                      key={bedType.id}
                      label={bedType.name}
                      type="number"
                      value={beds[bedType.id] || 0}
                      onChange={(e) => handleBedChange(bedType.id, e.target.value)}
                    />
                  ))}
                </Box>
              </Box>

              <Box mt={1}>
                <Typography variant="h6">Удобства</Typography>
                <Box sx={{ border: '1px solid #ccc', borderRadius: 1, p: 2, mt: 1 }}>
                  <FormGroup>
                    {availableAmenities.map(amenity => (
                      <FormControlLabel
                        key={amenity.id}
                        control={<Checkbox checked={amenities.has(amenity.id)} onChange={() => handleAmenityChange(amenity.id)} />}
                        label={amenity.name}
                      />
                    ))}
                  </FormGroup>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: '16px 24px' }}>
          <Button onClick={onClose}>Отмена</Button>
          <Button type="submit" variant="contained">{isEditMode ? 'Сохранить изменения' : 'Добавить тип'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}