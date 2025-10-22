import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Card,
  CardContent,
  Button,
  Typography,
  Alert,
  Fade,
  CircularProgress,
  LinearProgress,
} from '@mui/material'
import {
  Queue as QueueIcon,
  ExitToApp as ExitIcon,
  ArrowBack as BackIcon,
  CheckCircle as SuccessIcon,
  Timer as TimerIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../stores/authStore'
import { useQueueStore } from '../stores/queueStore'
import { socketService } from '../services/socket'

const QueuePage = () => {
  const [ticketId, setTicketId] = useState('')
  const [isLeaving, setIsLeaving] = useState(false)
  
  const { user } = useAuthStore()
  const { position, isInQueue, isConnecting } = useQueueStore()
  const navigate = useNavigate()

  useEffect(() => {
    // Simular obtenção do ticketId (em uma aplicação real, viria do estado global)
    const storedTicketId = localStorage.getItem('currentTicketId')
    if (storedTicketId) {
      setTicketId(storedTicketId)
    }

    // Conectar ao socket se não estiver conectado
    if (!socketService.isSocketConnected()) {
      socketService.connect()
    }

    return () => {
      // Não desconectar aqui, apenas quando sair da fila
    }
  }, [])

  const handleLeaveQueue = async () => {
    if (!ticketId) return

    try {
      setIsLeaving(true)
      socketService.leaveQueue(ticketId)
      
      // Simular delay para mostrar animação
      setTimeout(() => {
        navigate('/ticket')
      }, 1000)
    } catch (error) {
      console.error('Erro ao sair da fila:', error)
    } finally {
      setIsLeaving(false)
    }
  }

  const getPositionMessage = () => {
    if (isConnecting) {
      return 'Conectando à fila...'
    }
    
    if (!isInQueue) {
      return 'Não está na fila'
    }
    
    if (position === null) {
      return 'Aguardando posição...'
    }
    
    if (position === 1) {
      return 'Sua vez! Dirija-se ao scanner'
    }
    
    return `Sua posição na fila é: ${position}`
  }

  const getPositionColor = () => {
    if (isConnecting) return 'warning'
    if (!isInQueue) return 'error'
    if (position === 1) return 'success'
    return 'primary'
  }

  const getProgressValue = () => {
    if (!position || position === 0) return 0
    if (position === 1) return 100
    return Math.max(0, 100 - (position - 1) * 10)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="outlined"
            startIcon={<BackIcon />}
            onClick={() => navigate('/ticket')}
            className="text-gray-600 border-gray-300 hover:bg-gray-50"
          >
            Voltar
          </Button>
          <Typography variant="h6" className="font-semibold text-gray-900">
            Fila de Acesso
          </Typography>
          <div className="w-20"></div> {/* Spacer */}
        </div>

        {/* Queue Status Card */}
        <Card className="animate-slide-in mb-6">
          <CardContent className="p-6 text-center">
            <div className="mb-6">
              <div className="bg-primary-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                {isConnecting ? (
                  <CircularProgress size={40} className="text-primary-600" />
                ) : (
                  <QueueIcon className="text-primary-600 text-4xl" />
                )}
              </div>
              
              <Typography variant="h4" className="font-bold text-gray-900 mb-2">
                {isConnecting ? 'Conectando...' : 'Na Fila'}
              </Typography>
              
              <Typography variant="body1" className="text-gray-600">
                {getPositionMessage()}
              </Typography>
            </div>

            {/* Position Display */}
            {isInQueue && position !== null && (
              <Fade in timeout={500}>
                <div className="mb-6">
                  <div className="queue-position text-center">
                    {position}
                  </div>
                  <Typography variant="h6" className="text-gray-600 mt-2">
                    {position === 1 ? 'Sua vez!' : 'Pessoas na frente'}
                  </Typography>
                </div>
              </Fade>
            )}

            {/* Progress Bar */}
            {isInQueue && position !== null && (
              <div className="mb-6">
                <LinearProgress
                  variant="determinate"
                  value={getProgressValue()}
                  className="h-3 rounded-full"
                  color={position === 1 ? 'success' : 'primary'}
                />
                <Typography variant="body2" className="text-gray-600 mt-2">
                  {position === 1 ? 'Pronto para ser atendido!' : 'Aguardando sua vez...'}
                </Typography>
              </div>
            )}

            {/* Status Alert */}
            <Alert 
              severity={getPositionColor() as any}
              className="animate-fade-in"
              icon={
                position === 1 ? <SuccessIcon /> : 
                isConnecting ? <CircularProgress size={20} /> :
                <TimerIcon />
              }
            >
              {getPositionMessage()}
            </Alert>
          </CardContent>
        </Card>

        {/* User Info */}
        <Card className="animate-slide-in mb-6">
          <CardContent className="p-6">
            <Typography variant="h6" className="font-semibold mb-4">
              Informações
            </Typography>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <Typography variant="body2" className="text-gray-600">
                  Usuário:
                </Typography>
                <Typography variant="body2" className="font-medium">
                  {user?.fullName}
                </Typography>
              </div>
              
              <div className="flex justify-between">
                <Typography variant="body2" className="text-gray-600">
                  Ticket ID:
                </Typography>
                <Typography variant="body2" className="font-mono text-sm">
                  {ticketId}
                </Typography>
              </div>
              
              <div className="flex justify-between">
                <Typography variant="body2" className="text-gray-600">
                  Status:
                </Typography>
                <Typography variant="body2" className="font-medium">
                  {isInQueue ? 'Na fila' : 'Fora da fila'}
                </Typography>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leave Queue Button */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleLeaveQueue}
          disabled={isLeaving}
          startIcon={isLeaving ? <CircularProgress size={20} /> : <ExitIcon />}
          className="btn-primary h-14 text-lg"
        >
          {isLeaving ? 'Saindo da Fila...' : 'Sair da Fila'}
        </Button>

        {/* Instructions */}
        <Card className="animate-slide-in mt-6">
          <CardContent className="p-4">
            <Typography variant="body2" className="text-gray-600 text-center">
              <strong>Instruções:</strong><br />
              • Mantenha este app aberto para receber atualizações<br />
              • Quando for sua vez, dirija-se ao scanner<br />
              • Você pode sair da fila a qualquer momento
            </Typography>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default QueuePage
