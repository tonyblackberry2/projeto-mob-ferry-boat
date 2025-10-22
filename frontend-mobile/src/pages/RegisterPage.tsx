import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Grid,
  InputLabel,
  FormControl,
  MenuItem,
  Select,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import api from '../services/api';

interface VehicleInfo {
  model: string;
  color: string;
  driverName: string;
  licensePlate: string;
}

interface RegistrationData {
  fullName: string;
  birthDate: string;
  email: string;
  password: string;
  vehicleInfo: VehicleInfo;
}

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<RegistrationData>({
    fullName: '',
    birthDate: '',
    email: '',
    password: '',
    vehicleInfo: {
      model: '',
      color: '',
      driverName: '',
      licensePlate: '',
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('vehicleInfo.')) {
      const vehicleField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        vehicleInfo: {
          ...prev.vehicleInfo,
          [vehicleField]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Registrar usuário
      const response = await api.post('/users/register', formData);
      
      // Fazer login automaticamente
      const loginResponse = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password,
      });

      login(loginResponse.data.access_token, loginResponse.data.user);
      setSuccess(true);
      
      // Redirecionar após 2 segundos
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (err: any) {
      console.error('Erro no registro:', err);
      setError(err.response?.data?.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  const vehicleColors = [
    'Branco', 'Preto', 'Prata', 'Cinza', 'Vermelho', 'Azul', 
    'Verde', 'Amarelo', 'Marrom', 'Dourado', 'Outro'
  ];

  const vehicleModels = [
    'Honda Civic', 'Toyota Corolla', 'Volkswagen Gol', 'Fiat Uno',
    'Chevrolet Onix', 'Ford Ka', 'Renault Sandero', 'Hyundai HB20',
    'Nissan Versa', 'Peugeot 208', 'Outro'
  ];

  if (success) {
    return (
      <Box sx={{ p: 4 }} className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <Card className="w-full max-w-md animate-fade-in p-6 text-center shadow-lg rounded-xl">
          <CardContent>
            <Typography variant="h4" className="font-bold text-green-600 mb-4">
              ✅ Conta Criada com Sucesso!
            </Typography>
            <Typography variant="body1" className="text-gray-700 mb-4">
              Bem-vindo ao sistema! Você será redirecionado automaticamente.
            </Typography>
            <Typography variant="body2" className="text-gray-500">
              Redirecionando...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4 }} className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto">
        <Typography variant="h4" className="font-bold text-gray-900 text-center mb-8 animate-fade-in">
          Cadastro de Passageiro
        </Typography>

        {error && (
          <Alert severity="error" className="mb-6 animate-slide-in">
            {error}
          </Alert>
        )}

        <Card className="animate-slide-in shadow-lg rounded-xl">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Informações Pessoais */}
              <div className="space-y-4">
                <Typography variant="h6" className="font-semibold text-gray-800 border-b pb-2">
                  📋 Informações Pessoais
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Nome Completo"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      required
                      className="input-field"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Data de Nascimento"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => handleInputChange('birthDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      required
                      className="input-field"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      className="input-field"
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Senha"
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                      className="input-field"
                      helperText="Mínimo 6 caracteres"
                    />
                  </Grid>
                </Grid>
              </div>

              {/* Informações do Veículo */}
              <div className="space-y-4">
                <Typography variant="h6" className="font-semibold text-gray-800 border-b pb-2">
                  🚗 Informações do Veículo
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Modelo do Veículo</InputLabel>
                      <Select
                        value={formData.vehicleInfo.model}
                        onChange={(e) => handleInputChange('vehicleInfo.model', e.target.value)}
                        label="Modelo do Veículo"
                      >
                        {vehicleModels.map((model) => (
                          <MenuItem key={model} value={model}>
                            {model}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Cor do Veículo</InputLabel>
                      <Select
                        value={formData.vehicleInfo.color}
                        onChange={(e) => handleInputChange('vehicleInfo.color', e.target.value)}
                        label="Cor do Veículo"
                      >
                        {vehicleColors.map((color) => (
                          <MenuItem key={color} value={color}>
                            {color}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Nome do Motorista"
                      value={formData.vehicleInfo.driverName}
                      onChange={(e) => handleInputChange('vehicleInfo.driverName', e.target.value)}
                      required
                      className="input-field"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Placa do Veículo"
                      value={formData.vehicleInfo.licensePlate}
                      onChange={(e) => handleInputChange('vehicleInfo.licensePlate', e.target.value.toUpperCase())}
                      required
                      className="input-field"
                      placeholder="ABC-1234"
                      inputProps={{ maxLength: 8 }}
                    />
                  </Grid>
                </Grid>
              </div>

              {/* Botões */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  disabled={loading}
                  className="btn-primary flex-1 h-12"
                >
                  {loading ? 'Criando Conta...' : 'Criar Conta'}
                </Button>
                
                <Button
                  variant="outlined"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/login')}
                  className="flex-1 h-12"
                >
                  Já tenho conta
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Typography variant="body2" className="text-center text-gray-600 mt-6">
          Ao criar uma conta, você concorda com nossos termos de uso e política de privacidade.
        </Typography>
      </div>
    </Box>
  );
};

export default RegisterPage;
