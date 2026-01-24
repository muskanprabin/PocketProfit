import React, { useState, useEffect } from 'react';
import SalesTable from '../components/SalesTable';

const API_URL = 'http://127.0.0.1:5000/api';

function Sales({ user }) {
  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    unit_price: '',
    sale_date: new Date().toISOString().split('T')[0] // Today's date
  });
  
  const [sales, setSales] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Calculate total in real-time
  const calculateTotal = () => {
    const qty = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.unit_price) || 0;
    return (qty * price).toFixed(2);
  };

  // Fetch sales history
  const fetchSales = async () => {
    if (!user || !user.id) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/sales?user_id=${user.id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch sales');
      }
      
      const data = await response.json();
      setSales(data.sales || []);
    } catch (err) {
      console.error('Error fetching sales:', err);
      setError('Failed to load sales history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Load sales on component mount and when user changes
  useEffect(() => {
    fetchSales();
  }, [user]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.item_name.trim()) {
      setError('Item name is required');
      return;
    }
    
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    
    if (!formData.unit_price || parseFloat(formData.unit_price) <= 0) {
      setError('Unit price must be greater than 0');
      return;
    }

    if (!user || !user.id) {
      setError('User not logged in');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/sales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          item_name: formData.item_name.trim(),
          quantity: parseFloat(formData.quantity),
          unit_price: parseFloat(formData.unit_price),
          sale_date: formData.sale_date
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save sale');
      }

      const data = await response.json();
      setSuccess('Sale recorded successfully!');
      
      // Reset form
      setFormData({
        item_name: '',
        quantity: '',
        unit_price: '',
        sale_date: new Date().toISOString().split('T')[0]
      });

      // Refresh sales list
      fetchSales();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (err) {
      console.error('Error saving sale:', err);
      setError(err.message || 'Failed to save sale. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="sales-page">
      <h2>Record Sales</h2>
      <p>Enter your daily sales transactions below.</p>

      {/* Sales Entry Form */}
      <div className="sales-form-container">
        <form onSubmit={handleSubmit} className="sales-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="item_name">Item Name *</label>
            <input
              type="text"
              id="item_name"
              name="item_name"
              value={formData.item_name}
              onChange={handleChange}
              placeholder="e.g., Fresh Apples, Street Food, etc."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="quantity">Quantity *</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="1"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="unit_price">Unit Price ($) *</label>
              <input
                type="number"
                id="unit_price"
                name="unit_price"
                value={formData.unit_price}
                onChange={handleChange}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="sale_date">Sale Date</label>
            <input
              type="date"
              id="sale_date"
              name="sale_date"
              value={formData.sale_date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Auto-calculated total */}
          <div className="total-display">
            <span className="total-label">Total:</span>
            <span className="total-value">${calculateTotal()}</span>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Record Sale'}
          </button>
        </form>
      </div>

      {/* Sales History */}
      <div className="sales-history-section">
        <h3>Sales History</h3>
        <SalesTable sales={sales} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default Sales;
