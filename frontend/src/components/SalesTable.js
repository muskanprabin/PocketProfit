import React from 'react';

function SalesTable({ sales, isLoading }) {
  if (isLoading) {
    return (
      <div className="sales-table-container">
        <p>Loading sales history...</p>
      </div>
    );
  }

  if (!sales || sales.length === 0) {
    return (
      <div className="sales-table-container">
        <p className="no-data">No sales recorded yet. Start recording your sales above!</p>
      </div>
    );
  }

  // Calculate totals
  const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
  const totalItems = sales.reduce((sum, sale) => sum + parseFloat(sale.quantity), 0);

  return (
    <div className="sales-table-container">
      <div className="sales-summary">
        <div className="summary-item">
          <span className="summary-label">Total Sales:</span>
          <span className="summary-value">${totalSales.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Total Items:</span>
          <span className="summary-value">{totalItems.toFixed(0)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Transactions:</span>
          <span className="summary-value">{sales.length}</span>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="sales-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{new Date(sale.sale_date).toLocaleDateString()}</td>
                <td>{sale.item_name}</td>
                <td>{parseFloat(sale.quantity).toFixed(1)}</td>
                <td>${parseFloat(sale.unit_price).toFixed(2)}</td>
                <td className="total-cell">${parseFloat(sale.total).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SalesTable;
