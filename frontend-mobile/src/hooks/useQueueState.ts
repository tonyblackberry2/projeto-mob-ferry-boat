import { useState, useEffect, useCallback } from 'react';
import { socketService } from '../services/socket';
import api from '../services/api';

interface QueueState {
  ticketId: string | null;
  status: 'idle' | 'generating' | 'queuing' | 'in-queue' | 'called' | 'served' | 'boarding' | 'completed';
  position: number | null;
  isInQueue: boolean;
  ticketData: any | null;
}

const QUEUE_STORAGE_KEY = 'sia-gf-queue-state';

export const useQueueState = () => {
  const [queueState, setQueueState] = useState<QueueState>({
    ticketId: null,
    status: 'idle',
    position: null,
    isInQueue: false,
    ticketData: null,
  });

  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializar estado do localStorage de forma segura
  useEffect(() => {
    try {
      const savedState = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        console.log('[QUEUE] Estado inicial recuperado:', parsedState);
        setQueueState(parsedState);
      }
    } catch (error) {
      console.error('[QUEUE] Erro ao recuperar estado inicial:', error);
      localStorage.removeItem(QUEUE_STORAGE_KEY);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Salvar estado no localStorage sempre que mudar
  useEffect(() => {
    if (!isInitialized) return; // Não salvar durante inicialização
    
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queueState));
      console.log('[QUEUE] Estado salvo:', queueState);
    } catch (error) {
      console.error('[QUEUE] Erro ao salvar estado:', error);
    }
  }, [queueState, isInitialized]);

  // Reconectar à fila após recarregar a página
  const reconnectToQueue = useCallback(async (ticketId: string) => {
    console.log('[QUEUE] Reconectando à fila para ticket:', ticketId);
    
    try {
      // Primeiro, obter status via HTTP
      const response = await api.get(`/bilhetes/queue-status/${ticketId}`);
      const queueStatus = response.data;
      
      console.log('[QUEUE] Status atual da fila (HTTP):', queueStatus);
      
      // Atualizar estado com dados do servidor
      setQueueState(prev => ({
        ...prev,
        position: queueStatus.position,
        status: queueStatus.status === 'waiting' ? 'in-queue' : 
               queueStatus.status === 'called' ? 'called' :
               queueStatus.status === 'served' ? 'served' :
               queueStatus.status === 'boarding' ? 'boarding' :
               queueStatus.status === 'completed' ? 'completed' : 'idle',
        isInQueue: ['waiting', 'called', 'served', 'boarding'].includes(queueStatus.status),
      }));
      
      // Conectar ao socket
      socketService.connect();
      
      // Entrar na sala do ticket
      const socket = socketService.getSocket();
      if (socket) {
        socket.join(ticketId);
      }
      
    } catch (error) {
      console.error('[QUEUE] Erro ao reconectar à fila:', error);
      // Se não conseguir obter status, limpar estado
      setQueueState(prev => ({
        ...prev,
        ticketId: null,
        status: 'idle',
        position: null,
        isInQueue: false,
        ticketData: null,
      }));
    }
  }, []);

  // Atualizar estado da fila
  const updateQueueState = useCallback((updates: Partial<QueueState>) => {
    setQueueState(prev => ({ ...prev, ...updates }));
  }, []);

  // Limpar estado (usado ao fazer logout)
  const clearQueueState = useCallback(() => {
    setQueueState({
      ticketId: null,
      status: 'idle',
      position: null,
      isInQueue: false,
      ticketData: null,
    });
    localStorage.removeItem(QUEUE_STORAGE_KEY);
  }, []);

  // Configurar listeners do socket
  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    // Listener para atualizações de posição
    const handlePositionUpdate = (data: { position: number; ticketId: string }) => {
      console.log('[QUEUE] Posição atualizada:', data);
      if (data.ticketId === queueState.ticketId) {
        updateQueueState({
          position: data.position,
          status: 'in-queue',
        });
      }
    };

    // Listener para quando for chamado
    const handleQueueCalled = (data: { ticketId: string; message: string }) => {
      console.log('[QUEUE] Chamado:', data);
      if (data.ticketId === queueState.ticketId) {
        updateQueueState({
          status: 'called',
          isInQueue: false,
        });
      }
    };

    // Listener para confirmação de embarque
    const handleBoardingConfirmed = (data: { ticketId: string; message: string }) => {
      console.log('[QUEUE] Embarque confirmado:', data);
      if (data.ticketId === queueState.ticketId) {
        updateQueueState({
          status: 'completed',
          isInQueue: false,
        });
      }
    };

    // Registrar listeners
    socket.on('queue:position', handlePositionUpdate);
    socket.on('queue:called', handleQueueCalled);
    socket.on('queue:boarding:confirmed', handleBoardingConfirmed);

    // Cleanup
    return () => {
      socket.off('queue:position', handlePositionUpdate);
      socket.off('queue:called', handleQueueCalled);
      socket.off('queue:boarding:confirmed', handleBoardingConfirmed);
    };
  }, [queueState.ticketId, updateQueueState]);

  // Reconectar automaticamente se houver ticket ativo
  useEffect(() => {
    if (!isInitialized) return; // Aguardar inicialização
    
    if (queueState.ticketId && queueState.status !== 'idle') {
      console.log('[QUEUE] Reconectando automaticamente...');
      reconnectToQueue(queueState.ticketId);
    }
  }, [isInitialized, queueState.ticketId, queueState.status, reconnectToQueue]);

  return {
    queueState,
    updateQueueState,
    clearQueueState,
    reconnectToQueue,
  };
};