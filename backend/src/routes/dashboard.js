const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  const gid = req.gallery.id;
  const gallery = db.get('galleries').find({ id: gid }).value();
  const vehicles = db.get('vehicles').filter({ gallery_id: gid }).value();
  const customers = db.get('customers').filter({ gallery_id: gid }).value();
  const sales = db.get('sales').filter({ gallery_id: gid }).value();
  const appointments = db.get('appointments').filter({ gallery_id: gid, done: false }).value();
  const notifications = db.get('notifications').filter({ gallery_id: gid, sent: false }).value();
  const rentals = db.get('rentals').filter({ gallery_id: gid }).value();

  const sold = vehicles.filter(v => v.status === 'sold');
  const totalSalesRevenue = sales.reduce((s, sale) => s + sale.sale_price, 0);

  const totalProfit = sales.reduce((sum, sale) => {
    const vehicle = vehicles.find(v => v.id === sale.vehicle_id);
    const expenses = db.get('expenses').filter({ vehicle_id: sale.vehicle_id }).value();
    const totalCost = (vehicle?.purchase_price || 0) + expenses.reduce((s, e) => s + e.amount, 0);
    return sum + (sale.sale_price - totalCost);
  }, 0);

  const today = new Date().toISOString().split('T')[0];
  const upcoming = appointments.filter(a => a.date >= today).slice(0, 5);

  const activeRentals = rentals.filter(r => r.status === 'active');
  const rentalRevenue = rentals.filter(r => r.status === 'returned').reduce((s, r) => s + r.total_price, 0);
  const isRentaCar = (gallery?.business_type || 'gallery') === 'rentacar';

  // Son 6 ay verisi
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('tr-TR', { month: 'short' });
    const monthlySales = sales.filter(s => s.sold_at?.startsWith(key));
    const monthlyRentals = rentals.filter(r => r.created_at?.startsWith(key) && r.status !== 'cancelled');
    months.push({
      month: label,
      revenue: isRentaCar
        ? monthlyRentals.reduce((s, r) => s + r.total_price, 0)
        : monthlySales.reduce((s, sale) => s + sale.sale_price, 0),
      count: isRentaCar ? monthlyRentals.length : monthlySales.length
    });
  }

  res.json({
    business_type: gallery?.business_type || 'gallery',
    available_vehicles: vehicles.filter(v => v.status === 'available').length,
    rented_vehicles: vehicles.filter(v => v.status === 'rented').length,
    total_customers: customers.length,
    sold_vehicles: sold.length,
    total_sales: totalSalesRevenue,
    total_profit: totalProfit,
    pending_notifications: notifications.length,
    upcoming_appointments: upcoming,
    active_rentals: activeRentals.length,
    rental_revenue: rentalRevenue,
    monthly_data: months
  });
});

module.exports = router;
