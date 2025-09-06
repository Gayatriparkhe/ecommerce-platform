const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload image to cloudinary
const uploadImage = async (file, folder = 'ecommerce') => {
  try {
    const result = await cloudinary.uploader.upload(file.path || file.tempFilePath, {
      folder: folder,
      width: 800,
      height: 600,
      crop: 'limit',
      quality: 'auto:good',
      fetch_format: 'auto'
    });

    return {
      public_id: result.public_id,
      url: result.secure_url
    };
  } catch (error) {
    throw new Error('Image upload failed');
  }
};

// Upload multiple images
const uploadMultipleImages = async (files, folder = 'ecommerce') => {
  try {
    const uploads = files.map(file => uploadImage(file, folder));
    const results = await Promise.all(uploads);
    return results;
  } catch (error) {
    throw new Error('Multiple image upload failed');
  }
};

// Delete image from cloudinary
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    throw new Error('Image deletion failed');
  }
};

// Delete multiple images
const deleteMultipleImages = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    return result;
  } catch (error) {
    throw new Error('Multiple image deletion failed');
  }
};

module.exports = {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
  cloudinary
};
