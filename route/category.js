import { Router } from 'express';

import { AddCategory, getCategory, updateCategory, deleteCategory } from '../controllers/category.js';
import auth from '../middleware/auth.js';

const categoryRouter = Router();

categoryRouter.post('/add-category', auth, AddCategory)

categoryRouter.get('/get-category', getCategory)

categoryRouter.put('/update-category', auth, updateCategory)

categoryRouter.delete('/delete-category', auth, deleteCategory)

export default categoryRouter;