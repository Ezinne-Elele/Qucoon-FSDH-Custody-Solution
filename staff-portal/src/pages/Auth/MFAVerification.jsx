import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Stack,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { ShieldCheck, Smartphone, RefreshCw, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function MFAVerification() {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyMFA } = useAuth();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const userId = location.state?.userId;

  useEffect(() => {
    if (!userId) navigate('/login');
  }, [userId, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (token.length !== 6) return;
    setError('');
    setLoading(true);

    try {
      await verifyMFA(userId, token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'The verification token provided is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setCountdown(60);
    setError('');
    // Simulated resend logic
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 10% 20%, rgba(1, 51, 153, 0.03) 0%, rgba(1, 51, 153, 0.01) 90.1%), linear-gradient(135deg, #f8faff 0%, #edf2f7 100%)',
      }}
    >
      <Container component="main" maxWidth="xs" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              p: 2,
              borderRadius: 4,
              bgcolor: '#F9B233',
              boxShadow: '0 20px 40px -10px rgba(249, 178, 51, 0.3)',
              mb: 3,
            }}
          >
            <ShieldCheck size={40} color="#ffffff" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#010f3c', letterSpacing: '-0.02em', mb: 1 }}>
            Verify Identity
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500, opacity: 0.8 }}>
            MULTI-FACTOR AUTHENTICATION REQUIRED
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 5,
            width: '100%',
            borderRadius: 6,
            border: '1px solid rgba(255, 255, 255, 0.6)',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 24px 64px -16px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Typography variant="body2" align="center" sx={{ mb: 4, color: 'text.secondary', fontWeight: 600 }}>
            Institutional security protocol: Enter the 6-digit verification code sent to your registered operative device.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 3, fontWeight: 600 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                id="token"
                name="token"
                autoFocus
                placeholder="000000"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                inputProps={{
                  maxLength: 6,
                  textAlign: 'center',
                  style: { letterSpacing: '0.5em', fontSize: '1.5rem', fontWeight: 800 }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Smartphone size={18} color="#013399" style={{ opacity: 0.6 }} />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 3, bgcolor: '#fcfdfe' }
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading || token.length !== 6}
                sx={{
                  py: 1.8,
                  borderRadius: 3,
                  fontSize: '0.95rem',
                  fontWeight: 900,
                  bgcolor: '#013399',
                  boxShadow: '0 8px 16px -4px rgba(1, 51, 153, 0.4)',
                  '&:hover': { bgcolor: '#01267a' },
                  textTransform: 'none'
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'VERIFY & GRANT ACCESS'}
              </Button>

              <Button
                fullWidth
                variant="text"
                onClick={handleResend}
                disabled={countdown > 0}
                startIcon={<RefreshCw size={16} />}
                sx={{
                  fontWeight: 800,
                  color: '#013399',
                  '&:disabled': { color: 'text.secondary' }
                }}
              >
                {countdown > 0 ? `RESEND TOKEN IN ${countdown}s` : 'RESEND SECURITY TOKEN'}
              </Button>
            </Stack>
          </Box>
        </Paper>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Button
            variant="text"
            startIcon={<ChevronLeft size={16} />}
            onClick={() => navigate('/login')}
            sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'none' }}
          >
            Return to Login
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
