import { useState } from 'react';
import { Box, TextField, Button, Typography } from '@mui/material';
import { addRoomType } from '../services/roomTypeService';
import type { RoomType } from '../services/roomTypeService';

interface AddRoomTypeFormProps {
  onRoomTypeAdded: (newRoomType: RoomType) => void;
}

export function AddRoomTypeForm({ onRoomTypeAdded }: AddRoomTypeFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [maxAdults, setMaxAdults] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      // Преобразуем строки в числа перед отправкой
      const newRoomTypeData = {
        name,
        description,
        basePrice: parseFloat(basePrice),
        maxAdults: parseInt(maxAdults, 10),
      };
      const newRoomType = await addRoomType(newRoomTypeData);
      onRoomTypeAdded(newRoomType);
      
      // Очищаем поля
      setName('');
      setDescription('');
      setBasePrice('');
      setMaxAdults('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4, p: 2, border: '1px solid grey', borderRadius: 2 }}>
      <Typography variant="h6">Добавить новый тип номера</Typography>
      <TextField label="Название" value={name} onChange={(e) => setName(e.target.value)} fullWidth margin="normal" required />
      <TextField label="Описание" value={description} onChange={(e) => setDescription(e.target.value)} fullWidth margin="normal" required />
      <TextField label="Базовая цена" type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} fullWidth margin="normal" required />
      <TextField label="Макс. взрослых" type="number" value={maxAdults} onChange={(e) => setMaxAdults(e.target.value)} fullWidth margin="normal" required />
      <Button type="submit" variant="contained">Добавить</Button>
    </Box>
  );
}