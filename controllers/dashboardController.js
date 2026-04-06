import Transaction from '../models/transactionModel.js';
import { asyncHandler  } from '../middleware/errorMiddleware.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const data = await Transaction.find({
    userId,
    isDeleted: false
  });

  // TOTALS
  let income = 0;
  let expense = 0;

  data.forEach((t) => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  const balance = income - expense;

  // CATEGORY-WISE TOTAL
  const categoryTotals = {};

  data.forEach((t) => {
    if (!categoryTotals[t.category]) {
      categoryTotals[t.category] = 0;
    }
    categoryTotals[t.category] += t.amount;
  });

  // RECENT ACTIVITY (last 5)
  const recent = data
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  // MONTHLY TREND
  const monthly = {};

  data.forEach((t) => {
    const month = new Date(t.date).toLocaleString("default", {
      month: "short",
      year: "numeric"
    });

    if (!monthly[month]) {
      monthly[month] = { income: 0, expense: 0 };
    }

    if (t.type === "income") {
      monthly[month].income += t.amount;
    } else {
      monthly[month].expense += t.amount;
    }
  });

  res.json({
    totalIncome: income,
    totalExpense: expense,
    netBalance: balance,
    categoryTotals,
    recentTransactions: recent,
    monthlyTrends: monthly
  });
});

export default {
  getDashboard
};
