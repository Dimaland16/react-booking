// src/pages/RegistrationPage.tsx
import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Container, Box, TextField, Button, Typography, Alert, Link, Grid } from '@mui/material';
import { register, type RegisterPayload } from '../services/authService';
import { isAxiosError } from 'axios';

export function RegistrationPage() {
    const [formData, setFormData] = useState<RegisterPayload>({
        firstName: '',
        lastName: '',
        middleName: '',
        phoneNumber: '',
        email: '',
        dateOfBirth: '',
        passportNumber: '',
        password: '',
    });
    const [error, setError] = useState('');
    const navigate = useNavigate(); // Используем хук для навигации

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        try {
            await register(formData);
            navigate('/login');
        } catch (err: unknown) {
            let errorMessage = 'Произошла ошибка при регистрации.'; 

            if (isAxiosError(err)) {
                const responseData = err.response?.data;

                if (responseData && responseData.fieldErrors) {
                    errorMessage = Object.values(responseData.fieldErrors).join(' ');
                } 
                else if (responseData && responseData.message) {
                    errorMessage = responseData.message;
                }
            }
        
            setError(errorMessage);
        }
    };

    return (
        <Container maxWidth="sm">
            <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography component="h1" variant="h5">
                    Регистрация
                </Typography>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 4 }}><TextField name="lastName" label="Фамилия" onChange={handleInputChange} required fullWidth autoFocus /></Grid>
                        <Grid size={{ xs: 12, sm: 4 }}><TextField name="firstName" label="Имя" onChange={handleInputChange} required fullWidth /></Grid>
                        <Grid size={{ xs: 12, sm: 4 }}><TextField name="middleName" label="Отчество" onChange={handleInputChange} required fullWidth /></Grid>
                        <Grid size={12}><TextField name="email" label="Email" type="email" onChange={handleInputChange} required fullWidth /></Grid>
                        <Grid size={12}><TextField name="phoneNumber" label="Номер телефона" onChange={handleInputChange} required fullWidth /></Grid>
                        <Grid size={12}><TextField name="passportNumber" label="Номер паспорта" onChange={handleInputChange} required fullWidth /></Grid>
                        <Grid size={12}>
                            <TextField name="dateOfBirth" label="Дата рождения" type="date" onChange={handleInputChange} required fullWidth InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid size={12}><TextField name="password" label="Пароль" type="password" onChange={handleInputChange} required fullWidth /></Grid>
                    </Grid>
                    {error && <Alert severity="error" sx={{ width: '100%', mt: 2 }}>{error}</Alert>}
                    <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
                        Зарегистрироваться
                    </Button>
                    <Grid container justifyContent="flex-end">
                        <Grid>
                            <Link component={RouterLink} to="/login" variant="body2">
                                Уже есть аккаунт? Войдите
                            </Link>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </Container>
    );
}