import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
} from '@mui/material'
import {
  QrCode as QrCodeIcon,
  Queue as QueueIcon,
  Person as PersonIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../stores/authStore'

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom align="center" color="primary">
        Dashboard do Passageiro
      </Typography>

      <Typography variant="h6" gutterBottom align="center" sx={{ mb: 4 }}>
        Olá, {user?.fullName || 'Passageiro'}!
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <QrCodeIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Meu Bilhete Digital
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Gere seu bilhete digital e entre na fila de atendimento
              </Typography>
              <Button 
                variant="contained" 
                size="large"
                onClick={() => navigate('/ticket')}
                startIcon={<QrCodeIcon />}
                fullWidth
              >
                Acessar Bilhete
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <QueueIcon sx={{ fontSize: 64, color: 'secondary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Status da Fila
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Acompanhe sua posição na fila em tempo real
              </Typography>
              <Button 
                variant="outlined" 
                size="large"
                onClick={() => navigate('/ticket')}
                startIcon={<QueueIcon />}
                fullWidth
              >
                Ver Fila
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Button 
          variant="text"
          onClick={() => {
            localStorage.removeItem('token')
            window.location.reload()
          }}
          startIcon={<PersonIcon />}
        >
          Sair
        </Button>
      </Box>
    </Box>
  )
}

export default DashboardPage
