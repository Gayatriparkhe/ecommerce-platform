const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { protect } = require('../middleware/auth');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const ErrorResponse = require('../utils/errorResponse');

const router = express.Router();

// @route   POST /api/payments/create-payment-intent
router.post('/create-payment-intent', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return next(new ErrorResponse('Cart is empty', 400));
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(cart.finalAmount * 100), // Stripe expects cents
      currency: 'usd',
      metadata: {
        userId: req.user.id.toString(),
        cartId: cart._id.toString()
      }
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      amount: cart.finalAmount
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/payments/confirm-payment
router.post('/confirm-payment', protect, async (req, res, next) => {
  try {
    const { paymentIntentId, shippingAddress } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return next(new ErrorResponse('Payment not completed', 400));
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    // Create order
    const orderData = {
      user: req.user.id,
      items: cart.items.map(item => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.price,
        image: item.product.images[0]?.url,
        selectedVariants: item.selectedVariants
      })),
      shippingAddress,
      paymentInfo: {
        paymentMethod: 'card',
        paymentId: paymentIntentId,
        paymentStatus: 'completed',
        paidAt: new Date()
      }
    };

    const order = new Order(orderData);
    order.calculateTotals();
    await order.save();

    // Clear cart
    await cart.clearCart();

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
