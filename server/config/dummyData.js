/**
 * Dummy data for development without database
 */

const bcrypt = require('bcrypt');

// In-memory storage
const storage = {
  users: [],
  sightings: [],
  notifications: [],
  watchLocations: [],
};

// Initialize with dummy data
const initializeDummyData = async () => {
  console.log('Initializing dummy data...');

  // Create dummy users
  const hashedPassword = await bcrypt.hash('test123456', 10);
  
  storage.users = [
    {
      id: '1',
      email: 'test@example.com',
      password: hashedPassword,
      name: 'テストユーザー',
      phone: '090-1234-5678',
      role: 'citizen',
      isVerified: true,
      notificationEnabled: true,
      notificationRadius: 2000,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      email: 'admin@example.com',
      password: hashedPassword,
      name: '管理者',
      phone: '090-8765-4321',
      role: 'admin',
      isVerified: true,
      notificationEnabled: true,
      notificationRadius: 5000,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Create dummy sightings
  const now = new Date();
  storage.sightings = [
    {
      id: '1',
      userId: '1',
      latitude: 43.064167,
      longitude: 141.346944,
      location: '南区藤野',
      bearCount: 1,
      hasCubs: false,
      behavior: 'calm',
      warningLevel: 'medium',
      description: '住宅地近くで目撃しました',
      imageUrl: null,
      verificationStatus: 'verified',
      trustScore: 85,
      confirmedBy: 3,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      updatedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      user: {
        id: '1',
        name: 'テストユーザー',
        role: 'citizen',
      },
    },
    {
      id: '2',
      userId: '2',
      latitude: 43.054321,
      longitude: 141.356789,
      location: '南区真駒内',
      bearCount: 1,
      hasCubs: true,
      behavior: 'feeding',
      warningLevel: 'high',
      description: '子熊を連れていました。非常に警戒している様子です。',
      imageUrl: null,
      verificationStatus: 'verified',
      trustScore: 95,
      confirmedBy: 5,
      createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000), // 5 hours ago
      updatedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      user: {
        id: '2',
        name: '管理者',
        role: 'admin',
      },
    },
    {
      id: '3',
      userId: '1',
      latitude: 43.071234,
      longitude: 141.334567,
      location: '中央区円山',
      bearCount: 1,
      hasCubs: false,
      behavior: 'calm',
      warningLevel: 'low',
      description: '遠くで目撃。すぐに山に戻っていきました。',
      imageUrl: null,
      verificationStatus: 'pending',
      trustScore: 60,
      confirmedBy: 1,
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      user: {
        id: '1',
        name: 'テストユーザー',
        role: 'citizen',
      },
    },
    {
      id: '4',
      userId: '2',
      latitude: 43.045678,
      longitude: 141.367890,
      location: '南区石山',
      bearCount: 2,
      hasCubs: false,
      behavior: 'feeding',
      warningLevel: 'medium',
      description: '2頭で行動していました',
      imageUrl: null,
      verificationStatus: 'verified',
      trustScore: 80,
      confirmedBy: 4,
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      updatedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      user: {
        id: '2',
        name: '管理者',
        role: 'admin',
      },
    },
  ];

  // Create dummy watch locations
  storage.watchLocations = [
    {
      id: '1',
      userId: '1',
      name: '自宅',
      latitude: 43.060000,
      longitude: 141.350000,
      address: '札幌市南区藤野1条1丁目',
      radius: 1000,
      isPrimary: true,
      alertEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      userId: '1',
      name: '職場',
      latitude: 43.062000,
      longitude: 141.354000,
      address: '札幌市中央区大通',
      radius: 500,
      isPrimary: false,
      alertEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Create dummy notifications
  storage.notifications = [
    {
      id: '1',
      userId: '1',
      sightingId: '1',
      title: '【警戒】自宅周辺でヒグマ目撃',
      message: '自宅から約500m地点でヒグマが目撃されました。注意してください。',
      type: 'sighting_alert',
      priority: 'medium',
      isRead: false,
      latitude: 43.064167,
      longitude: 141.346944,
      distance: 500,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    },
    {
      id: '2',
      userId: '1',
      sightingId: '2',
      title: '【危険】自宅周辺で子熊を連れたヒグマ目撃',
      message: '自宅から約1200m地点で子熊を連れたヒグマが目撃されました。非常に危険です。',
      type: 'sighting_alert',
      priority: 'high',
      isRead: false,
      latitude: 43.054321,
      longitude: 141.356789,
      distance: 1200,
      createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
    },
    {
      id: '3',
      userId: '1',
      sightingId: null,
      title: 'ヒグマ見守りアプリへようこそ',
      message: 'アプリをご利用いただきありがとうございます。周辺のヒグマ情報をリアルタイムで確認できます。',
      type: 'system_info',
      priority: 'low',
      isRead: true,
      latitude: null,
      longitude: null,
      distance: null,
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    },
  ];

  console.log('Dummy data initialized successfully');
  console.log(`- Users: ${storage.users.length}`);
  console.log(`- Sightings: ${storage.sightings.length}`);
  console.log(`- Watch Locations: ${storage.watchLocations.length}`);
  console.log(`- Notifications: ${storage.notifications.length}`);
};

// Helper functions
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

const getDummyStorage = () => storage;

const resetDummyData = () => {
  storage.users = [];
  storage.sightings = [];
  storage.notifications = [];
  storage.watchLocations = [];
};

module.exports = {
  storage,
  initializeDummyData,
  generateId,
  getDummyStorage,
  resetDummyData,
};

