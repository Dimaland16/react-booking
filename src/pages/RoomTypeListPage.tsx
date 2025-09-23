// src/pages/RoomTypeListPage.tsx
import { useState, useEffect } from 'react';
import { Container, Typography, CircularProgress, Box, Button } from '@mui/material';
import { DataGrid, type GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { ruRU } from '@mui/x-data-grid/locales';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import { getRoomTypes, deleteRoomType } from '../services/roomTypeService';
import type { RoomType } from '../services/roomTypeService';
import { RoomTypeModal } from '../components/RoomTypeModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { Header } from '../components/Header';

export function RoomTypeListPage() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);

  useEffect(() => {
    // Загружаем данные при первом рендере
    getRoomTypes()
      .then(data => setRoomTypes(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreateClick = () => {
    setSelectedRoomType(null); // Режим создания
    setModalOpen(true);
  };

  const handleEditClick = (roomType: RoomType) => {
    setSelectedRoomType(roomType); // Режим редактирования
    setModalOpen(true);
  };

  const handleDeleteClick = (roomType: RoomType) => {
    setSelectedRoomType(roomType);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRoomType) return;
    try {
      await deleteRoomType(selectedRoomType.id);
      // Обновляем список, убирая удаленный элемент
      setRoomTypes(prev => prev.filter(rt => rt.id !== selectedRoomType.id));
    } catch (error) {
      console.error(error);
    } finally {
      setConfirmOpen(false);
    }
  };

  // Эта функция вызывается после успешного создания или редактирования в модальном окне
  const handleModalSuccess = (updatedOrNewRoomType: RoomType) => {
    const isExisting = roomTypes.some(rt => rt.id === updatedOrNewRoomType.id);
    if (isExisting) {
      setRoomTypes(prev => prev.map(rt => rt.id === updatedOrNewRoomType.id ? updatedOrNewRoomType : rt));
    } else {
      setRoomTypes(prev => [...prev, updatedOrNewRoomType]);
    }
  };

  // Определяем колонки для таблицы - точно как в вашем Thymeleaf примере
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Название', width: 200, flex: 1  },
    { field: 'description', headerName: 'Описание', width: 300, flex: 2  },
    { field: 'basePrice', headerName: 'Цена за ночь', type: 'number', width: 150 },
    { field: 'maxAdults', headerName: 'Макс. взрослых', type: 'number', width: 150 },
    { field: 'maxChildren', headerName: 'Макс. детей', type: 'number', width: 150 },
    { field: 'squareMeters', headerName: 'Площадь (м²)', type: 'number', width: 150 },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Действия',
      width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Редактировать"
          onClick={() => handleEditClick(row)}
          color="primary"
        />,
        <GridActionsCellItem
          icon={<DeleteIcon color="error"/>}
          label="Удалить"
          onClick={() => handleDeleteClick(row)}
        />,
      ],
    },
  ];

  return (
    <Box>
      <Header />
      <Container maxWidth="xl" sx={{ mt: 4, height: '85vh', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4">Список типов номеров</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateClick}>
            Добавить новый тип
          </Button>
        </Box>

        <Box sx={{ flexGrow: 1, width: '100%' }}>
          {loading ? <CircularProgress /> : (
            <DataGrid
              rows={roomTypes}
              columns={columns}
              initialState={{
                pagination: { paginationModel: { pageSize: 10 } },
              }}
              pageSizeOptions={[10, 25, 50]}
              disableRowSelectionOnClick
              localeText={ruRU.components.MuiDataGrid.defaultProps.localeText}
            />
          )}
        </Box>
      </Container>

      <RoomTypeModal 
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleModalSuccess}
        initialData={selectedRoomType}
      />

      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Подтвердите удаление"
        message={`Вы уверены, что хотите удалить тип номера "${selectedRoomType?.name}"?`}
      />
    </Box>
  );
}