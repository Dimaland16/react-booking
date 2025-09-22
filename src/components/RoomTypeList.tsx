import { List, ListItem, ListItemText, Typography, Paper } from '@mui/material';
import type { RoomType } from '../services/roomTypeService';

interface RoomTypeListProps {
  roomTypes: RoomType[];
}

export function RoomTypeList({ roomTypes }: RoomTypeListProps) {
  if (roomTypes.length === 0) {
    return <Typography>Список типов номеров пуст.</Typography>;
  }

  return (
    <Paper elevation={2} sx={{ mt: 2 }}>
      <List>
        {roomTypes.map((roomType) => (
          <ListItem key={roomType.id} divider>
            <ListItemText
              primary={roomType.name}
              secondary={`Цена: ${roomType.basePrice} | Взрослых: ${roomType.maxAdults} | Описание: ${roomType.description}`}
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}