import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';

export function Header() {
  return (
    <AppBar position="static">
      <Toolbar>
        {/* Typography используется для любого текста */}
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Hotel Booking
        </Typography>

        {/* Box используется как контейнер для управления отступами */}
        <Box>
          <Button color="inherit">Отели</Button>
          <Button color="inherit">Мои бронирования</Button>
          <Button color="inherit">Войти</Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}