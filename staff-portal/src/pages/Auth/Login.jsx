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
  Link,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { Building2 as AccountBalance, Lock, Mail, ShieldCheck, ChevronRight } from 'lucide-react';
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
      setError(err.message || 'Invalid credentials. Please attempt again with institutional access.');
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
        background: 'radial-gradient(circle at 10% 20%, rgba(1, 51, 153, 0.03) 0%, rgba(1, 51, 153, 0.01) 90.1%), linear-gradient(135deg, #f8faff 0%, #edf2f7 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative Orbs */}
      <Box sx={{ position: 'absolute', top: '-20%', right: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(1, 51, 153, 0.05) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      <Box sx={{ position: 'absolute', bottom: '-20%', left: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(249, 178, 51, 0.03) 0%, transparent 70%)', filter: 'blur(60px)' }} />

      <Container component="main" maxWidth="xs" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              p: 2,
              borderRadius: 4,
              bgcolor: '#013399',
              boxShadow: '0 20px 40px -10px rgba(1, 51, 153, 0.3)',
              mb: 3,
            }}
          >
            <AccountBalance size={40} color="#ffffff" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#010f3c', letterSpacing: '-0.02em', mb: 1 }}>
            Custodian Portal
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500, opacity: 0.8 }}>
            SECURE ACCESS FOR FSDH OPERATIVES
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
          {error && (
            <Alert severity="error" sx={{ mb: 4, borderRadius: 3, fontWeight: 600, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.02))' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', mb: 1, display: 'block', ml: 1 }}>INSTITUTIONAL EMAIL</Typography>
                <TextField
                  required
                  fullWidth
                  id="email"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="name.staff@fsdh.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Mail size={18} color="#013399" style={{ opacity: 0.6 }} />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 3, bgcolor: '#fcfdfe' }
                  }}
                />
              </Box>

              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', mb: 1, display: 'block', ml: 1 }}>ACCESS PASSWORD</Typography>
                <TextField
                  required
                  fullWidth
                  name="password"
                  type="password"
                  id="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock size={18} color="#013399" style={{ opacity: 0.6 }} />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 3, bgcolor: '#fcfdfe' }
                  }}
                />
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  py: 1.8,
                  borderRadius: 3,
                  fontSize: '0.95rem',
                  fontWeight: 900,
                  bgcolor: '#013399',
                  boxShadow: '0 8px 16px -4px rgba(1, 51, 153, 0.4)',
                  '&:hover': {
                    bgcolor: '#01267a',
                    boxShadow: '0 12px 24px -8px rgba(1, 51, 153, 0.5)',
                  },
                  textTransform: 'none',
                  letterSpacing: '0.01em'
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'AUTHORIZE & ENTER'}
              </Button>

              <Box sx={{ pt: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                <ShieldCheck size={14} color="#64748b" />
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  256-BIT ENCRYPTED TUNNEL
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Paper>

        <Box sx={{ mt: 6, textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, display: 'block', mb: 1 }}>
            © 2026 FSDH HOLDING COMPANY LIMITED
          </Typography>
          <Link href="#" variant="caption" sx={{ color: '#013399', fontWeight: 800, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
            RECOVERY & ACCESS DISPUTE
          </Link>
        </Box>
      </Container>
    </Box>
  );
}
