const express = require('express');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');
const paginateResults = require('../utils/pagination');

const router = express.Router();

// @route   GET /api/products
router.get('/', optionalAuth, paginateResults(Product, 'createdBy'), async (req, res, next) => {
  try {
    // Build filter
    const reqQuery = { ...req.query };
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    req.filter = { ...JSON.parse(queryStr), isActive: true };

    res.status(200).json(res.paginatedResults);
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/products/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews')
      .populate('createdBy', 'name');

    if (!product) {
      return next(new ErrorResponse('Product not found', 404));
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/products
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/products/:id
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    req.body.updatedBy = req.user.id;
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return next(new ErrorResponse('Product not found', 404));
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/products/:id
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return next(new ErrorResponse('Product not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
