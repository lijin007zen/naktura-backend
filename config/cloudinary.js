const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'ddgxem1w9',
    api_key: process.env.CLOUDINARY_API_KEY || '454836182147214',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'qmdfW_d3sku5Tmlku1rIZ5cGBeo'
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'naktura-products',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
        transformation: [{ width: 1000, crop: "limit" }]
    },
});

const upload = multer({ storage: storage });

module.exports = { upload, cloudinary };
