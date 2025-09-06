const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth');
const RecommendationEngine = require('../utils/recommendationEngine');
const Product = require('../models/Product');

const router = express.Router();

// @route   GET /api/recommendations/user
router.get('/user', protect, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const recommendations = await RecommendationEngine.getRecommendationsForUser(
      req.user.id.toString(),
      limit
    );

    res.status(200).json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/recommendations/similar/:productId
router.get('/similar/:productId', optionalAuth, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const similarProducts = await RecommendationEngine.getSimilarProducts(
      req.params.productId,
      limit
    );

    res.status(200).json({
      success: true,
      count: similarProducts.length,
      data: similarProducts
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/recommendations/trending
router.get('/trending', optionalAuth, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const trendingProducts = await RecommendationEngine.getTrendingProducts(limit);

    res.status(200).json({
      success: true,
      count: trendingProducts.length,
      data: trendingProducts
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/recommendations/popular
router.get('/popular', optionalAuth, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const popularProducts = await RecommendationEngine.getPopularProducts(limit);

    res.status(200).json({
      success: true,
      count: popularProducts.length,
      data: popularProducts
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
