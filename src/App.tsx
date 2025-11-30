import { RoomTypeListPage } from './pages/RoomTypeListPage';
import { Routes, Route } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegistrationPage } from './pages/RegistrationPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationPage />} /> {/* 👈 Добавляем новый маршрут */}
      <Route path="/" element={<RoomTypeListPage />} />
    </Routes>
  );
}

export default App;