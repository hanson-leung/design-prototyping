import React, { useState } from 'react'
import {
  Box, Typography, AppBar, Toolbar, IconButton, Avatar, TextField,
  InputAdornment, List, ListItemButton, ListItemIcon, ListItemText,
  Paper, Card, CardActionArea, Chip, Badge, Button,
} from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import {
  AutoAwesome as SparklesIcon,
  Search as SearchIcon,
  Notifications as BellIcon,
  HelpOutline as HelpIcon,
  Dashboard as DashboardIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as AccountingIcon,
  Description as BillsIcon,
  BarChart as AnalyticsIcon,
  Shield as ShieldIcon,
  Settings as SettingsIcon,
  ChevronRight as ChevronRightIcon,
  AccountTree as GitBranchIcon,
  Email as EmailIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material'
import SetupAssistant from './SetupAssistant'

const R = '10px'
const R_SM = '8px'
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif'

const theme = createTheme({
  palette: {
    primary: { main: '#111111' },
    background: { default: '#f7f7f7', paper: '#ffffff' },
    text: { primary: '#111111', secondary: '#666666', disabled: '#999999' },
    divider: '#e5e5e5',
  },
  typography: { fontFamily: FONT },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: R_SM } } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiCard: { styleOverrides: { root: { borderRadius: R } } },
    MuiChip: { styleOverrides: { root: { borderRadius: R_SM } } },
  },
})

const NAV_ITEMS = [
  { icon: DashboardIcon, label: 'Dashboard' },
  { icon: CreditCardIcon, label: 'Transactions' },
  { icon: AccountingIcon, label: 'Accounting' },
  { icon: BillsIcon, label: 'Bills' },
  { icon: AnalyticsIcon, label: 'Analytics' },
  { icon: ShieldIcon, label: 'Policies', active: true },
  { icon: SettingsIcon, label: 'Settings' },
]

const POLICIES = [
  { name: 'General Employee Spending', members: 234, rules: 3 },
  { name: 'Sales — Travel & Client Meals', members: 67, rules: 5 },
  { name: 'Contractors & Freelancers', members: 48, rules: 2 },
  { name: 'Marketing — Events & Sponsorships', members: 31, rules: 4 },
]

const RECOMMENDATIONS = {
  'adv-workflows-receipts': { id: 'adv-workflows-receipts', title: 'Advanced Workflows', description: 'Set up conditional rules for your spending policies' },
  'gmail-integration': { id: 'gmail-integration', title: 'Gmail Integration', description: 'Automatically capture receipts from employee email' },
}

const SetupAssistantDemo = () => {
  const [activeFlow, setActiveFlow] = useState(null)

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Top Nav */}
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
          <Toolbar variant="dense" sx={{ gap: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ width: 28, height: 28, bgcolor: '#111', fontSize: 12, fontWeight: 700, borderRadius: R_SM }}>R</Avatar>
              <Typography variant="subtitle2" fontWeight={600}>Ramp</Typography>
            </Box>
            <TextField
              size="small"
              placeholder="Search..."
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment>,
                sx: { borderRadius: R, bgcolor: '#f7f7f7', '& fieldset': { border: 'none' } },
              }}
              sx={{ width: 240 }}
            />
            <Box sx={{ flex: 1 }} />
            <IconButton size="small" sx={{ borderRadius: '50%' }}>
              <Badge variant="dot" color="error"><BellIcon fontSize="small" /></Badge>
            </IconButton>
            <IconButton size="small" sx={{ borderRadius: '50%' }}><HelpIcon fontSize="small" /></IconButton>
            <Avatar sx={{ width: 30, height: 30, bgcolor: '#f0f0f0', borderRadius: '50%' }}>
              <Typography variant="caption" fontWeight={700} color="text.primary" sx={{ fontSize: '0.65rem' }}>HL</Typography>
            </Avatar>
          </Toolbar>
        </AppBar>

        <Box sx={{ display: 'flex' }}>
          {/* Sidebar */}
          <Box sx={{ width: 210, flexShrink: 0, bgcolor: 'background.paper', borderRight: '1px solid', borderColor: 'divider', minHeight: 'calc(100vh - 48px)', position: 'sticky', top: 48, alignSelf: 'flex-start' }}>
            <List dense sx={{ p: 0.75 }}>
              {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
                <ListItemButton
                  key={label}
                  selected={active}
                  sx={{ borderRadius: R_SM, mb: 0.25, py: 0.75, '&.Mui-selected': { bgcolor: '#f7f7f7' } }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}><Icon sx={{ fontSize: 18, color: active ? 'text.primary' : 'text.secondary' }} /></ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2', fontSize: '0.8125rem', fontWeight: active ? 600 : 400 }} />
                </ListItemButton>
              ))}
            </List>
          </Box>

          {/* Main */}
          <Box sx={{ flex: 1, p: 4, maxWidth: 960 }}>
            <Typography variant="h5" fontWeight={600} gutterBottom>Spending Policies</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>Manage rules and controls for your company's spending</Typography>

            {/* Recommendation Banner */}
            <Paper
              variant="outlined"
              sx={{ mb: 4, p: 2.5, borderRadius: R, bgcolor: '#ffffff', borderColor: '#e5e5e5' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: '#f7f7f7', borderRadius: R_SM }}>
                  <SparklesIcon sx={{ color: '#111', fontSize: 18 }} />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Chip label="Recommendation" size="small" sx={{ mb: 0.5, height: 18, fontSize: '0.575rem', fontWeight: 700, bgcolor: '#f0f0f0', color: '#666', textTransform: 'uppercase', letterSpacing: 0.5 }} />
                  <Typography variant="subtitle2" fontWeight={600}>Require receipts for all spend over $75</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.8125rem' }}>
                    73% of companies your size use receipt requirements. Your finance team is likely chasing down missing receipts manually.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  disableElevation
                  startIcon={<SparklesIcon sx={{ fontSize: 14 }} />}
                  onClick={() => setActiveFlow('adv-workflows-receipts')}
                  sx={{ flexShrink: 0, bgcolor: '#111', color: 'white', '&:hover': { bgcolor: '#333' }, fontSize: '0.8125rem', borderRadius: R_SM }}
                >
                  Set up now
                </Button>
              </Box>
            </Paper>

            {/* Policy List */}
            <Paper variant="outlined" sx={{ borderRadius: R, overflow: 'hidden', mb: 3, borderColor: '#e5e5e5' }}>
              <Box sx={{ px: 2.5, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" fontWeight={600}>Active Policies</Typography>
                <Button size="small" sx={{ color: '#111', fontSize: '0.8125rem' }}>+ New policy</Button>
              </Box>
              {POLICIES.map((policy, i) => (
                <Box
                  key={i}
                  sx={{
                    px: 2.5, py: 1.5,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: i < POLICIES.length - 1 ? '1px solid' : 'none', borderColor: 'divider',
                    cursor: 'pointer', '&:hover': { bgcolor: '#fafafa' }, transition: 'background 0.15s',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: '#f7f7f7', borderRadius: R_SM }}>
                      <ShieldIcon sx={{ color: '#999', fontSize: 18 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.8125rem' }}>{policy.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{policy.members} members · {policy.rules} rules</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip label="Active" size="small" sx={{ height: 20, bgcolor: '#f0f0f0', color: '#666', fontWeight: 600, fontSize: '0.675rem' }} />
                    <ChevronRightIcon sx={{ color: 'text.disabled', fontSize: 18 }} />
                  </Box>
                </Box>
              ))}
            </Paper>

            {/* Feature cards */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Card variant="outlined" sx={{ borderColor: '#e5e5e5', transition: 'all 0.15s', '&:hover': { borderColor: '#ccc' } }}>
                <CardActionArea onClick={() => setActiveFlow('adv-workflows-receipts')} sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <Avatar variant="rounded" sx={{ width: 32, height: 32, bgcolor: '#f7f7f7', borderRadius: R_SM }}>
                      <GitBranchIcon sx={{ fontSize: 16, color: '#666' }} />
                    </Avatar>
                    <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.8125rem' }}>Advanced Workflows</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">Create if/then rules for automated spend management</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1.5, color: '#111' }}>
                    <SparklesIcon sx={{ fontSize: 12 }} />
                    <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.7rem' }}>Set up with AI assistant</Typography>
                    <ChevronRightIcon sx={{ fontSize: 12 }} />
                  </Box>
                </CardActionArea>
              </Card>

              <Card variant="outlined" sx={{ borderColor: '#e5e5e5', transition: 'all 0.15s', '&:hover': { borderColor: '#ccc' } }}>
                <CardActionArea onClick={() => setActiveFlow('gmail-integration')} sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <Avatar variant="rounded" sx={{ width: 32, height: 32, bgcolor: '#f7f7f7', borderRadius: R_SM }}>
                      <EmailIcon sx={{ fontSize: 16, color: '#666' }} />
                    </Avatar>
                    <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.8125rem' }}>Gmail Integration</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">Auto-capture receipts from employee email inboxes</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1.5, color: '#111' }}>
                    <SparklesIcon sx={{ fontSize: 12 }} />
                    <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.7rem' }}>Set up with AI assistant</Typography>
                    <ChevronRightIcon sx={{ fontSize: 12 }} />
                  </Box>
                </CardActionArea>
              </Card>
            </Box>
          </Box>
        </Box>

        {activeFlow && (
          <SetupAssistant
            key={activeFlow}
            recommendation={RECOMMENDATIONS[activeFlow]}
            onClose={() => setActiveFlow(null)}
            onComplete={(id, data) => setActiveFlow(null)}
          />
        )}
      </Box>
    </ThemeProvider>
  )
}

export default SetupAssistantDemo
