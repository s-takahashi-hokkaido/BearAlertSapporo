import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Alert,
  Grid,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { PhotoCamera, MyLocation } from '@mui/icons-material';
import { sightingsAPI } from '../services/api';

const ReportSighting = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formData, setFormData] = useState({
    latitude: '',
    longitude: '',
    location: '',
    bearCount: 1,
    hasCubs: false,
    behavior: 'unknown',
    warningLevel: 'medium',
    description: '',
    image: null,
  });

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('画像サイズは5MB以下にしてください');
        return;
      }
      
      setFormData({ ...formData, image: file });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError('お使いのブラウザは位置情報に対応していません');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        });
        setLocationLoading(false);
      },
      (error) => {
        setError('位置情報の取得に失敗しました。手動で入力してください。');
        setLocationLoading(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.latitude || !formData.longitude) {
      setError('位置情報を入力してください');
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('latitude', formData.latitude);
      submitData.append('longitude', formData.longitude);
      submitData.append('location', formData.location);
      submitData.append('bearCount', formData.bearCount);
      submitData.append('hasCubs', formData.hasCubs);
      submitData.append('behavior', formData.behavior);
      submitData.append('warningLevel', formData.warningLevel);
      submitData.append('description', formData.description);
      
      if (formData.image) {
        submitData.append('image', formData.image);
      }

      await sightingsAPI.create(submitData);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/map');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.error || '報告の送信に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        ヒグマ目撃情報を報告
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        目撃した情報を正確に報告してください。他の市民の安全に役立ちます。
      </Typography>

      {success && (
        <Alert severity="success" sx={{ mt: 2, mb: 2 }}>
          目撃情報を報告しました。マップページに移動します...
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box component="form" onSubmit={handleSubmit}>
              <Typography variant="h6" gutterBottom>
                位置情報
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={locationLoading ? <CircularProgress size={20} /> : <MyLocation />}
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  fullWidth
                >
                  {locationLoading ? '取得中...' : '現在地を取得'}
                </Button>
              </Box>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="緯度"
                    name="latitude"
                    type="number"
                    inputProps={{ step: '0.000001' }}
                    value={formData.latitude}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="経度"
                    name="longitude"
                    type="number"
                    inputProps={{ step: '0.000001' }}
                    value={formData.longitude}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>

              <TextField
                fullWidth
                label="場所の説明（例: 南区藤野、円山公園など）"
                name="location"
                value={formData.location}
                onChange={handleChange}
                sx={{ mb: 3 }}
              />

              <Typography variant="h6" gutterBottom>
                目撃詳細
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>警告レベル</InputLabel>
                <Select
                  name="warningLevel"
                  value={formData.warningLevel}
                  label="警告レベル"
                  onChange={handleChange}
                >
                  <MenuItem value="low">注意 - 遠くで目撃、静かに移動中</MenuItem>
                  <MenuItem value="medium">警戒 - 近くで目撃、または採餌中</MenuItem>
                  <MenuItem value="high">危険 - 非常に近い、攻撃的な行動</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="目撃頭数"
                name="bearCount"
                type="number"
                inputProps={{ min: 1 }}
                value={formData.bearCount}
                onChange={handleChange}
                sx={{ mb: 2 }}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    name="hasCubs"
                    checked={formData.hasCubs}
                    onChange={handleChange}
                  />
                }
                label="子熊を連れていた"
                sx={{ mb: 2 }}
              />

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>行動</InputLabel>
                <Select
                  name="behavior"
                  value={formData.behavior}
                  label="行動"
                  onChange={handleChange}
                >
                  <MenuItem value="unknown">不明</MenuItem>
                  <MenuItem value="calm">静か・移動中</MenuItem>
                  <MenuItem value="feeding">採餌中</MenuItem>
                  <MenuItem value="aggressive">攻撃的</MenuItem>
                  <MenuItem value="fleeing">逃走中</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={4}
                label="詳細説明（任意）"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="目撃時の状況を詳しく記載してください"
                sx={{ mb: 3 }}
              />

              <Box sx={{ mb: 3 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<PhotoCamera />}
                  fullWidth
                >
                  写真をアップロード（任意）
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
                {imagePreview && (
                  <Box sx={{ mt: 2 }}>
                    <img
                      src={imagePreview}
                      alt="プレビュー"
                      style={{ width: '100%', maxHeight: 300, objectFit: 'contain' }}
                    />
                  </Box>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="error"
                size="large"
                fullWidth
                disabled={loading || success}
              >
                {loading ? '送信中...' : '目撃情報を報告'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom color="error">
                ⚠️ 重要な注意事項
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>安全第一:</strong> 危険を感じたら、まず安全な場所に避難してください。報告は後からでも構いません。
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>正確な情報:</strong> 他の市民の安全のため、正確な情報を報告してください。
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>緊急時:</strong> 人が襲われた場合は、まず110番に通報してください。
              </Typography>
              <Typography variant="body2">
                <strong>虚偽報告の禁止:</strong> 虚偽の報告は絶対にしないでください。
              </Typography>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ヒグマ遭遇時の対処法
              </Typography>
              <Typography variant="body2" component="ul" sx={{ pl: 2 }}>
                <li>慌てて走らない</li>
                <li>背を向けない</li>
                <li>ゆっくり後退する</li>
                <li>大声を出さない</li>
                <li>目を合わせない</li>
              </Typography>
              <Button
                variant="text"
                size="small"
                onClick={() => navigate('/education')}
                sx={{ mt: 1 }}
              >
                詳しく見る
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportSighting;

