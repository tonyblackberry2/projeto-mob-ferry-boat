import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Alert, Button, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import axios, { AxiosInstance } from 'axios';
import io, { Socket } from 'socket.io-client';
import QRCode from 'react-native-qrcode-svg';
import { Camera, CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';

// ---------- Config ----------
const API_BASE_URL = 'http://192.168.1.10:3000/api';
const SOCKET_URL = 'http://192.168.1.10:3000';

// ---------- Types ----------
type UserRole = 'passenger' | 'operator';

type AuthState = {
  token: string | null;
  role: UserRole | null;
  user: { id: string; name: string; email?: string } | null;
};

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  api: AxiosInstance;
};

type QueueContextValue = {
  position: number | null;
  connectQueue: (ticketId: string, token?: string | null) => void;
  disconnectQueue: () => void;
  socketConnected: boolean;
};

// ---------- API Client ----------
const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: 10000 });

// ---------- Auth Context ----------
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [user, setUser] = useState<AuthState['user']>(null);

  const api = useMemo(() => {
    const instance = apiClient;
    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return instance;
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      const { accessToken, role: userRole, user: userInfo } = res.data || {};
      if (!accessToken || !userRole) {
        throw new Error('Resposta de login inválida');
      }
      setToken(accessToken);
      setRole(userRole);
      setUser(userInfo || null);
    } catch (err: any) {
      console.error('Erro ao fazer login', err?.response?.data || err?.message);
      Alert.alert('Erro', 'Não foi possível entrar. Verifique suas credenciais.');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setRole(null);
    setUser(null);
  }, []);

  const value: AuthContextValue = useMemo(
    () => ({ token, role, user, login, logout, api }),
    [token, role, user, login, logout, api]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
};

// ---------- Queue Context ----------
const QueueContext = createContext<QueueContextValue | undefined>(undefined);

const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [position, setPosition] = useState<number | null>(null);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);

  const disconnectQueue = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setSocketConnected(false);
    setPosition(null);
  }, []);

  const connectQueue = useCallback(
    (ticketId: string, providedToken?: string | null) => {
      try {
        const authToken = providedToken ?? token;
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
        const socket = io(SOCKET_URL, {
          transports: ['websocket'],
          auth: authToken ? { token: authToken } : undefined,
        });
        socketRef.current = socket;

        socket.on('connect', () => {
          setSocketConnected(true);
          socket.emit('queue:join', { ticketId });
        });

        socket.on('queue:position', (payload: { position: number }) => {
          setPosition(payload?.position ?? null);
        });

        socket.on('disconnect', () => {
          setSocketConnected(false);
        });

        socket.on('connect_error', (err: any) => {
          console.error('Erro no socket', err?.message || err);
          Alert.alert('Conexão', 'Falha ao conectar ao tempo real da fila.');
        });
      } catch (e) {
        console.error('Falha ao conectar na fila', e);
      }
    },
    [token]
  );

  useEffect(() => {
    return () => {
      disconnectQueue();
    };
  }, [disconnectQueue]);

  const value: QueueContextValue = useMemo(
    () => ({ position, connectQueue, disconnectQueue, socketConnected }),
    [position, connectQueue, disconnectQueue, socketConnected]
  );

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
};

const useQueue = () => {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue deve ser usado dentro de QueueProvider');
  return ctx;
};

// ---------- Screens ----------
const LoginScreen: React.FC<{ onSuccess: () => void }>
  = ({ onSuccess }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
      if (!email || !password) {
        Alert.alert('Atenção', 'Preencha e-mail e senha.');
        return;
      }
      setLoading(true);
      try {
        await login(email.trim(), password);
        onSuccess();
      } catch {}
      finally { setLoading(false); }
    };

    return (
      <SafeAreaView style={styles.centeredContainer}>
        <Text style={styles.title}>SIA-GF</Text>
        <Text style={styles.subtitle}>Acesse sua conta</Text>
        <View style={{ width: '85%', gap: 12 }}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="E-mail"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Senha"
            secureTextEntry
            style={styles.input}
          />
          <TouchableOpacity onPress={handleLogin} style={styles.primaryButton} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Entrar</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  };

const PassengerScreen: React.FC = () => {
  const { api, token, user, logout } = useAuth();
  const { position, connectQueue, disconnectQueue, socketConnected } = useQueue();
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [qrPayload, setQrPayload] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTicket = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/bilhetes/current');
      const ticket = res.data;
      setTicketId(ticket?.id || ticket?._id || null);
      setQrPayload(ticket?.qrPayload || ticket?.qrCode || JSON.stringify({ ticketId: ticket?.id }));
      if (ticket?.id || ticket?._id) {
        connectQueue(ticket?.id || ticket?._id, token);
      }
    } catch (err: any) {
      console.error('Erro ao buscar bilhete', err?.response?.data || err?.message);
      Alert.alert('Erro', 'Não foi possível carregar seu bilhete.');
    } finally {
      setLoading(false);
    }
  }, [api, connectQueue, token]);

  useEffect(() => {
    fetchTicket();
    return () => {
      disconnectQueue();
    };
  }, [fetchTicket, disconnectQueue]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Seu Bilhete</Text>
        <TouchableOpacity onPress={logout}><Text style={styles.link}>Sair</Text></TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.centeredFill}><ActivityIndicator size="large" /></View>
      ) : (
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
          {qrPayload ? (
            <View style={{ alignItems: 'center', gap: 8 }}>
              <QRCode value={qrPayload} size={220} />
              <Text style={styles.muted}>Apresente este QR Code no embarque</Text>
            </View>
          ) : (
            <Text style={styles.muted}>Nenhum bilhete ativo encontrado.</Text>
          )}
          <View style={{ height: 24 }} />
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Posição na fila</Text>
            <Text style={styles.queueNumber}>{position ?? '-'}{socketConnected ? '' : ' (offline)'}</Text>
          </View>
          <View style={{ height: 16 }} />
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Passageiro</Text>
            <Text style={styles.muted}>{user?.name || user?.email || 'Desconhecido'}</Text>
            <Text style={styles.muted}>Ticket: {ticketId ?? '-'}</Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const OperatorDashboard: React.FC<{ onOpenScanner: () => void; onOpenQueue: () => void }>
  = ({ onOpenScanner, onOpenQueue }) => {
    const { logout } = useAuth();
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Operador</Text>
          <TouchableOpacity onPress={logout}><Text style={styles.link}>Sair</Text></TouchableOpacity>
        </View>
        <View style={styles.centeredFill}>
          <TouchableOpacity style={styles.primaryButton} onPress={onOpenQueue}>
            <Text style={styles.primaryButtonText}>Ver Fila</Text>
          </TouchableOpacity>
          <View style={{ height: 12 }} />
          <TouchableOpacity style={styles.secondaryButton} onPress={onOpenScanner}>
            <Text style={styles.secondaryButtonText}>Iniciar Scanner</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  };

const QueueScreen: React.FC<{ onBack: () => void }>
  = ({ onBack }) => {
    const { api } = useAuth();
    const [loading, setLoading] = useState(false);
    const [queue, setQueue] = useState<any[]>([]);

    const fetchQueue = useCallback(async () => {
      try {
        setLoading(true);
        const res = await api.get('/queue/status');
        setQueue(res.data?.items || res.data || []);
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível carregar a fila.');
      } finally {
        setLoading(false);
      }
    }, [api]);

    useEffect(() => { fetchQueue(); }, [fetchQueue]);

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}><Text style={styles.link}>{'< Voltar'}</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Fila Atual</Text>
          <View style={{ width: 64 }} />
        </View>
        {loading ? (
          <View style={styles.centeredFill}><ActivityIndicator size="large" /></View>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {queue.length === 0 ? (
              <Text style={styles.muted}>Nenhum passageiro na fila.</Text>
            ) : (
              queue.map((item, idx) => (
                <View key={item?.id || idx} style={styles.listItem}>
                  <Text style={styles.listIndex}>{idx + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle}>{item?.name || item?.passengerName || 'Passageiro'}</Text>
                    <Text style={styles.mutedSmall}>Ticket: {item?.ticketId || '-'}</Text>
                  </View>
                </View>
              ))
            )}
            <View style={{ height: 12 }} />
            <TouchableOpacity style={styles.secondaryButton} onPress={fetchQueue}>
              <Text style={styles.secondaryButtonText}>Atualizar</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  };

const ScannerScreen: React.FC<{ onBack: () => void }>
  = ({ onBack }) => {
    const { api } = useAuth();
    const [permission, requestPermission] = useCameraPermissions();
    const [processing, setProcessing] = useState(false);
    const [lastScanned, setLastScanned] = useState<string | null>(null);

    useEffect(() => {
      if (!permission) requestPermission();
    }, [permission, requestPermission]);

    const handleScan = async (result: BarcodeScanningResult) => {
      if (processing) return;
      if (!result?.data) return;
      if (result.data === lastScanned) return;
      setProcessing(true);
      setLastScanned(result.data);
      try {
        const res = await api.post('/checkin/validate', { code: result.data });
        const ok = !!(res.data?.valid ?? res.data?.ok ?? res.status === 200);
        Alert.alert('Validação', ok ? 'Bilhete válido. Embarque autorizado.' : 'Bilhete inválido.');
      } catch (e: any) {
        Alert.alert('Erro', 'Falha ao validar o QR Code.');
      } finally {
        setTimeout(() => setProcessing(false), 800);
      }
    };

    if (!permission) {
      return (
        <SafeAreaView style={styles.centeredContainer}>
          <ActivityIndicator />
          <Text style={styles.muted}>Verificando permissões da câmera...</Text>
        </SafeAreaView>
      );
    }

    if (!permission.granted) {
      return (
        <SafeAreaView style={styles.centeredContainer}>
          <Text style={styles.subtitle}>Permita acesso à câmera</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
            <Text style={styles.primaryButtonText}>Conceder Permissão</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkButton} onPress={onBack}>
            <Text style={styles.link}>Cancelar</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}><Text style={styles.link}>{'< Voltar'}</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Scanner</Text>
          <View style={{ width: 64 }} />
        </View>
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1 }}
            facing={'back'}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleScan}
          />
        </View>
      </SafeAreaView>
    );
  };

// ---------- App Root (simple conditional navigation) ----------
type Route = 'login' | 'passenger' | 'operator' | 'scanner' | 'queue';

const Root: React.FC = () => {
  const { role } = useAuth();
  const [route, setRoute] = useState<Route>('login');

  useEffect(() => {
    if (role === 'passenger') setRoute('passenger');
    else if (role === 'operator') setRoute('operator');
    else setRoute('login');
  }, [role]);

  if (route === 'login') return <LoginScreen onSuccess={() => { /* role effect sets route */ }} />;
  if (route === 'passenger') return <PassengerScreen />;
  if (route === 'operator') return (
    <OperatorDashboard
      onOpenScanner={() => setRoute('scanner')}
      onOpenQueue={() => setRoute('queue')}
    />
  );
  if (route === 'scanner') return <ScannerScreen onBack={() => setRoute('operator')} />;
  if (route === 'queue') return <QueueScreen onBack={() => setRoute('operator')} />;
  return null;
};

export default function App() {
  return (
    <AuthProvider>
      <QueueProvider>
        <StatusBar style={Platform.OS === 'ios' ? 'dark' : 'light'} />
        <Root />
      </QueueProvider>
    </AuthProvider>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1020',
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B1020',
    padding: 24,
  },
  centeredFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0B1020',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2A3350',
  },
  headerTitle: {
    color: '#E7ECFF',
    fontSize: 18,
    fontWeight: '600',
  },
  title: {
    color: '#E7ECFF',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#A9B4D0',
    fontSize: 16,
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#121833',
    borderWidth: 1,
    borderColor: '#2A3350',
    color: '#E7ECFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: '#1F2937',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#E7ECFF',
    fontWeight: '600',
    fontSize: 16,
  },
  linkButton: {
    marginTop: 12,
    alignItems: 'center',
  },
  link: {
    color: '#60A5FA',
    fontWeight: '600',
  },
  muted: {
    color: '#A9B4D0',
  },
  mutedSmall: {
    color: '#A9B4D0',
    fontSize: 12,
  },
  card: {
    backgroundColor: '#121833',
    borderWidth: 1,
    borderColor: '#2A3350',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    maxWidth: 420,
  },
  cardTitle: {
    color: '#E7ECFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  queueNumber: {
    color: '#E7ECFF',
    fontSize: 48,
    fontWeight: '800',
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121833',
    borderWidth: 1,
    borderColor: '#2A3350',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  listIndex: {
    color: '#A9B4D0',
    width: 28,
    textAlign: 'center',
    marginRight: 8,
    fontWeight: '700',
  },
  listTitle: {
    color: '#E7ECFF',
    fontWeight: '600',
  },
});
