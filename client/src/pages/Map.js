import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  CircularProgress,
} from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { sightingsAPI } from '../services/api';
import { useSocket } from '../contexts/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom marker icons
const getMarkerIcon = (warningLevel) => {
  const color = warningLevel === 'high' ? 'red' : warningLevel === 'medium' ? 'orange' : 'yellow';
  
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

const Map = () => {
  const { socket } = useSocket();
  const [sightings, setSightings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('24');
  const [warningFilter, setWarningFilter] = useState('all');
  
  // Sapporo center coordinates
  const center = [43.064167, 141.346944];

  useEffect(() => {
    loadSightings();

    // Listen for new sightings
    if (socket) {
      socket.on('new-sighting', (newSighting) => {
        setSightings((prev) => [newSighting, ...prev]);
      });

      return () => {
        socket.off('new-sighting');
      };
    }
  }, [socket, timeRange]);

  const loadSightings = async () => {
    try {
      setLoading(true);
      const response = await sightingsAPI.getAll({ hours: parseInt(timeRange) });
      setSightings(response.data.sightings);
    } catch (error) {
      console.error('Failed to load sightings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTimeRangeChange = (event, newValue) => {
    if (newValue !== null) {
      setTimeRange(newValue);
    }
  };

  const handleWarningFilterChange = (event) => {
    setWarningFilter(event.target.value);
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

  const filteredSightings = warningFilter === 'all'
    ? sightings
    : sightings.filter(s => s.warningLevel === warningFilter);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        リアルタイム出没マップ
      </Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <ToggleButtonGroup
            value={timeRange}
            exclusive
            onChange={handleTimeRangeChange}
            size="small"
          >
            <ToggleButton value="24">24時間</ToggleButton>
            <ToggleButton value="168">1週間</ToggleButton>
            <ToggleButton value="720">1ヶ月</ToggleButton>
          </ToggleButtonGroup>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>警告レベル</InputLabel>
            <Select
              value={warningFilter}
              label="警告レベル"
              onChange={handleWarningFilterChange}
            >
              <MenuItem value="all">すべて</MenuItem>
              <MenuItem value="high">危険</MenuItem>
              <MenuItem value="medium">警戒</MenuItem>
              <MenuItem value="low">注意</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
            表示件数: {filteredSightings.length}件
          </Typography>
        </Box>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      ) : (
        <Paper sx={{ height: '70vh', overflow: 'hidden' }}>
          <MapContainer
            center={center}
            zoom={11}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {filteredSightings.map((sighting) => (
              <React.Fragment key={sighting.id}>
                <Marker
                  position={[parseFloat(sighting.latitude), parseFloat(sighting.longitude)]}
                  icon={getMarkerIcon(sighting.warningLevel)}
                >
                  <Popup>
                    <Box sx={{ minWidth: 200 }}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Chip
                          label={getWarningLevelLabel(sighting.warningLevel)}
                          color={getWarningLevelColor(sighting.warningLevel)}
                          size="small"
                        />
                        <Chip
                          label={`信頼度: ${sighting.trustScore}`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      
                      <Typography variant="body2" gutterBottom>
                        <strong>場所:</strong> {sighting.location || '情報なし'}
                      </Typography>
                      
                      <Typography variant="body2" gutterBottom>
                        <strong>目撃数:</strong> {sighting.bearCount}頭
                        {sighting.hasCubs && ' (子熊含む)'}
                      </Typography>
                      
                      {sighting.description && (
                        <Typography variant="body2" gutterBottom>
                          <strong>詳細:</strong> {sighting.description}
                        </Typography>
                      )}
                      
                      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        {formatDistanceToNow(new Date(sighting.createdAt), { addSuffix: true, locale: ja })}
                      </Typography>
                      
                      <Typography variant="caption" color="text.secondary">
                        報告者: {sighting.user?.name || '匿名'}
                      </Typography>
                      
                      {sighting.imageUrl && (
                        <Box mt={1}>
                          <img
                            src={`http://localhost:5000${sighting.imageUrl}`}
                            alt="目撃写真"
                            style={{ width: '100%', borderRadius: 4 }}
                          />
                        </Box>
                      )}
                    </Box>
                  </Popup>
                </Marker>
                
                {/* Warning circle */}
                <Circle
                  center={[parseFloat(sighting.latitude), parseFloat(sighting.longitude)]}
                  radius={500}
                  pathOptions={{
                    color: sighting.warningLevel === 'high' ? 'red' : sighting.warningLevel === 'medium' ? 'orange' : 'yellow',
                    fillColor: sighting.warningLevel === 'high' ? 'red' : sighting.warningLevel === 'medium' ? 'orange' : 'yellow',
                    fillOpacity: 0.1,
                  }}
                />
              </React.Fragment>
            ))}
          </MapContainer>
        </Paper>
      )}
    </Box>
  );
};

export default Map;

