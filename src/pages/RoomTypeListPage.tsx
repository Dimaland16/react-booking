// src/pages/RoomTypeListPage.tsx
import { useState, useEffect } from 'react';
import { Container, Typography, CircularProgress, Box, Button } from '@mui/material';
import { DataGrid, type GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { ruRU } from '@mui/x-data-grid/locales';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import { getRoomTypes, deleteRoomType } from '../services/roomTypeService';
import type { RoomType } from '../services/types';
import { RoomTypeModal } from '../components/RoomTypeModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { Header } from '../components/header/Header';

import { io, Socket } from 'socket.io-client'; // 👈 Импортируем

let socket: Socket;

export function RoomTypeListPage() {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);

  // Этот useEffect отвечает за WebSocket-соединение
  useEffect(() => {
    console.log("%c[SocketIO] Запуск useEffect, СОЗДАНИЕ сокета", "color: blue; font-weight: bold;");

    socket = io('http://localhost:19092', {
        withCredentials: true,
        transports: ['websocket']
    });

    socket.on('connect_error', (err) => {
        console.error('ОШИБКА ПОДКЛЮЧЕНИЯ к WebSocket:', err.message);
    });

    socket.on('connect', () => {
        console.log('Успешно подключено к WebSocket серверу (ID:', socket.id, ')');
    });

    socket.on('room_type_created', (newRoomType: RoomType) => {
      console.log("%c[SocketIO] ПОЛУЧЕНО СОБЫТИЕ: 'room_type_created'", "color: green; font-weight: bold;");
      console.log('Новый тип номера:', newRoomType);

      setRoomTypes(prevRoomTypes => {
          // Проверяем, есть ли уже в нашем списке элемент с таким ID
          const alreadyExists = prevRoomTypes.some(rt => rt.id === newRoomType.id);
          
          if (alreadyExists) {
              console.log("[SocketIO] Запись уже была добавлена (вероятно, через REST). Ничего не делаем.");
              return prevRoomTypes;
          } else {
              console.log("[SocketIO] добавляем новый элемент");
              return [...prevRoomTypes, newRoomType];
          }
      });
    });

    socket.on('room_type_updated', (updatedRoomType: RoomType) => {
        console.log('Тип номера обновлен:', updatedRoomType);
        setRoomTypes(prevRoomTypes => {
          // Проверяем, существует ли элемент в списке
          const exists = prevRoomTypes.some(rt => rt.id === updatedRoomType.id);
          
          if (exists) {
              return prevRoomTypes.map(rt => 
                  rt.id === updatedRoomType.id ? updatedRoomType : rt
              );
          } else {
              return prevRoomTypes; 
          }
        });
    });

    socket.on('room_type_deleted', (deletedId: number) => {
        console.log('Тип номера удален, ID:', deletedId);
        setRoomTypes(prevRoomTypes => {
          // Проверяем, существует ли элемент в списке
          const exists = prevRoomTypes.some(rt => rt.id === deletedId);
          
          if (exists) {
              return prevRoomTypes.filter(rt => rt.id !== deletedId);
          } else {
              return prevRoomTypes; 
          }
        });
    });

    return () => {
        console.log("%c[SocketIO] ОЧИСТКА useEffect, ОТКЛЮЧЕНИЕ", "color: orange; font-weight: bold;");
        socket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Загружаем данные при первом рендере
    getRoomTypes()
      .then(data => {
        setRoomTypes(data); // Сохраняем данные в состояние
      })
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
  // Эта функция вызывается после успешного создания ИЛИ редактирования
  const handleModalSuccess = (updatedOrNewRoomType: RoomType) => {
    
    // 👇 ЛОГ №4 (остается для отладки)
    console.log("%c[REST] Сработал handleModalSuccess (из модального окна)", "color: red; font-weight: bold;");

    setRoomTypes(prev => {
        // Проверяем, это обновление или создание
        const isExisting = prev.some(rt => rt.id === updatedOrNewRoomType.id);

        if (isExisting) {
            // --- ЛОГИКА ОБНОВЛЕНИЯ ---
            // (здесь все было правильно)
            console.log("[REST] здесь все было правильно.");

            return prev.map(rt => rt.id === updatedOrNewRoomType.id ? updatedOrNewRoomType : rt);
        } else {
            // --- ЛОГИКА СОЗДАНИЯ ---
            // Мы должны применить тот же предохранитель, что и в WebSocket!
            // (Технически, WS-событие уже могло добавить эту запись)
            const alreadyExists = prev.some(rt => rt.id === updatedOrNewRoomType.id);
            if (alreadyExists) {
                console.log("[REST] Запись уже была добавлена (вероятно, через WebSocket). Ничего не делаем.");
                return prev;
            }
            
            console.log("[REST] Добавляем новую запись.");
            return [...prev, updatedOrNewRoomType];
        }
    });
  };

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