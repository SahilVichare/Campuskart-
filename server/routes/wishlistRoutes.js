import { Router } from 'express';
import {
  deleteWishlistItem,
  getWishlist,
  toggleWishlist,
} from '../controllers/wishlistController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlist);
router.delete('/:productId', deleteWishlistItem);

export default router;
