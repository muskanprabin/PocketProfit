import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaMoneyBill, FaReceipt, FaBox, FaChartBar } from 'react-icons/fa';

function Navigation() {
  const navItems = [
    { to: '/', icon: <FaHome />, label: 'Dashboard' },
    { to: '/sales', icon: <FaMoneyBill />, label: 'Sales' },
    { to: '/expenses', icon: <FaReceipt />, label: 'Expenses' },
    { to: '/inventory', icon: <FaBox />, label: 'Inventory' },
    { to: '/reports', icon: <FaChartBar />, label: 'Reports' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
        >
          <div className="nav-icon">{item.icon}</div>
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default Navigation;