import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Grid,
  Paper,
} from '@mui/material'
import {
  QrCode as QrCodeIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  CheckCircle as CheckIcon,
  Queue as QueueIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../stores/authStore'
import api from '../services/api'
import socketService from '../services/socket'

interface TicketData {
  ticketId: string
  status: string
  dataValidade: string
  dataEmissao: string
  tempoRestante: string
  qrCode: string
  detalhes?: {
    numeroSequencial: string
    codigoVerificacao: string
    tipo: string
    categoria: string
  }
}

const TicketPage: React.FC = () => {
  const [ticketData, setTicketData] = useState<TicketData | null>(null)
  const [status, setStatus] = useState<'idle' | 'generating' | 'queuing' | 'in-queue' | 'called' | 'served' | 'boarding' | 'completed'>('idle')
  const [queuePosition, setQueuePosition] = useState<number | null>(null)
  const [error, setError] = useState<string>('')
  const [isInQueue, setIsInQueue] = useState(false)

  const { user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    // Conectar ao socket quando o componente montar
    socketService.connect()

    // Configurar listeners do socket
    socketService.onQueuePosition((data) => {
      console.log('[QUEUE] Posição atualizada:', data)
      setQueuePosition(data.position)
      setStatus('in-queue')
    })

    socketService.onQueueCalled((data) => {
      console.log('[QUEUE] Chamado:', data)
      setStatus('called')
      setIsInQueue(false)
    })

    socketService.onQueueJoinAck((data) => {
      console.log('[QUEUE] Confirmação de entrada:', data)
      if (data.success) {
        setQueuePosition(data.position)
        setStatus('in-queue')
        setIsInQueue(true)
      } else {
        setError(data.error || 'Erro ao entrar na fila')
        setStatus('idle')
      }
    })

    socketService.onQueueLeaveAck((data) => {
      console.log('[QUEUE] Confirmação de saída:', data)
      if (data.success) {
        setIsInQueue(false)
        setQueuePosition(null)
        setStatus('idle')
      }
    })

    // Listener para confirmação de embarque
    socketService.onBoardingConfirmed((data) => {
      console.log('[QUEUE] Embarque confirmado:', data)
      setStatus('completed')
      setIsInQueue(false)
    })

    // Cleanup ao desmontar
    return () => {
      socketService.removeAllListeners()
    }
  }, [])

  const handleGetTicket = async (e?: React.MouseEvent) => {
    e?.preventDefault()
    
    if (status !== 'idle') return

    setStatus('generating')
    setError('')

    try {
      // 1. Gerar ticket via HTTP
      const response = await api.post('/bilhetes/generate-ticket')
      const ticket = response.data
      
      console.log('[TICKET] Ticket gerado:', ticket)
      
      setTicketData(ticket)
      setStatus('queuing')
      setIsInQueue(true)

      // 2. Entrar na fila via WebSocket
      socketService.joinQueue(ticket.ticketId, (response) => {
        console.log('[QUEUE] Resposta do servidor:', response)
        // A resposta será tratada pelo listener onQueueJoinAck
      })

    } catch (err: any) {
      console.error('[TICKET] Erro:', err)
      setError(err.response?.data?.message || 'Erro ao gerar ticket')
      setStatus('idle')
    }
  }

  const handleLeaveQueue = () => {
    if (ticketData && isInQueue) {
      socketService.leaveQueue(ticketData.ticketId, (response) => {
        console.log('[QUEUE] Saída da fila:', response)
        // A resposta será tratada pelo listener onQueueLeaveAck
      })
    }
  }

  const handleRequestBoarding = () => {
    if (ticketData && status === 'served') {
      socketService.requestBoarding(ticketData.ticketId, (response) => {
        console.log('[QUEUE] Solicitação de embarque:', response)
        if (response.success) {
          setStatus('boarding')
        } else {
          setError(response.error || 'Erro ao solicitar embarque')
        }
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo': return 'success'
      case 'usado': return 'info'
      case 'expirado': return 'error'
      default: return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ativo': return 'Ativo'
      case 'usado': return 'Usado'
      case 'expirado': return 'Expirado'
      default: return status
    }
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom align="center" color="primary">
        Meu Bilhete Digital
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!ticketData && (
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <PersonIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Olá, {user?.fullName || 'Passageiro'}!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Clique abaixo para gerar seu bilhete digital e entrar na fila de atendimento.
          </Typography>
          
          <Button 
            variant="contained" 
            size="large"
            onClick={handleGetTicket}
            disabled={status === 'generating' || status === 'queuing'}
            startIcon={
              (status === 'generating' || status === 'queuing') ? 
                <CircularProgress size={20} color="inherit" /> : 
                <QrCodeIcon />
            }
            sx={{ minWidth: 200 }}
          >
            {status === 'generating' ? 'Gerando Bilhete...' : 
             status === 'queuing' ? 'Entrando na Fila...' : 
             'Gerar Bilhete e Entrar na Fila'}
          </Button>
        </Card>
      )}

      {ticketData && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            {/* Header do Bilhete */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <CheckIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
              <Typography variant="h5" color="success.main" gutterBottom>
                Bilhete Gerado com Sucesso!
              </Typography>
              <Chip 
                label={getStatusText(ticketData.status)} 
                color={getStatusColor(ticketData.status) as any}
                size="small"
              />
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* QR Code Visual */}
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center', 
                backgroundColor: '#f5f5f5',
                mb: 3,
                border: '2px dashed #ccc'
              }}
            >
              <QrCodeIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Código QR
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                {ticketData.qrCode}
              </Typography>
            </Paper>

            {/* Detalhes do Bilhete */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Número Sequencial
                </Typography>
                <Typography variant="h6" sx={{ fontFamily: 'monospace' }}>
                  {ticketData.detalhes?.numeroSequencial || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Código de Verificação
                </Typography>
                <Typography variant="h6" sx={{ fontFamily: 'monospace' }}>
                  {ticketData.detalhes?.codigoVerificacao || 'N/A'}
                </Typography>
              </Grid>
            </Grid>

            {/* Informações de Tempo */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TimeIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="body2" color="text.secondary">
                  Tempo Restante
                </Typography>
              </Box>
              <Typography variant="h6" color="primary.main">
                {ticketData.tempoRestante}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Emitido em: {formatDate(ticketData.dataEmissao)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Válido até: {formatDate(ticketData.dataValidade)}
              </Typography>
            </Box>

            {/* Status da Fila */}
            {isInQueue && (
              <Paper sx={{ p: 2, backgroundColor: '#e3f2fd', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <QueueIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" color="primary.main">
                    Status da Fila
                  </Typography>
                </Box>
                
                {queuePosition !== null ? (
                  <Typography variant="h4" color="primary.main" align="center">
                    Posição: {queuePosition}
                  </Typography>
                ) : (
                  <Typography variant="body1" align="center">
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    Aguardando posição na fila...
                  </Typography>
                )}

                {status === 'called' && (
                  <Alert severity="success" sx={{ mt: 2 }}>
                    <Typography variant="h6">
                      🎉 Sua vez chegou! Dirija-se ao scanner.
                    </Typography>
                  </Alert>
                )}

                {status === 'served' && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="h6">
                      ✅ Bilhete validado! Você pode solicitar embarque.
                    </Typography>
                    <Button 
                      variant="contained" 
                      color="primary"
                      onClick={handleRequestBoarding}
                      sx={{ mt: 1 }}
                    >
                      Solicitar Embarque
                    </Button>
                  </Alert>
                )}

                {status === 'boarding' && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    <Typography variant="h6">
                      ⏳ Aguardando confirmação de embarque...
                    </Typography>
                  </Alert>
                )}

                {status === 'completed' && (
                  <Alert severity="success" sx={{ mt: 2 }}>
                    <Typography variant="h6">
                      🚢 Embarque confirmado! Boa viagem!
                    </Typography>
                  </Alert>
                )}
              </Paper>
            )}

            {/* Botões de Ação */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              {isInQueue ? (
                <Button 
                  variant="outlined" 
                  color="error"
                  onClick={handleLeaveQueue}
                >
                  Sair da Fila
                </Button>
              ) : (
                <Button 
                  variant="contained" 
                  onClick={() => {
                    setIsInQueue(true)
                    setStatus('queuing')
                    socketService.joinQueue(ticketData.ticketId)
                  }}
                >
                  Entrar na Fila
                </Button>
              )}
              
              <Button 
                variant="outlined"
                onClick={() => navigate('/dashboard')}
              >
                Voltar ao Dashboard
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

export default TicketPage