import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Container, Box, TextField, Button, Typography, Alert, Link, Grid } from '@mui/material';
import { login } from '../services/authService';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';

export function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        try {
            await login({ email, password });
            navigate('/');
        } catch (err: unknown) {
            let errorMessage = 'Неверный логин или пароль.';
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
        <Container maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Typography component="h1" variant="h5">
                    Вход
                </Typography>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                    <TextField
                        margin="normal" required fullWidth
                        id="email" label="Email" name="email"
                        autoComplete="email" autoFocus
                        value={email} onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        margin="normal" required fullWidth
                        name="password" label="Пароль" type="password"
                        id="password" autoComplete="current-password"
                        value={password} onChange={(e) => setPassword(e.target.value)}
                    />
                    {error && <Alert severity="error" sx={{ width: '100%', mt: 2 }}>{error}</Alert>}
                    <Button
                        type="submit" fullWidth
                        variant="contained" sx={{ mt: 3, mb: 2 }}
                    >
                        Войти
                    </Button>
                    <Grid container>
                        <Grid>
                            <Link component={RouterLink} to="/register" variant="body2">
                                {"Нет аккаунта? Зарегистрируйтесь"}
                            </Link>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </Container>
    );
}