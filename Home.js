import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import ProductCard from '../components/Products/ProductCard';
import Recommendations from '../components/Products/Recommendations';

const Home = () => {
  const { data: featuredProducts } = useQuery('featured-products', 
    () => axios.get('/api/products?isFeatured=true&limit=8').then(res => res.data.data)
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Welcome to Our Store</h1>
          <p className="text-xl mb-8">Discover amazing products with AI-powered recommendations</p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Shop Now
          </button>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Featured Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts?.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <Recommendations />
    </div>
  );
};

export default Home;
