import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

const Education = () => {
  const encounterDos = [
    '慌てず冷静に行動する',
    'ヒグマから目を離さず、ゆっくり後退する',
    '大きく見せるために腕を広げる',
    '落ち着いた声で話しかける',
    '木や建物などの障害物の後ろに隠れる',
  ];

  const encounterDonts = [
    '走って逃げる（追いかけられます）',
    '背中を向ける',
    '大声で叫ぶ',
    '目を合わせ続ける',
    'フラッシュ撮影をする',
    '石を投げるなど刺激する',
  ];

  const preventionTips = [
    {
      title: 'ゴミの適切な管理',
      description: '生ゴミは収集日の朝に出す。夜間は絶対に出さない。',
    },
    {
      title: '果樹・農作物の管理',
      description: '収穫せずに放置しない。落果はすぐに片付ける。',
    },
    {
      title: '音を出して歩く',
      description: '森や藪に入る時は鈴やラジオで存在を知らせる。',
    },
    {
      title: '早朝・夕方は注意',
      description: 'ヒグマが活動的な時間帯は特に警戒する。',
    },
    {
      title: '単独行動を避ける',
      description: '可能な限り複数人で行動する。',
    },
  ];

  const faqItems = [
    {
      question: 'ヒグマはどのくらいのスピードで走れますか？',
      answer: 'ヒグマは時速50〜60kmで走ることができ、短距離であれば人間より圧倒的に速いです。そのため、走って逃げることは絶対に避けてください。',
    },
    {
      question: '子熊を見つけたらどうすればいいですか？',
      answer: '子熊の近くには必ず母熊がいます。母熊は子を守るため非常に攻撃的になります。子熊を見つけたら、絶対に近づかず、すぐにその場を離れてください。',
    },
    {
      question: 'ヒグマスプレーは効果がありますか？',
      answer: 'ヒグマスプレーは至近距離での遭遇時に有効な最終手段です。ただし、風向きや距離に注意が必要です。登山やハイキング時の携帯をお勧めします。',
    },
    {
      question: 'ヒグマは何を食べますか？',
      answer: 'ヒグマは雑食性で、植物（山菜、果実、どんぐりなど）、昆虫、魚、小動物など様々なものを食べます。人間の食べ物やゴミに慣れると、人里に頻繁に出没するようになります。',
    },
    {
      question: '札幌市内でヒグマが出る可能性が高い場所は？',
      answer: '南区、中央区（円山周辺）、西区（手稲山周辺）など、山林に近いエリアでの目撃が多くなっています。住宅地でも出没することがあるため、常に注意が必要です。',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        教育・啓発コンテンツ
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        ヒグマとの遭遇を避け、安全に暮らすための知識を学びましょう。
      </Typography>

      <Alert severity="error" sx={{ mb: 3 }}>
        <strong>緊急時:</strong> 人が襲われた場合は、まず110番に通報してください。
        その後、市役所（011-211-2111）または道庁（011-231-4111）に連絡してください。
      </Alert>

      {/* ヒグマ遭遇時の対処法 */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom color="error">
          🐻 ヒグマ遭遇時の対処法
        </Typography>
        
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="success.main">
                  ✅ すべきこと
                </Typography>
                <List>
                  {encounterDos.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircleIcon color="success" />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="error">
                  ❌ してはいけないこと
                </Typography>
                <List>
                  {encounterDonts.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CancelIcon color="error" />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* 予防策 */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          🛡️ ヒグマとの遭遇を防ぐために
        </Typography>
        
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {preventionTips.map((tip, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card variant="outlined">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <InfoIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" component="div">
                      {tip.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {tip.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* FAQ */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          ❓ よくある質問
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          {faqItems.map((item, index) => (
            <Accordion key={index}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">{item.question}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  {item.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Paper>

      {/* お問い合わせ先 */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          📞 お問い合わせ先
        </Typography>
        
        <List>
          <ListItem>
            <ListItemText
              primary="札幌市コールセンター"
              secondary="電話: 011-222-4894（8:00〜21.00）"
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="札幌市環境局環境都市推進部環境共生担当課"
              secondary="電話: 011-211-2879（平日8:45〜17:15）"
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="北海道環境生活部環境局自然環境課"
              secondary="電話: 011-231-4111（内線24-354）"
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="緊急通報（人が襲われた場合）"
              secondary="110番（警察）"
            />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
};

export default Education;

