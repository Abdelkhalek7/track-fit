import { MotionData } from '../types/workout.types';

// Mock implementation of BLE sensor service
class SensorService {
  private connected = false;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private subscribers: Array<(data: MotionData) => void> = [];

  async startScan(): Promise<void> {
    console.log('Scanning for BLE sensors...');
    return new Promise((resolve) => setTimeout(resolve, 1000));
  }

  async connect(deviceId: string): Promise<void> {
    console.log(`Connecting to ${deviceId}...`);
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = true;
        resolve();
      }, 1000);
    });
  }

  subscribeToMotion(callback: (data: MotionData) => void) {
    this.subscribers.push(callback);

    // Mock incoming data if connected
    if (!this.intervalId) {
      let t = 0;
      this.intervalId = setInterval(() => {
        t += 0.1;
        const amplitude = 50 + Math.sin(t) * 40; // Sine wave mock
        const repDetected = amplitude > 85 && Math.sin(t - 0.1) * 40 + 50 <= 85;

        const data: MotionData = {
          timestamp: Date.now(),
          accelerometerX: 0,
          accelerometerY: 0,
          accelerometerZ: 0,
          amplitude,
          repDetected,
        };
        this.subscribers.forEach((cb) => cb(data));
      }, 100);
    }

    return {
      unsubscribe: () => {
        this.subscribers = this.subscribers.filter((cb) => cb !== callback);
        if (this.subscribers.length === 0 && this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }
      },
    };
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }
}

export const sensorService = new SensorService();
