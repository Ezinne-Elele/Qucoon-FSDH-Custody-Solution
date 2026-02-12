import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
} from '@mui/material';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (data.requiresMFA) {
        navigate('/mfa-verify', { state: { userId: data.user.userId } });
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please attempt again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F3F4F6',
        backgroundImage: 'linear-gradient(rgba(0, 51, 153, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 51, 153, 0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={0}
          sx={{
            p: 5,
            width: '100%',
            bgcolor: '#ffffff',
            border: '1px solid #E5E7EB',
            borderRadius: 1,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05)',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box component="img" src="/fsdh-logo.png" alt="FSDH Logo" sx={{ height: 56, mb: 4 }} />

            <Typography variant="h5" sx={{ color: '#111827', fontWeight: 700, mb: 1 }}>Staff Authentication</Typography>
            <Typography variant="body2" sx={{ color: '#6B7280', mb: 4, textAlign: 'center' }}>
              Access the FSDH Custody institutional gateway
            </Typography>

            {error && (
              <Alert severity="error" variant="filled" sx={{ mb: 3, width: '100%', borderRadius: 1 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Corporate Email"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail size={16} color="#9CA3AF" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Access Key"
                type="password"
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={16} color="#9CA3AF" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 4 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: '0.875rem',
                  fontWeight: 700,
                  bgcolor: '#003399',
                  '&:hover': { bgcolor: '#00256B' }
                }}
              >
                {loading ? 'Authenticating Gateway...' : 'Secure Sign In'}
              </Button>
              <Typography variant="caption" sx={{ mt: 3, display: 'block', textAlign: 'center', color: '#9CA3AF' }}>
                Authorized Personnel Only
              </Typography>
            </Box>
          </Box>
        </Paper>
        <Typography variant="caption" sx={{ textAlign: 'center', color: '#9CA3AF', mt: 4, display: 'block' }}>
          &copy; {new Date().getFullYear()} FSDH Merchant Bank Limited. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}
