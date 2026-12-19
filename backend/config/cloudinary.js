const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    const isVideo = file.mimetype.startsWith('video/');
    const isPDF = file.mimetype === 'application/pdf';

    if (!isVideo && !isPDF) {
      throw new Error('Only video and PDF files are allowed.');
    }

    const safeName = file.originalname
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 80);

    return {
      folder: isVideo ? 'learnhub/videos' : 'learnhub/documents',
      resource_type: isVideo ? 'video' : 'raw',
      public_id: `${Date.now()}-${safeName}`
    };
  }
});

module.exports = {
  cloudinary,
  storage
};