import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container, Chip, Select, MenuItem, FormControl, Button, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box,
  Typography, Alert, IconButton, useMediaQuery, useTheme
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import TableBarIcon from '@mui/icons-material/TableBar';
import DeleteIcon from '@mui/icons-material/Delete';

const API_URL = 'http://localhost:5000/api/orders';

function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const loadOrders = async () => {
    try {
      setError(null);
      const response = await axios.get(API_URL);
      console.log('✅ Orders loaded:', response.data.length);
      setOrders(response.data);
    } catch (err) {
      console.error('Backend error:', err);
      setError('Backend not connected (check port 5000)');
    }
    setLoading(false);
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/${orderId}/status`, { status: newStatus });
      console.log('Status updated:', newStatus);
      loadOrders();
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const deleteOrder = async (orderId) => {
    if (window.confirm(`Delete Table order?`)) {
      try {
        await axios.delete(`${API_URL}/${orderId}`);
        console.log('🗑️ Order deleted');
        loadOrders();
      } catch (err) {
        alert('Delete failed');
        console.error(err);
      }
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = orders.filter(order => 
    filter === 'all' || order.status === filter
  );

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        p: { xs: 1, sm: 2, md: 3 }
      }}
    >
      <Container maxWidth="xl">
        {/* HEADER - RESPONSIVE */}
        <Paper 
          sx={{ 
            textAlign: 'center', 
            mb: 3, 
            py: { xs: 3, sm: 4 }, 
            bgcolor: 'rgba(255,255,255,0.15)', 
            borderRadius: 3,
            boxShadow: 3
          }}
        >
          <TableBarIcon sx={{ fontSize: { xs: 50, md: 70 }, color: 'white', mb: 2 }} />
          <Typography 
            variant={isMobile ? "h4" : "h2"} 
            sx={{ color: 'white', mb: 1, fontWeight: 'bold' }}
          >
            THE ROYAL KITCHEN
          </Typography>
          <Typography 
            variant={isMobile ? "h6" : "h4"} 
            sx={{ color: 'white', mb: { xs: 1, md: 2 } }}
          >
            Live Kitchen Dashboard
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ color: 'rgba(255,255,255,0.9)', mb: 2, fontSize: { xs: '0.9rem', md: '1.1rem' } }}
          >
            {filteredOrders.length} Active Orders | Auto Refreshing...
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<RefreshIcon />} 
            onClick={loadOrders}
            size={isMobile ? "small" : "medium"}
            sx={{ 
              backgroundColor: 'white', 
              color: '#059669', 
              px: { xs: 2, md: 4 },
              fontSize: { xs: '0.8rem', md: '1rem' }
            }}
          >
            Refresh
          </Button>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error} 
            <Button onClick={loadOrders} size="small" sx={{ ml: 2 }}>Retry</Button>
          </Alert>
        )}

        {/* MOBILE FILTER - FULL WIDTH */}
        <Paper sx={{ p: { xs: 2, md: 3 }, mb: 3, borderRadius: 2 }}>
          <FormControl 
            size="small" 
            fullWidth 
            sx={{ minWidth: { xs: '100%', md: 200 } }}
          >
            <Select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
            >
              <MenuItem value="all">👀 All Orders ({orders.length})</MenuItem>
              <MenuItem value="pending">⏳ Pending ({orders.filter(o => o.status === 'pending').length})</MenuItem>
              <MenuItem value="preparing">🔥 Cooking ({orders.filter(o => o.status === 'preparing').length})</MenuItem>
              <MenuItem value="ready">✅ Ready ({orders.filter(o => o.status === 'ready').length})</MenuItem>
              <MenuItem value="served">✅ Delivered ({orders.filter(o => o.status === 'served').length})</MenuItem>
            </Select>
          </FormControl>
        </Paper>

        {/* RESPONSIVE TABLE - MOBILE CARDS */}
        <Paper sx={{ overflow: 'hidden', borderRadius: 3, boxShadow: 8 }}>
          {isMobile ? (
            /* MOBILE CARD VIEW */
            <Box sx={{ maxHeight: '75vh', overflow: 'auto', p: 2 }}>
              {loading ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <CircularProgress size={50} />
                  <Typography sx={{ mt: 2, color: 'grey.600' }}>
                    Loading THE ROYAL KITCHEN orders...
                  </Typography>
                </Box>
              ) : filteredOrders.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 12 }}>
                  <TableBarIcon sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
                  <Typography variant="h5" color="grey.600">
                    No orders {filter !== 'all' ? `in "${filter}" status` : 'yet'}
                  </Typography>
                  <Typography color="grey.500">
                    Waiting for table QR scans from customers
                  </Typography>
                </Box>
              ) : (
                filteredOrders.map((order) => (
                  <Paper 
                    key={order._id} 
                    sx={{ 
                      mb: 2, 
                      p: 3, 
                      borderRadius: 2,
                      '&:hover': { bgcolor: 'rgba(16,185,129,0.08)' }
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Chip 
                        label={`Table ${order.tableNumber}`} 
                        color="primary" 
                        variant="filled"
                        sx={{ fontWeight: 'bold', fontSize: '1em' }}
                      />
                      <Typography variant="h6" color="success.main">
                        ₹{order.total?.toFixed(0)}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      {order.items.slice(0, 3).map((item, idx) => (
                        <Box key={idx} sx={{ mb: 1, fontSize: '0.95em' }}>
                          <strong>{item.name}</strong> ×{item.qty} 
                          <span style={{ color: '#666', ml: 1 }}>₹{(item.price * item.qty).toFixed(0)}</span>
                        </Box>
                      ))}
                      {order.items.length > 3 && (
                        <Chip label={`+${order.items.length - 3} more`} size="small" />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}>
                      <Chip 
                        label={order.status.toUpperCase()} 
                        color={
                          order.status === 'pending' ? 'warning' :
                          order.status === 'preparing' ? 'info' :
                          order.status === 'ready' ? 'success' : 'default'
                        }
                        variant="outlined"
                        size="small"
                      />
                      {order.specialNote && (
                        <Chip 
                          label={order.specialNote.length > 20 ? `${order.specialNote.substring(0, 20)}...` : order.specialNote}
                          color="orange" 
                          size="small" 
                          variant="filled"
                        />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <FormControl size="small" sx={{ minWidth: 100 }}>
                        <Select
                          value={order.status}
                          onChange={(e) => updateStatus(order._id, e.target.value)}
                        >
                          <MenuItem value="pending">⏳ Pending</MenuItem>
                          <MenuItem value="preparing">🔥 Cooking</MenuItem>
                          <MenuItem value="ready">✅ Ready</MenuItem>
                          <MenuItem value="served">✅ Delivered</MenuItem>
                        </Select>
                      </FormControl>
                      <IconButton 
                        onClick={() => deleteOrder(order._id)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Paper>
                ))
              )}
            </Box>
          ) : (
            /* DESKTOP TABLE VIEW */
            <TableContainer sx={{ maxHeight: '75vh' }}>
              <Table stickyHeader>
                <TableHead sx={{ backgroundColor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Table</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Items</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Total</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Notes</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '1.1em', bgcolor: '#10b981', color: 'white' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={50} />
                        <Typography sx={{ mt: 2, color: 'grey.600' }}>
                          Loading THE ROYAL KITCHEN orders...
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 12 }}>
                        <TableBarIcon sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
                        <Typography variant="h5" color="grey.600">
                          No orders {filter !== 'all' ? `in "${filter}" status` : 'yet'}
                        </Typography>
                        <Typography color="grey.500">
                          Waiting for table QR scans from customers
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow 
                        key={order._id} 
                        sx={{ '&:hover': { bgcolor: 'rgba(16,185,129,0.08)' } }}
                      >
                        <TableCell>
                          <Chip 
                            label={`Table ${order.tableNumber}`} 
                            color="primary" 
                            variant="filled"
                            sx={{ fontWeight: 'bold' }}
                          />
                        </TableCell>
                        <TableCell>
                          {order.items.slice(0, 4).map((item, idx) => (
                            <div key={idx} style={{ fontSize: '14px', mb: 1 }}>
                              {item.name} ×{item.qty}
                              <span style={{ color: '#666', fontSize: '12px', ml: 2 }}>
                                ₹{(item.price * item.qty).toFixed(0)}
                              </span>
                            </div>
                          ))}
                          {order.items.length > 4 && (
                            <Chip label={`+${order.items.length - 4} more`} size="small" />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="h6" color="success.main" fontWeight="bold">
                            ₹{order.total?.toFixed(0) || 0}
                          </Typography>
                          <Typography variant="caption" color="grey.600">
                            {order.subtotal?.toFixed(0)} + tax
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={order.status.toUpperCase()} 
                            color={
                              order.status === 'pending' ? 'warning' :
                              order.status === 'preparing' ? 'info' :
                              order.status === 'ready' ? 'success' : 'default'
                            }
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {order.specialNote ? (
                            <Chip 
                              label={order.specialNote.length > 25 ? `${order.specialNote.substring(0, 25)}...` : order.specialNote}
                              color="orange" 
                              size="small" 
                              variant="filled"
                            />
                          ) : (
                            <Chip label="No special instructions" color="default" size="small" />
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                            <FormControl size="small" sx={{ minWidth: 110 }}>
                              <Select
                                value={order.status}
                                onChange={(e) => updateStatus(order._id, e.target.value)}
                              >
                                <MenuItem value="pending">⏳ Pending</MenuItem>
                                <MenuItem value="preparing">🔥 Cooking</MenuItem>
                                <MenuItem value="ready">✅ Ready</MenuItem>
                                <MenuItem value="served">✅ Delivered</MenuItem>
                              </Select>
                            </FormControl>
                            <IconButton 
                              onClick={() => deleteOrder(order._id)}
                              color="error"
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        <Box sx={{ 
          mt: 3, 
          textAlign: 'center', 
          py: 2, 
          bgcolor: 'rgba(255,255,255,0.1)', 
          borderRadius: 2,
          px: { xs: 2, md: 4 }
        }}>
          <Typography 
            variant="body1" 
            sx={{ color: 'white', fontSize: { xs: '0.9rem', md: '1rem' } }}
          >
            THE ROYAL KITCHEN | Professional Kitchen Dashboard
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default App;