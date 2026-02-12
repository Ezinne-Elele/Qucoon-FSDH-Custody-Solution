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
  InputAdornment,
} from '@mui/material';
import { ShieldAlert, KeyRound, RefreshCw } from 'lucide-react';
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
    if (!userId) {
      navigate('/login');
    }
  }, [userId, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verifyMFA(userId, token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid MFA token. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setCountdown(60);
    setError('');
    // Simple notification replacement for alert
    console.log('OTP has been resent');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 100% 100%, hsl(221, 83%, 95%) 0%, hsl(221, 83%, 90%) 100%)',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '500px',
          height: '500px',
          bottom: '-150px',
          right: '-150px',
          background: 'hsla(221, 83%, 60%, 0.1)',
          borderRadius: '50%',
          filter: 'blur(100px)',
        }
      }}
    >
      <Container component="main" maxWidth="xs" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            p: 5,
            width: '100%',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            borderRadius: 6,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              bgcolor: 'warning.light',
              color: 'warning.main',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
              boxShadow: '0 8px 16px -4px hsla(38, 92%, 50%, 0.3)'
            }}
          >
            <ShieldAlert size={28} />
          </Box>

          <Typography
            variant="h4"
            sx={{
              mb: 1.5,
              fontWeight: 800,
              color: 'text.primary',
            }}
          >
            Security Check
          </Typography>
          <Typography
            variant="body2"
            sx={{
              mb: 4,
              color: 'text.secondary',
              lineHeight: 1.6
            }}
          >
            We've sent a 6-digit verification code to your registered device. Please enter it below to continue.
          </Typography>

          {error && (
            <Alert
              severity="error"
              variant="outlined"
              sx={{
                mb: 3,
                borderRadius: 2,
                bgcolor: 'hsla(1, 83%, 62%, 0.05)',
                border: '1px solid hsla(1, 83%, 62%, 0.2)'
              }}
            >
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="token"
              label="Verification Code"
              name="token"
              autoFocus
              value={token}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                if (val.length <= 6) setToken(val);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyRound size={20} color="hsl(222, 15%, 50%)" />
                  </InputAdornment>
                ),
                sx: {
                  fontSize: '1.25rem',
                  letterSpacing: '0.4em',
                  textAlign: 'center',
                  '& input': { textAlign: 'center', ml: -3 }
                }
              }}
              sx={{ mb: 4 }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || token.length !== 6}
              sx={{
                py: 1.5,
                fontSize: '1rem',
                mb: 2,
                boxShadow: token.length === 6 ? '0 8px 20px -6px hsla(221, 83%, 45%, 0.5)' : 'none'
              }}
            >
              {loading ? 'Validating...' : 'Verify Access'}
            </Button>
            <Button
              fullWidth
              variant="text"
              onClick={handleResend}
              disabled={countdown > 0}
              startIcon={<RefreshCw size={16} className={countdown > 0 ? '' : 'animate-spin'} />}
              sx={{
                color: 'text.secondary',
                fontWeight: 600,
                fontSize: '0.8125rem',
                '&:hover': { color: 'primary.main', bgcolor: 'transparent' }
              }}
            >
              {countdown > 0 ? `Request new code in ${countdown}s` : 'Resend verification code'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
