import { Router } from 'express';
import {
  getMyOrders,
  getOrder,
  getSellerOrders,
  placeOrder,
  patchOrderStatus,
} from '../controllers/orderController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', placeOrder);
router.get('/my', getMyOrders);
router.get('/sales', getSellerOrders);
router.get('/:orderId', getOrder);
router.patch('/:orderId/status', patchOrderStatus);

export default router;
