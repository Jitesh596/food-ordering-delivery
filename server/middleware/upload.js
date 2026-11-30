import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';

// Ensure upload directories exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Storage for restaurant images
const restaurantStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.resolve(process.cwd(), 'public', 'images', 'restaurants');
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

// Storage for menu item images
const menuItemStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.resolve(process.cwd(), 'public', 'images', 'dishes');
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

export const uploadRestaurantImage = multer({ storage: restaurantStorage, limits: { fileSize: 5 * 1024 * 1024 } }).single('image');
export const uploadMenuItemImage = multer({ storage: menuItemStorage, limits: { fileSize: 5 * 1024 * 1024 } }).single('image');
