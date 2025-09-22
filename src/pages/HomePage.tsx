import { Header } from '../components/Header';
import { Container, Typography, Box } from '@mui/material';

export function HomePage() {
  return (
    <Box>
      {/* Используем наш компонент Header, как будто это обычный HTML-тег */}
      <Header />

      {/* Container центрирует контент и задает ему максимальную ширину */}
      <Container sx={{ mt: 4 }}> {/* mt: 4 означает margin-top */}
        <Typography variant="h4" component="h1" gutterBottom>
          Добро пожаловать в наш сервис бронирования!
        </Typography>
        <Typography variant="body1">
          Здесь вы можете найти лучшие отели по самым выгодным ценам.
        </Typography>
      </Container>
    </Box>
  );
}