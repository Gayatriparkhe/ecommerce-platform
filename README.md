# E-Commerce Platform - Full Stack MERN Application

A modern, full-featured e-commerce platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring user authentication, product management, shopping cart, Stripe payment integration, admin dashboard, and AI-powered product recommendations.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based authentication with registration, login, password reset
- **Product Management**: Full CRUD operations for products with categories, images, and variants
- **Shopping Cart**: Persistent cart with real-time updates and quantity management
- **Checkout Process**: Secure checkout with Stripe payment integration
- **Order Management**: Complete order tracking and status updates
- **Product Reviews**: User reviews and ratings system
- **Search & Filters**: Advanced product search with filtering and sorting

### Advanced Features
- **AI-Powered Recommendations**: Collaborative filtering recommendation engine
- **Admin Dashboard**: Complete admin interface for inventory and order management
- **Responsive Design**: Mobile-first responsive UI with Tailwind CSS
- **Email Notifications**: Automated emails for orders, registration, password reset
- **Image Upload**: Cloudinary integration for product images
- **Rate Limiting**: API security with rate limiting and validation
- **Real-time Updates**: Live cart and order updates

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Stripe** - Payment processing
- **Cloudinary** - Image storage
- **Nodemailer** - Email service
- **ML-Matrix** - Machine learning for recommendations

### Frontend
- **React.js** - Frontend framework
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **Tailwind CSS** - Styling framework
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ecommerce-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in the backend directory:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secure_jwt_secret
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Stripe (Get from Stripe Dashboard)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Cloudinary (Optional - for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Optional - for notifications)
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@yourstore.com

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Start the Application

#### Start Backend Server
```bash
cd backend
npm run dev
```

#### Start Frontend (in a new terminal)
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Configuration

### Environment Variables

#### Required Variables
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `STRIPE_SECRET_KEY` - Stripe secret key for payments

#### Optional Variables
- `CLOUDINARY_*` - For image uploads (otherwise uses local storage)
- `EMAIL_*` - For email notifications
- `GOOGLE_ANALYTICS_ID` - For analytics tracking

### Database Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Create a new database named 'ecommerce'
3. Update MONGODB_URI in your .env file

### Stripe Setup
1. Create a Stripe account at https://stripe.com
2. Get your test API keys from the Stripe Dashboard
3. Add them to your .env file

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/register     - Register new user
POST /api/auth/login        - User login
GET  /api/auth/me           - Get current user
PUT  /api/auth/updatedetails - Update user details
POST /api/auth/forgotpassword - Password reset request
PUT  /api/auth/resetpassword/:token - Reset password
GET  /api/auth/logout       - Logout user
```

### Product Endpoints
```
GET    /api/products        - Get all products (with filters)
GET    /api/products/:id    - Get single product
POST   /api/products        - Create product (Admin only)
PUT    /api/products/:id    - Update product (Admin only)
DELETE /api/products/:id    - Delete product (Admin only)
```

### Cart Endpoints
```
GET    /api/cart           - Get user cart
POST   /api/cart/add       - Add item to cart
PUT    /api/cart/update    - Update cart item
DELETE /api/cart/remove/:id - Remove item from cart
```

### Payment Endpoints
```
POST /api/payments/create-payment-intent - Create Stripe payment intent
POST /api/payments/confirm-payment      - Confirm payment and create order
```

### Recommendation Endpoints
```
GET /api/recommendations/user           - Get personalized recommendations
GET /api/recommendations/similar/:id    - Get similar products
GET /api/recommendations/trending       - Get trending products
GET /api/recommendations/popular        - Get popular products
```

## 🧠 AI Recommendation System

The platform includes an advanced AI-powered recommendation engine that uses:

### Collaborative Filtering
- Analyzes user purchase history and behavior
- Builds user-item interaction matrices
- Calculates product similarities using cosine similarity
- Generates personalized recommendations

### Recommendation Types
1. **Personalized**: Based on user's purchase history
2. **Similar Products**: Content-based recommendations
3. **Trending**: Popular products in the last 30 days
4. **Popular**: Best-selling products overall

### Implementation
```javascript
// Get personalized recommendations
const recommendations = await RecommendationEngine.getRecommendationsForUser(userId, 10);

// Get similar products
const similarProducts = await RecommendationEngine.getSimilarProducts(productId, 5);
```

## 🛡 Security Features

- **JWT Authentication** - Secure token-based auth
- **Rate Limiting** - API endpoint protection
- **Input Validation** - Server-side data validation
- **CORS Protection** - Cross-origin request security
- **Helmet.js** - Security headers
- **Password Hashing** - Bcrypt encryption
- **Account Lockout** - Brute force protection

## 📱 Frontend Features

### Pages
- **Home** - Hero section, featured products, recommendations
- **Products** - Product listing with search and filters
- **Product Detail** - Individual product page with reviews
- **Cart** - Shopping cart management
- **Checkout** - Secure checkout with Stripe
- **Profile** - User account management
- **Orders** - Order history and tracking
- **Admin Dashboard** - Admin interface (admin users only)

### Components
- **Navbar** - Navigation with cart counter
- **ProductCard** - Reusable product display component
- **Recommendations** - AI-powered product suggestions
- **Reviews** - Product review system
- **Footer** - Site footer with links

## 🚀 Deployment

### Backend Deployment (Heroku/Railway)
1. Create a production database (MongoDB Atlas)
2. Set environment variables on your hosting platform
3. Deploy backend code
4. Update CLIENT_URL to your frontend domain

### Frontend Deployment (Vercel/Netlify)
1. Update API endpoints to your backend URL
2. Deploy frontend code
3. Set environment variables if needed

### Environment-Specific Configurations
```javascript
// Frontend API base URL
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-api-domain.com' 
  : 'http://localhost:5000';
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📊 Performance Optimizations

- **Database Indexing** - Optimized MongoDB queries
- **Image Optimization** - Cloudinary automatic optimization
- **Caching** - React Query for frontend caching
- **Code Splitting** - Lazy loading for React components
- **Compression** - Gzip compression for API responses

## 🔄 Development Workflow

1. **Backend Development**
   - Start with `npm run dev` for hot reloading
   - Use MongoDB Compass for database inspection
   - Test APIs with Postman

2. **Frontend Development**
   - Use React Developer Tools
   - Hot reloading with React Scripts
   - Component-driven development

## 🛠 Customization

### Adding New Features
1. **New API Endpoint**: Add route in `/backend/routes/`
2. **New Frontend Page**: Add component in `/frontend/src/pages/`
3. **Database Model**: Add schema in `/backend/models/`

### Styling Customization
- Modify Tailwind config in `tailwind.config.js`
- Add custom CSS in `global.css`
- Use Tailwind utility classes for components

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please create an issue on GitHub or contact the development team.

## 🙏 Acknowledgments

- MongoDB for the excellent database
- Stripe for secure payment processing
- Tailwind CSS for the styling framework
- React community for the amazing ecosystem
