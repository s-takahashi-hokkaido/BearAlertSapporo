const WebSocket = require('ws');

class WebSocketServer {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map(); // Map userId to WebSocket connection
    this.setupConnectionHandler();
  }

  setupConnectionHandler() {
    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection');

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleMessage(ws, data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        // Remove client from map
        for (const [userId, socket] of this.clients.entries()) {
          if (socket === ws) {
            this.clients.delete(userId);
            console.log(`User ${userId} disconnected`);
            break;
          }
        }
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
  }

  handleMessage(ws, data) {
    const { type, payload } = data;

    switch (type) {
      case 'authenticate':
        this.handleAuthentication(ws, payload);
        break;
      case 'subscribe_location':
        this.handleLocationSubscription(ws, payload);
        break;
      default:
        console.log('Unknown message type:', type);
    }
  }

  handleAuthentication(ws, payload) {
    const { userId } = payload;
    if (userId) {
      this.clients.set(userId, ws);
      console.log(`User ${userId} authenticated`);
      ws.send(JSON.stringify({
        type: 'authenticated',
        message: 'Successfully authenticated',
      }));
    }
  }

  handleLocationSubscription(ws, payload) {
    const { latitude, longitude, radius } = payload;
    // Store subscription info on the WebSocket object
    ws.subscription = { latitude, longitude, radius };
    console.log('Location subscription set:', payload);
  }

  // Broadcast new sighting to all connected clients
  broadcastNewSighting(sighting) {
    const message = JSON.stringify({
      type: 'new_sighting',
      payload: sighting,
    });

    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        // Check if client has location subscription
        if (client.subscription) {
          const distance = this.calculateDistance(
            client.subscription.latitude,
            client.subscription.longitude,
            sighting.latitude,
            sighting.longitude
          );

          if (distance <= client.subscription.radius) {
            client.send(message);
          }
        } else {
          // Send to all clients without subscription filter
          client.send(message);
        }
      }
    });
  }

  // Broadcast sighting update
  broadcastSightingUpdate(sighting) {
    const message = JSON.stringify({
      type: 'sighting_update',
      payload: sighting,
    });

    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Send message to specific user
  sendToUser(userId, type, payload) {
    const ws = this.clients.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
    }
  }

  // Calculate distance between two coordinates (in meters)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
      Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }
}

module.exports = WebSocketServer;

