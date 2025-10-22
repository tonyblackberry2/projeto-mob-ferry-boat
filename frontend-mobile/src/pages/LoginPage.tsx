import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Fade,
  CircularProgress,
} from '@mui/material'
import { Login as LoginIcon, Smartphone as SmartphoneIcon } from '@mui/icons-material'
import { useAuthStore } from '../stores/authStore'

const LoginPage = () => {
  const [email, setEmail] = useState('passageiro@teste.com')
  const [password, setPassword] = useState('123456')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const { login } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    // Limpar erros quando os campos mudam
    if (error) setError('')
  }, [email, password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await login(email, password)
      navigate('/ticket')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Fade in timeout={500}>
        <Card className="w-full max-w-md animate-slide-in">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <SmartphoneIcon className="text-primary-600 text-3xl" />
              </div>
              <Typography variant="h4" className="font-bold text-gray-900 mb-2">
                SIA-GF Mobile
              </Typography>
              <Typography variant="body1" className="text-gray-600">
                Sistema de Bilhetes
              </Typography>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
                disabled={isLoading}
              />

              <TextField
                fullWidth
                label="Senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-field"
                disabled={isLoading}
              />

              {error && (
                <Fade in>
                  <Alert severity="error" className="animate-fade-in">
                    {error}
                  </Alert>
                </Fade>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={20} /> : <LoginIcon />}
                className="btn-primary h-12 text-lg"
              >
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Typography variant="body2" className="text-gray-600 mb-4">
                Não tem uma conta?
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => navigate('/register')}
                className="w-full"
              >
                Criar Conta
              </Button>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <Typography variant="body2" className="text-blue-800 text-center">
                <strong>Credenciais de Teste:</strong><br />
                Email: passageiro@teste.com<br />
                Senha: 123456
              </Typography>
            </div>
          </CardContent>
        </Card>
      </Fade>
    </div>
  )
}

export default LoginPage
