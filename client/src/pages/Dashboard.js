import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Alert,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Map as MapIcon,
  Notifications as NotificationsIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { sightingsAPI, notificationsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  
  const [stats, setStats] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
  });
  const [recentSightings, setRecentSightings] = useState([]);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();

    // Listen for new sightings
    if (socket) {
      socket.on('new-sighting', () => {
        loadDashboardData();
      });

      return () => {
        socket.off('new-sighting');
      };
    }
  }, [socket]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load sightings
      const [todayRes, weekRes, monthRes, notifRes] = await Promise.all([
        sightingsAPI.getAll({ hours: 24 }),
        sightingsAPI.getAll({ hours: 168 }),
        sightingsAPI.getAll({ hours: 720 }),
        notificationsAPI.getAll({ limit: 5 }),
      ]);

      setStats({
        today: todayRes.data.count,
        thisWeek: weekRes.data.count,
        thisMonth: monthRes.data.count,
      });

      setRecentSightings(todayRes.data.sightings.slice(0, 5));
      setRecentNotifications(notifRes.data.notifications);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWarningLevelColor = (level) => {
    switch (level) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const getWarningLevelLabel = (level) => {
    switch (level) {
      case 'high':
        return '危険';
      case 'medium':
        return '警戒';
      case 'low':
        return '注意';
      default:
        return level;
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        ダッシュボード
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        ようこそ、{user?.name}さん
      </Typography>

      {stats.today > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <strong>本日{stats.today}件</strong>のヒグマ目撃情報が報告されています。外出時はご注意ください。
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    今日の目撃
                  </Typography>
                  <Typography variant="h4">{stats.today}件</Typography>
                </Box>
                <WarningIcon color="error" sx={{ fontSize: 48 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    今週の目撃
                  </Typography>
                  <Typography variant="h4">{stats.thisWeek}件</Typography>
                </Box>
                <TrendingUpIcon color="warning" sx={{ fontSize: 48 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    今月の目撃
                  </Typography>
                  <Typography variant="h4">{stats.thisMonth}件</Typography>
                </Box>
                <MapIcon color="primary" sx={{ fontSize: 48 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            variant="contained"
            color="error"
            fullWidth
            size="large"
            startIcon={<WarningIcon />}
            onClick={() => navigate('/report')}
          >
            目撃情報を報告
          </Button>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            variant="outlined"
            fullWidth
            size="large"
            startIcon={<MapIcon />}
            onClick={() => navigate('/map')}
          >
            マップを見る
          </Button>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            variant="outlined"
            fullWidth
            size="large"
            startIcon={<NotificationsIcon />}
            onClick={() => navigate('/notifications')}
          >
            通知を確認
          </Button>
        </Grid>
      </Grid>

      {/* Recent Sightings and Notifications */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                最新の目撃情報
              </Typography>
              {recentSightings.length === 0 ? (
                <Typography color="text.secondary">
                  目撃情報はありません
                </Typography>
              ) : (
                <List>
                  {recentSightings.map((sighting) => (
                    <ListItem key={sighting.id} divider>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip
                              label={getWarningLevelLabel(sighting.warningLevel)}
                              color={getWarningLevelColor(sighting.warningLevel)}
                              size="small"
                            />
                            <Typography variant="body2">
                              {sighting.location || `${sighting.latitude.toFixed(4)}, ${sighting.longitude.toFixed(4)}`}
                            </Typography>
                          </Box>
                        }
                        secondary={`${formatDistanceToNow(new Date(sighting.createdAt), { addSuffix: true, locale: ja })} - ${sighting.user?.name || '匿名'}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
              <Button
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => navigate('/map')}
              >
                すべて表示
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                最新の通知
              </Typography>
              {recentNotifications.length === 0 ? (
                <Typography color="text.secondary">
                  通知はありません
                </Typography>
              ) : (
                <List>
                  {recentNotifications.map((notification) => (
                    <ListItem key={notification.id} divider>
                      <ListItemText
                        primary={notification.title}
                        secondary={formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: ja })}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
              <Button
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => navigate('/notifications')}
              >
                すべて表示
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;

