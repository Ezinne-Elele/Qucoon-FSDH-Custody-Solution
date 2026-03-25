import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#013399', // FSDH Deep Blue
      light: '#1a4da6',
      dark: '#002673',
    },
    secondary: {
      main: '#F9B233', // FSDH Gold
      light: '#fbc15b',
      dark: '#df991a',
    },
    success: {
      main: 'hsl(142, 52%, 45%)',
      light: 'hsl(142, 52%, 55%)',
      dark: 'hsl(142, 52%, 35%)',
    },
    warning: {
      main: 'hsl(38, 92%, 50%)',
      light: 'hsl(38, 92%, 60%)',
      dark: 'hsl(38, 92%, 40%)',
    },
    error: {
      main: 'hsl(0, 65%, 55%)',
      light: 'hsl(0, 65%, 65%)',
      dark: 'hsl(0, 65%, 45%)',
    },
    background: {
      default: 'hsl(210, 40%, 98%)',
      paper: '#ffffff',
    },
    text: {
      primary: 'hsl(222, 47%, 11%)',
      secondary: 'hsl(222, 20%, 40%)',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "system-ui", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      letterSpacing: '-0.025em',
      color: 'hsl(222, 47%, 11%)',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: 'hsl(222, 47%, 11%)',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: 'hsl(222, 47%, 11%)',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: 'hsl(222, 47%, 11%)',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: 'hsl(222, 47%, 11%)',
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      color: 'hsl(222, 47%, 11%)',
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.55,
      color: 'hsl(222, 47%, 11%)',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: 'hsl(222, 20%, 40%)',
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'hsl(210, 40%, 98%)',
          minHeight: '100vh',
          color: 'hsl(222, 47%, 11%)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          border: '1px solid hsl(214, 32%, 91%)',
          boxShadow: 'none',
          borderRadius: 12,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 20px -5px rgba(0, 0, 0, 0.05)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: '#ffffff',
          border: '1px solid hsl(214, 32%, 91%)',
        },
        elevation1: {
          boxShadow: 'none',
        },
        rounded: {
          borderRadius: 12,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(12px)',
          border: 'none',
          borderBottom: '1px solid hsl(214, 32%, 91%)',
          boxShadow: 'none',
          color: 'hsl(222, 47%, 11%)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: '#ffffff',
          border: 'none',
          borderRight: '1px solid hsl(214, 32%, 91%)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: 'none',
          },
          '&:active': {
            transform: 'scale(0.98)',
          },
        },
        containedPrimary: {
          backgroundColor: '#013399',
          '&:hover': {
            backgroundColor: '#1a4da6',
          },
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            padding: '12px 16px',
            fontSize: '0.875rem',
            borderColor: 'hsl(214, 32%, 91%)',
          },
          '& .MuiTableCell-head': {
            fontWeight: 600,
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'hsl(222, 20%, 40%)',
            backgroundColor: 'hsl(210, 40%, 96%)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: '#ffffff',
            borderRadius: 8,
            transition: 'all 0.2s ease-in-out',
            '& fieldset': {
              borderColor: 'hsl(214, 32%, 91%)',
            },
            '&:hover fieldset': {
              borderColor: '#013399',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#013399',
              borderWidth: 1,
            },
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '4px 12px',
          padding: '10px 16px',
          transition: 'all 0.2s ease-in-out',
          '&.Mui-selected': {
            background: 'rgba(1, 51, 153, 0.08)',
            color: '#013399',
            '& .MuiListItemIcon-root': {
              color: '#013399',
            },
            '&:hover': {
              background: 'rgba(1, 51, 153, 0.12)',
            },
          },
          '&:hover': {
            background: 'rgba(1, 51, 153, 0.04)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
          fontSize: '0.75rem',
        },
      },
    },
  },
});


