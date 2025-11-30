import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { logout } from 'C:/Users/Dimaland/react-booking/src/services/authService.ts'; // 👈 1. Импортируем нашу новую функцию

export function Header() {

  const handleLogout = async () => {
    try {
      await logout();
      // После успешного выхода, принудительно перенаправляем на страницу входа
      window.location.href = '/login';
    } catch (error) {
      console.error("Ошибка при выходе:", error);
      // Можно показать пользователю сообщение об ошибке, если нужно
    }
  };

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
          <Button color="inherit" onClick={handleLogout}>
            Выйти
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}