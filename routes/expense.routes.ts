import { Router } from 'express';
import {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpenseById,
  deleteExpenseById,
} from '../controllers/expense.controllers.js';

const router: Router = Router();

router.post('/', createExpense);
router.get('/', getAllExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpenseById);
router.delete('/:id', deleteExpenseById);

export default router;