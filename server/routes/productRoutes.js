import { Router } from 'express';
import {
  createProductListing,
  deleteProductListing,
  getProduct,
  getProducts,
  updateProductListing,
} from '../controllers/productController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadProductImages } from '../middleware/upload.js';

const router = Router();

router.post(
  '/upload-images',
  authenticate,
  uploadProductImages.array('images', 4),
  (req, res) => {
    const files = Array.isArray(req.files) ? req.files : [];
    const urls = files.map((file) => `/uploads/products/${file.filename}`);
    res.status(201).json({ success: true, urls });
  }
);

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', authenticate, createProductListing);
router.put('/:id', authenticate, updateProductListing);
router.delete('/:id', authenticate, deleteProductListing);

export default router;
