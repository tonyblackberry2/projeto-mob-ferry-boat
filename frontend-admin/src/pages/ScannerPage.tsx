import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Fade,
  CircularProgress,
} from '@mui/material'
import {
  QrCodeScanner as ScannerIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  History as HistoryIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../stores/authStore'
import { api } from '../services/api'

interface ValidationResult {
  id: string
  ticketId: string
  status: 'success' | 'error'
  message: string
  timestamp: Date
  details?: {
    passageiro?: {
      nome: string
      email: string
      dataNascimento: string
    }
    bilhete?: {
      numeroSequencial: string
      codigoVerificacao: string
      dataEmissao: string
      dataValidade: string
      tipo: string
      categoria: string
    }
    operador?: {
      nome: string
      email: string
    }
    checkinAt?: string
  }
}

const ScannerPage = () => {
  const [ticketId, setTicketId] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [history, setHistory] = useState<ValidationResult[]>([])
  
  const { user, logout } = useAuthStore()

  const handleValidate = async () => {
    if (!ticketId.trim()) return

    setIsValidating(true)
    setValidationResult(null)

    try {
      const response = await api.post('/checkin/validate', { ticketId })
      
      const result: ValidationResult = {
        id: Date.now().toString(),
        ticketId,
        status: 'success',
        message: 'Acesso Liberado!',
        timestamp: new Date(),
        details: response.data,
      }
      
      setValidationResult(result)
      setHistory(prev => [result, ...prev.slice(0, 9)]) // Manter apenas 10 itens
      
    } catch (error: any) {
      const result: ValidationResult = {
        id: Date.now().toString(),
        ticketId,
        status: 'error',
        message: error.response?.data?.message || 'Bilhete Inválido',
        timestamp: new Date(),
      }
      
      setValidationResult(result)
      setHistory(prev => [result, ...prev.slice(0, 9)])
    } finally {
      setIsValidating(false)
    }
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <Typography variant="h4" className="font-bold text-gray-900">
              Scanner de Bilhetes
            </Typography>
            <Typography variant="body1" className="text-gray-600">
              Bem-vindo, {user?.fullName}
            </Typography>
          </div>
          <Button
            variant="outlined"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            className="text-gray-600 border-gray-300 hover:bg-gray-50"
          >
            Sair
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Scanner Section */}
          <div className="space-y-6">
            <Card className="animate-slide-in">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <ScannerIcon className="text-primary-600 text-3xl mr-3" />
                  <Typography variant="h5" className="font-semibold">
                    Validar Bilhete
                  </Typography>
                </div>

                <div className="space-y-4">
                  <TextField
                    fullWidth
                    label="Ticket ID"
                    value={ticketId}
                    onChange={(e) => setTicketId(e.target.value)}
                    placeholder="Digite ou escaneie o código do bilhete"
                    className="input-field"
                    disabled={isValidating}
                    onKeyPress={(e) => e.key === 'Enter' && handleValidate()}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={handleValidate}
                    disabled={!ticketId.trim() || isValidating}
                    startIcon={isValidating ? <CircularProgress size={20} /> : <ScannerIcon />}
                    className="btn-primary h-12"
                  >
                    {isValidating ? 'Validando...' : 'Validar Bilhete'}
                  </Button>
                </div>

                {/* Resultado da Validação */}
                {validationResult && (
                  <Fade in timeout={300}>
                    <div className="mt-6">
                      <Alert
                        severity={validationResult.status}
                        className={`${
                          validationResult.status === 'success' 
                            ? 'animate-pulse-success' 
                            : 'animate-pulse-error'
                        }`}
                        icon={
                          validationResult.status === 'success' ? <SuccessIcon /> : <ErrorIcon />
                        }
                      >
                        <Typography variant="h6" className="font-semibold">
                          {validationResult.message}
                        </Typography>
                        {validationResult.details && (
                          <div className="mt-3">
                            <Typography variant="body2" className="mb-2">
                              <strong>Ticket ID:</strong> {validationResult.ticketId}
                            </Typography>
                            
                            {validationResult.details.passageiro && (
                              <div className="mt-3 p-3 bg-white rounded border">
                                <Typography variant="subtitle2" className="font-semibold mb-2">
                                  📋 Dados do Passageiro
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Nome:</strong> {validationResult.details.passageiro.nome}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Email:</strong> {validationResult.details.passageiro.email}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Data de Nascimento:</strong> {validationResult.details.passageiro.dataNascimento}
                                </Typography>
                              </div>
                            )}

                            {validationResult.details.bilhete && (
                              <div className="mt-3 p-3 bg-white rounded border">
                                <Typography variant="subtitle2" className="font-semibold mb-2">
                                  🎫 Detalhes do Bilhete
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Número Sequencial:</strong> {validationResult.details.bilhete.numeroSequencial}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Código de Verificação:</strong> {validationResult.details.bilhete.codigoVerificacao}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Tipo:</strong> {validationResult.details.bilhete.tipo}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Categoria:</strong> {validationResult.details.bilhete.categoria}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Emitido em:</strong> {new Date(validationResult.details.bilhete.dataEmissao).toLocaleString('pt-BR')}
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Válido até:</strong> {new Date(validationResult.details.bilhete.dataValidade).toLocaleString('pt-BR')}
                                </Typography>
                              </div>
                            )}

                            {validationResult.details.checkinAt && (
                              <div className="mt-3 p-3 bg-white rounded border">
                                <Typography variant="subtitle2" className="font-semibold mb-2">
                                  ✅ Check-in Realizado
                                </Typography>
                                <Typography variant="body2">
                                  <strong>Horário:</strong> {new Date(validationResult.details.checkinAt).toLocaleString('pt-BR')}
                                </Typography>
                                {validationResult.details.operador && (
                                  <Typography variant="body2">
                                    <strong>Operador:</strong> {validationResult.details.operador.nome}
                                  </Typography>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </Alert>
                    </div>
                  </Fade>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Histórico Section */}
          <div className="space-y-6">
            <Card className="animate-slide-in">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <HistoryIcon className="text-primary-600 text-3xl mr-3" />
                  <Typography variant="h5" className="font-semibold">
                    Histórico Recente
                  </Typography>
                </div>

                {history.length === 0 ? (
                  <div className="text-center py-8">
                    <Typography variant="body1" className="text-gray-500">
                      Nenhuma validação realizada ainda
                    </Typography>
                  </div>
                ) : (
                  <List className="space-y-2">
                    {history.map((item, index) => (
                      <div key={item.id}>
                        <ListItem className="px-0">
                          <ListItemIcon>
                            {item.status === 'success' ? (
                              <SuccessIcon className="text-success-600" />
                            ) : (
                              <ErrorIcon className="text-error-600" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <div className="flex items-center justify-between">
                                <Typography variant="body1" className="font-medium">
                                  {item.message}
                                </Typography>
                                <Chip
                                  label={item.status === 'success' ? 'Sucesso' : 'Erro'}
                                  size="small"
                                  color={item.status === 'success' ? 'success' : 'error'}
                                />
                              </div>
                            }
                            secondary={
                              <div>
                                <Typography variant="body2" className="text-gray-600">
                                  ID: {item.ticketId}
                                </Typography>
                                <Typography variant="caption" className="text-gray-500">
                                  {item.timestamp.toLocaleTimeString()}
                                </Typography>
                              </div>
                            }
                          />
                        </ListItem>
                        {index < history.length - 1 && <Divider />}
                      </div>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScannerPage
