const { Matrix } = require('ml-matrix');
const _ = require('lodash');
const Order = require('../models/Order');
const Product = require('../models/Product');

class RecommendationEngine {
  constructor() {
    this.userItemMatrix = null;
    this.itemSimilarity = null;
    this.userSimilarity = null;
  }

  // Build user-item interaction matrix from orders
  async buildUserItemMatrix() {
    try {
      const orders = await Order.find({ orderStatus: { $in: ['delivered', 'completed'] } })
        .populate('user')
        .populate('items.product');

      const userItemInteractions = {};
      const users = new Set();
      const items = new Set();

      // Extract interactions
      orders.forEach(order => {
        const userId = order.user._id.toString();
        users.add(userId);

        order.items.forEach(item => {
          const productId = item.product._id.toString();
          items.add(productId);

          if (!userItemInteractions[userId]) {
            userItemInteractions[userId] = {};
          }

          // Rating based on quantity and whether they bought it (implicit feedback)
          const rating = Math.min(item.quantity * 2, 5);
          userItemInteractions[userId][productId] = 
            (userItemInteractions[userId][productId] || 0) + rating;
        });
      });

      this.users = Array.from(users);
      this.items = Array.from(items);

      // Create matrix
      const matrixData = this.users.map(userId => 
        this.items.map(itemId => userItemInteractions[userId]?.[itemId] || 0)
      );

      this.userItemMatrix = new Matrix(matrixData);
      return this.userItemMatrix;
    } catch (error) {
      console.error('Error building user-item matrix:', error);
      throw error;
    }
  }

  // Calculate item-based collaborative filtering
  calculateItemSimilarity() {
    if (!this.userItemMatrix) {
      throw new Error('User-item matrix not built');
    }

    const itemMatrix = this.userItemMatrix.transpose();
    const similarities = [];

    for (let i = 0; i < itemMatrix.rows; i++) {
      const row = [];
      const itemI = itemMatrix.getRow(i);

      for (let j = 0; j < itemMatrix.rows; j++) {
        const itemJ = itemMatrix.getRow(j);
        const similarity = this.cosineSimilarity(itemI, itemJ);
        row.push(isNaN(similarity) ? 0 : similarity);
      }
      similarities.push(row);
    }

    this.itemSimilarity = new Matrix(similarities);
    return this.itemSimilarity;
  }

  // Calculate cosine similarity between two vectors
  cosineSimilarity(vecA, vecB) {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  }

  // Get product recommendations for a user
  async getRecommendationsForUser(userId, numRecommendations = 10) {
    try {
      if (!this.userItemMatrix || !this.itemSimilarity) {
        await this.buildUserItemMatrix();
        this.calculateItemSimilarity();
      }

      const userIndex = this.users.indexOf(userId);
      if (userIndex === -1) {
        // New user - return popular products
        return this.getPopularProducts(numRecommendations);
      }

      const userRatings = this.userItemMatrix.getRow(userIndex);
      const predictions = [];

      for (let itemIndex = 0; itemIndex < this.items.length; itemIndex++) {
        if (userRatings[itemIndex] === 0) { // User hasn't interacted with this item
          const prediction = this.predictRating(userIndex, itemIndex);
          predictions.push({
            itemId: this.items[itemIndex],
            prediction
          });
        }
      }

      // Sort by prediction score and get top N
      predictions.sort((a, b) => b.prediction - a.prediction);
      const topRecommendations = predictions.slice(0, numRecommendations);

      // Get product details
      const productIds = topRecommendations.map(rec => rec.itemId);
      const products = await Product.find({ _id: { $in: productIds } });

      return products.map(product => ({
        ...product.toObject(),
        recommendationScore: topRecommendations.find(rec => 
          rec.itemId === product._id.toString()
        )?.prediction || 0
      }));
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return this.getPopularProducts(numRecommendations);
    }
  }

  // Predict rating for user-item pair
  predictRating(userIndex, itemIndex) {
    const userRatings = this.userItemMatrix.getRow(userIndex);
    const itemSimilarities = this.itemSimilarity.getRow(itemIndex);

    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < userRatings.length; i++) {
      if (userRatings[i] > 0) { // User has rated this item
        numerator += itemSimilarities[i] * userRatings[i];
        denominator += Math.abs(itemSimilarities[i]);
      }
    }

    return denominator > 0 ? numerator / denominator : 0;
  }

  // Get popular products as fallback
  async getPopularProducts(limit = 10) {
    try {
      return await Product.find({ isActive: true })
        .sort({ sold: -1, averageRating: -1 })
        .limit(limit);
    } catch (error) {
      console.error('Error getting popular products:', error);
      return [];
    }
  }

  // Get similar products based on categories and tags
  async getSimilarProducts(productId, limit = 10) {
    try {
      const product = await Product.findById(productId);
      if (!product) return [];

      const similarProducts = await Product.find({
        _id: { $ne: productId },
        isActive: true,
        $or: [
          { category: product.category },
          { brand: product.brand },
          { tags: { $in: product.tags } }
        ]
      })
      .sort({ averageRating: -1, sold: -1 })
      .limit(limit);

      return similarProducts;
    } catch (error) {
      console.error('Error getting similar products:', error);
      return [];
    }
  }

  // Get trending products
  async getTrendingProducts(limit = 10) {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const trendingProducts = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: thirtyDaysAgo },
            orderStatus: { $in: ['delivered', 'completed'] }
          }
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            totalSold: { $sum: '$items.quantity' },
            totalOrders: { $sum: 1 }
          }
        },
        { $sort: { totalSold: -1 } },
        { $limit: limit }
      ]);

      const productIds = trendingProducts.map(item => item._id);
      const products = await Product.find({ _id: { $in: productIds } });

      return products.map(product => {
        const trendData = trendingProducts.find(item => 
          item._id.toString() === product._id.toString()
        );
        return {
          ...product.toObject(),
          trendScore: trendData?.totalSold || 0
        };
      });
    } catch (error) {
      console.error('Error getting trending products:', error);
      return this.getPopularProducts(limit);
    }
  }
}

module.exports = new RecommendationEngine();
