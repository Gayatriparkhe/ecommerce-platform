const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  image: String,
  selectedVariants: [{
    name: String,
    option: String
  }]
}, {
  _id: false
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  shippingAddress: {
    name: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    phoneNumber: String
  },
  billingAddress: {
    name: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    phoneNumber: String
  },
  paymentInfo: {
    paymentMethod: {
      type: String,
      required: true,
      enum: ['card', 'paypal', 'bank_transfer', 'cash_on_delivery']
    },
    paymentId: String,
    transactionId: String,
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending'
    },
    paidAt: Date
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  taxPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  discountAmount: {
    type: Number,
    default: 0.0
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  orderStatus: {
    type: String,
    required: true,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    updatedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    }
  }],
  shippingInfo: {
    carrier: String,
    trackingNumber: String,
    shippedAt: Date,
    estimatedDelivery: Date,
    deliveredAt: Date
  },
  notes: String,
  customerNotes: String,
  appliedCoupons: [{
    code: String,
    discount: Number,
    type: String
  }],
  refundInfo: {
    amount: Number,
    reason: String,
    refundedAt: Date,
    refundId: String
  },
  isGift: {
    type: Boolean,
    default: false
  },
  giftMessage: String,
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for order summary
orderSchema.virtual('summary').get(function() {
  return {
    orderNumber: this.orderNumber,
    totalItems: this.items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: this.totalPrice,
    orderStatus: this.orderStatus,
    createdAt: this.createdAt
  };
});

// Virtual for current status info
orderSchema.virtual('currentStatus').get(function() {
  if (this.statusHistory && this.statusHistory.length > 0) {
    return this.statusHistory[this.statusHistory.length - 1];
  }
  return {
    status: this.orderStatus,
    timestamp: this.createdAt
  };
});

// Virtual for delivery status
orderSchema.virtual('deliveryStatus').get(function() {
  const status = this.orderStatus;
  const shippingInfo = this.shippingInfo;

  if (status === 'delivered') {
    return 'delivered';
  } else if (status === 'shipped') {
    return 'in_transit';
  } else if (status === 'processing') {
    return 'preparing';
  } else if (status === 'confirmed') {
    return 'confirmed';
  } else if (status === 'cancelled') {
    return 'cancelled';
  }
  return 'pending';
});

// Indexes
orderSchema.index({ user: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'paymentInfo.paymentStatus': 1 });

// Generate order number before saving
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  next();
});

// Add status to history when order status changes
orderSchema.pre('save', function(next) {
  if (this.isModified('orderStatus')) {
    this.statusHistory.push({
      status: this.orderStatus,
      timestamp: new Date(),
      note: `Order status changed to ${this.orderStatus}`
    });
  }
  next();
});

// Method to update order status
orderSchema.methods.updateStatus = async function(newStatus, note, updatedBy) {
  this.orderStatus = newStatus;
  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    note: note || `Order status updated to ${newStatus}`,
    updatedBy: updatedBy
  });

  // Update specific timestamps
  if (newStatus === 'shipped' && !this.shippingInfo.shippedAt) {
    this.shippingInfo.shippedAt = new Date();
  } else if (newStatus === 'delivered' && !this.shippingInfo.deliveredAt) {
    this.shippingInfo.deliveredAt = new Date();
  } else if (newStatus === 'completed' && this.paymentInfo.paymentStatus === 'pending') {
    this.paymentInfo.paymentStatus = 'completed';
    this.paymentInfo.paidAt = new Date();
  }

  return await this.save();
};

// Method to update shipping info
orderSchema.methods.updateShipping = async function(shippingData) {
  Object.assign(this.shippingInfo, shippingData);
  return await this.save();
};

// Method to process payment
orderSchema.methods.processPayment = async function(paymentData) {
  Object.assign(this.paymentInfo, paymentData);
  if (paymentData.paymentStatus === 'completed') {
    this.paymentInfo.paidAt = new Date();
    await this.updateStatus('confirmed', 'Payment completed successfully');
  }
  return await this.save();
};

// Method to calculate totals
orderSchema.methods.calculateTotals = function() {
  this.itemsPrice = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  this.taxPrice = Math.round(this.itemsPrice * 0.1 * 100) / 100; // 10% tax
  this.shippingPrice = this.itemsPrice > 50 ? 0 : 5; // Free shipping over $50
  this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice - this.discountAmount;
  return this;
};

// Static method to get sales analytics
orderSchema.statics.getSalesAnalytics = async function(dateRange) {
  const matchStage = {
    orderStatus: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] },
    createdAt: {
      $gte: dateRange.startDate,
      $lte: dateRange.endDate
    }
  };

  return await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totalPrice' },
        averageOrderValue: { $avg: '$totalPrice' },
        totalItems: { 
          $sum: { 
            $sum: '$items.quantity' 
          } 
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Order', orderSchema);
