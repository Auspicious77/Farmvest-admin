import { io, Socket } from 'socket.io-client';
import storageService from './storage.service';
import { Investment } from '@/types/investment.types';
import { Transaction } from '@/types/wallet.types';
import { Notification } from '@/types/notification.types';
import { Product } from '@/types/product.types';

const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:5000';

/**
 * Socket Service
 * Handles real-time WebSocket connections and events
 */

type SocketEventCallback<T = any> = (data: T) => void;

interface SocketEvents {
  // Investment events
  'investment-update': Investment;
  'investment-created': Investment;
  'investment-matured': Investment;
  'roi-payment': { investmentId: string; amount: number; date: string };
  
  // Wallet events
  'wallet-update': { balance: number; availableBalance: number };
  'transaction-update': Transaction;
  'transaction-completed': Transaction;
  
  // Notification events
  'notification': Notification;
  'notification-read': { notificationId: string };
  
  // Product events
  'product-update': Product;
  'product-status-changed': { productId: string; status: string };
  
  // Connection events
  'connect': void;
  'disconnect': void;
  'error': Error;
}

class SocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private eventListeners: Map<string, Set<SocketEventCallback>> = new Map();

  /**
   * Initialize socket connection
   */
  async connect(): Promise<void> {
    try {
      // Get auth token
      const token = await storageService.getAccessToken();
      
      if (!token) {
        console.warn('No auth token found, skipping socket connection');
        return;
      }

      // Create socket connection
      this.socket = io(SOCKET_URL, {
        auth: {
          token,
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: this.maxReconnectAttempts,
      });

      // Setup connection event listeners
      this.setupConnectionListeners();
      
      console.log('Socket connection initiated');
    } catch (error) {
      console.error('Error connecting to socket:', error);
    }
  }

  /**
   * Setup connection event listeners
   */
  private setupConnectionListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.emit('connect', undefined);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.isConnected = false;
      this.emit('disconnect', undefined);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.disconnect();
      }
      
      this.emit('error', error);
    });
  }

  /**
   * Disconnect socket
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.eventListeners.clear();
      console.log('Socket disconnected manually');
    }
  }

  /**
   * Check if socket is connected
   */
  get connected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  /**
   * Emit event to server
   */
  private emit<K extends keyof SocketEvents>(
    event: K,
    data: SocketEvents[K]
  ): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  /**
   * Subscribe to an event
   */
  on<K extends keyof SocketEvents>(
    event: K,
    callback: SocketEventCallback<SocketEvents[K]>
  ): () => void {
    if (!this.socket) {
      console.warn('Socket not connected, event listener not added');
      return () => {};
    }

    // Add to local listeners
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);

    // Listen to socket event (cast to any to bypass type check)
    this.socket.on(event as string, callback as any);

    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  /**
   * Unsubscribe from an event
   */
  off<K extends keyof SocketEvents>(
    event: K,
    callback: SocketEventCallback<SocketEvents[K]>
  ): void {
    if (this.socket) {
      this.socket.off(event as string, callback as any);
    }

    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.eventListeners.delete(event);
      }
    }
  }

  /**
   * Subscribe to investment updates
   */
  subscribeToInvestments(userId: string): void {
    if (!this.socket || !this.connected) {
      console.warn('Socket not connected, cannot subscribe to investments');
      return;
    }
    this.socket.emit('subscribe-investments', { userId });
    console.log('Subscribed to investment updates');
  }

  /**
   * Unsubscribe from investment updates
   */
  unsubscribeFromInvestments(userId: string): void {
    if (!this.socket || !this.connected) return;
    this.socket.emit('unsubscribe-investments', { userId });
    console.log('Unsubscribed from investment updates');
  }

  /**
   * Subscribe to wallet updates
   */
  subscribeToWallet(userId: string): void {
    if (!this.socket || !this.connected) {
      console.warn('Socket not connected, cannot subscribe to wallet');
      return;
    }
    this.socket.emit('subscribe-wallet', { userId });
    console.log('Subscribed to wallet updates');
  }

  /**
   * Unsubscribe from wallet updates
   */
  unsubscribeFromWallet(userId: string): void {
    if (!this.socket || !this.connected) return;
    this.socket.emit('unsubscribe-wallet', { userId });
    console.log('Unsubscribed from wallet updates');
  }

  /**
   * Subscribe to product updates
   */
  subscribeToProduct(productId: string): void {
    if (!this.socket || !this.connected) {
      console.warn('Socket not connected, cannot subscribe to product');
      return;
    }
    this.socket.emit('subscribe-product', { productId });
    console.log('Subscribed to product updates:', productId);
  }

  /**
   * Unsubscribe from product updates
   */
  unsubscribeFromProduct(productId: string): void {
    if (!this.socket || !this.connected) return;
    this.socket.emit('unsubscribe-product', { productId });
    console.log('Unsubscribed from product updates:', productId);
  }

  /**
   * Subscribe to all user-related events
   */
  subscribeToUserEvents(userId: string): void {
    this.subscribeToInvestments(userId);
    this.subscribeToWallet(userId);
    console.log('Subscribed to all user events');
  }

  /**
   * Unsubscribe from all user-related events
   */
  unsubscribeFromUserEvents(userId: string): void {
    this.unsubscribeFromInvestments(userId);
    this.unsubscribeFromWallet(userId);
    console.log('Unsubscribed from all user events');
  }

  /**
   * Mark notification as read via socket
   */
  markNotificationAsRead(notificationId: string): void {
    if (!this.socket || !this.connected) return;
    this.socket.emit('notification-read', { notificationId });
  }
}

export default new SocketService();
