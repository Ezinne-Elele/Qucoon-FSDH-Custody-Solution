import { createTheme } from '@mui/material/styles';

/**
 * FSDH MERCHANT BANK - ENTERPRISE DESIGN SYSTEM
 * 
 * CORE PRINCIPLES:
 * 1. Institutional Palette: Using deep navy and structured grays for a sober, banking feel.
 * 2. Precision Shapes: Sharper corners (4px-6px) for an enterprise-grade aesthetic.
 * 3. High Legibility Typography: Inter as the primary typeface for all elements.
 * 4. Minimalist Interface: Focus on data clarity over decorative elements.
 */

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#003399', // FSDH Royal Blue
      light: '#335CAD',
      dark: '#00256B',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#1A2B44', // Slate Navy
      light: '#3E4C60',
      dark: '#0D1623',
    },
    success: {
      main: '#107C10', // Corporate Green
      light: '#439443',
      dark: '#005A00',
    },
    warning: {
      main: '#FF8C00', // Institutional Orange
      light: '#FFA333',
      dark: '#CC7000',
    },
    error: {
      main: '#D83B01', // Professional Red
      light: '#E06233',
      dark: '#A82D01',
    },
    background: {
      default: '#F5F7FA', // Soft Slate Background
      paper: '#ffffff',
    },
    text: {
      primary: '#111827', // Neutral Black/Gray
      secondary: '#4B5563', // Slate Gray
      disabled: '#9CA3AF',
    },
    divider: '#E5E7EB',
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#111827',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: '#111827',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 700,
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 600,
    },
    h5: {
      fontSize: '1.125rem',
      fontWeight: 600,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      color: '#4B5563',
    },
    body1: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.8125rem',
      lineHeight: 1.5,
      color: '#4B5563',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 6, // Enterprise standard
  },
  shadows: [
    'none',
    '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    ...Array(20).fill('none'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F5F7FA',
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': {
            width: '6px',
            height: '6px',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#D1D5DB',
            borderRadius: '10px',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          padding: '8px 16px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          },
        },
        containedPrimary: {
          backgroundColor: '#003399',
          '&:hover': {
            backgroundColor: '#00256B',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          border: '1px solid #E5E7EB',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #E5E7EB',
          color: '#111827',
          boxShadow: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: '#F9FAFB',
          color: '#6B7280',
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          borderBottom: '2px solid #E5E7EB',
        },
        root: {
          padding: '12px 16px',
          borderBottom: '1px solid #F3F4F6',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          textTransform: 'none',
          minWidth: 100,
        },
      },
    },
  },
});
