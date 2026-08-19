import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    notificationEnabled: true,
    notificationRadius: 2000,
  });

  const [watchLocations, setWatchLocations] = useState([]);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [newLocation, setNewLocation] = useState({
    name: '',
    latitude: '',
    longitude: '',
    address: '',
    radius: 1000,
    isPrimary: false,
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        notificationEnabled: user.notificationEnabled ?? true,
        notificationRadius: user.notificationRadius || 2000,
      });
    }
    loadWatchLocations();
  }, [user]);

  const loadWatchLocations = async () => {
    try {
      const response = await usersAPI.getWatchLocations();
      setWatchLocations(response.data.locations);
    } catch (error) {
      console.error('Failed to load watch locations:', error);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value, checked, type } = e.target;
    setProfileData({
      ...profileData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await usersAPI.updateProfile(profileData);
      updateUser(response.data.user);
      setSuccess('プロフィールを更新しました');
    } catch (error) {
      setError('更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationDialogOpen = (location = null) => {
    if (location) {
      setEditingLocation(location);
      setNewLocation({
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address || '',
        radius: location.radius,
        isPrimary: location.isPrimary,
      });
    } else {
      setEditingLocation(null);
      setNewLocation({
        name: '',
        latitude: '',
        longitude: '',
        address: '',
        radius: 1000,
        isPrimary: false,
      });
    }
    setLocationDialogOpen(true);
  };

  const handleLocationDialogClose = () => {
    setLocationDialogOpen(false);
    setEditingLocation(null);
  };

  const handleLocationChange = (e) => {
    const { name, value, checked, type } = e.target;
    setNewLocation({
      ...newLocation,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleLocationSubmit = async () => {
    try {
      if (editingLocation) {
        await usersAPI.updateWatchLocation(editingLocation.id, newLocation);
        setSuccess('監視エリアを更新しました');
      } else {
        await usersAPI.addWatchLocation(newLocation);
        setSuccess('監視エリアを追加しました');
      }
      loadWatchLocations();
      handleLocationDialogClose();
    } catch (error) {
      setError('保存に失敗しました');
    }
  };

  const handleLocationDelete = async (id) => {
    if (window.confirm('この監視エリアを削除しますか？')) {
      try {
        await usersAPI.deleteWatchLocation(id);
        setSuccess('監視エリアを削除しました');
        loadWatchLocations();
      } catch (error) {
        setError('削除に失敗しました');
      }
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        プロフィール設定
      </Typography>

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              基本情報
            </Typography>
            <Box component="form" onSubmit={handleProfileSubmit}>
              <TextField
                fullWidth
                label="お名前"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                sx={{ mb: 2 }}
                required
              />
              <TextField
                fullWidth
                label="電話番号"
                name="phone"
                value={profileData.phone}
                onChange={handleProfileChange}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="メールアドレス"
                value={user?.email || ''}
                disabled
                sx={{ mb: 3 }}
                helperText="メールアドレスは変更できません"
              />

              <Typography variant="subtitle1" gutterBottom>
                通知設定
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={profileData.notificationEnabled}
                    onChange={handleProfileChange}
                    name="notificationEnabled"
                  />
                }
                label="通知を有効にする"
                sx={{ mb: 2 }}
              />

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>通知範囲</InputLabel>
                <Select
                  name="notificationRadius"
                  value={profileData.notificationRadius}
                  label="通知範囲"
                  onChange={handleProfileChange}
                >
                  <MenuItem value={500}>500m</MenuItem>
                  <MenuItem value={1000}>1km</MenuItem>
                  <MenuItem value={2000}>2km</MenuItem>
                  <MenuItem value={5000}>5km</MenuItem>
                </Select>
              </FormControl>

              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
              >
                {loading ? '更新中...' : '保存'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                監視エリア
              </Typography>
              <Button
                startIcon={<AddIcon />}
                onClick={() => handleLocationDialogOpen()}
              >
                追加
              </Button>
            </Box>

            <Typography variant="body2" color="text.secondary" paragraph>
              自宅、学校、職場など、警告を受け取りたいエリアを登録してください。
            </Typography>

            {watchLocations.length === 0 ? (
              <Typography color="text.secondary" textAlign="center" py={3}>
                監視エリアが登録されていません
              </Typography>
            ) : (
              <List>
                {watchLocations.map((location) => (
                  <ListItem
                    key={location.id}
                    secondaryAction={
                      <>
                        <IconButton
                          edge="end"
                          onClick={() => handleLocationDialogOpen(location)}
                          sx={{ mr: 1 }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          onClick={() => handleLocationDelete(location.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    }
                  >
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography>{location.name}</Typography>
                          {location.isPrimary && (
                            <Typography
                              variant="caption"
                              sx={{
                                px: 1,
                                py: 0.25,
                                bgcolor: 'primary.main',
                                color: 'white',
                                borderRadius: 1,
                              }}
                            >
                              メイン
                            </Typography>
                          )}
                        </Box>
                      }
                      secondary={`範囲: ${location.radius}m ${location.address ? `| ${location.address}` : ''}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Location Dialog */}
      <Dialog open={locationDialogOpen} onClose={handleLocationDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingLocation ? '監視エリアを編集' : '監視エリアを追加'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="名前（例: 自宅、学校）"
            name="name"
            value={newLocation.name}
            onChange={handleLocationChange}
            sx={{ mt: 2, mb: 2 }}
            required
          />
          <TextField
            fullWidth
            label="住所（任意）"
            name="address"
            value={newLocation.address}
            onChange={handleLocationChange}
            sx={{ mb: 2 }}
          />
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="緯度"
                name="latitude"
                type="number"
                inputProps={{ step: '0.000001' }}
                value={newLocation.latitude}
                onChange={handleLocationChange}
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="経度"
                name="longitude"
                type="number"
                inputProps={{ step: '0.000001' }}
                value={newLocation.longitude}
                onChange={handleLocationChange}
                required
              />
            </Grid>
          </Grid>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>警告範囲</InputLabel>
            <Select
              name="radius"
              value={newLocation.radius}
              label="警告範囲"
              onChange={handleLocationChange}
            >
              <MenuItem value={500}>500m</MenuItem>
              <MenuItem value={1000}>1km</MenuItem>
              <MenuItem value={2000}>2km</MenuItem>
              <MenuItem value={3000}>3km</MenuItem>
            </Select>
          </FormControl>
          <FormControlLabel
            control={
              <Switch
                checked={newLocation.isPrimary}
                onChange={handleLocationChange}
                name="isPrimary"
              />
            }
            label="メインエリアとして設定"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLocationDialogClose}>キャンセル</Button>
          <Button onClick={handleLocationSubmit} variant="contained">
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Profile;

