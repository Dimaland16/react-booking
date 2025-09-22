import { useState, useEffect } from 'react';
import { Container, Typography, CircularProgress, Box } from '@mui/material';
import { getRoomTypes } from '../services/roomTypeService';
import type { RoomType } from '../services/roomTypeService';
import { RoomTypeList } from '../components/RoomTypeList';
import { AddRoomTypeForm } from '../components/AddRoomTypeForm';
import { Header } from '../components/Header';

export function RoomTypeListPage() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoomTypes = async () => {
      try {
        const data = await getRoomTypes();
        setRoomTypes(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoomTypes();
  }, []);

  const handleRoomTypeAdded = (newRoomType: RoomType) => {
    setRoomTypes(currentRoomTypes => [...currentRoomTypes, newRoomType]);
  };

  return (
    <Box>
      <Header />
      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Типы номеров
        </Typography>

        {loading ? (
          <CircularProgress />
        ) : (
          <RoomTypeList roomTypes={roomTypes} />
        )}
        
        <AddRoomTypeForm onRoomTypeAdded={handleRoomTypeAdded} />
      </Container>
    </Box>
  );
}