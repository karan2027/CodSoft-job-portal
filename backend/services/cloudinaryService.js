import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Ensure local uploads directory exists
const localUploadsDir = './uploads';
if (!fs.existsSync(localUploadsDir)) {
  fs.mkdirSync(localUploadsDir, { recursive: true });
}

/**
 * Uploads a file buffer either to Cloudinary or saves it locally.
 * @param {Buffer} fileBuffer File data buffer.
 * @param {string} originalName Original name of file.
 * @param {string} folder Cloudinary folder name.
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadFile = async (fileBuffer, originalName, folder = 'jobboard') => {
  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        }
      );
      uploadStream.end(fileBuffer);
    });
  } else {
    // Local fallback storage
    const ext = path.extname(originalName);
    const uniqueName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    const filePath = path.join(localUploadsDir, uniqueName);

    await fs.promises.writeFile(filePath, fileBuffer);
    
    // Express serves this directory as static resource
    const relativeUrl = `/uploads/${uniqueName}`;

    return {
      url: relativeUrl,
      publicId: uniqueName,
    };
  }
};

/**
 * Deletes a file from either Cloudinary or local storage.
 * @param {string} publicId Cloudinary public_id or local filename.
 */
export const deleteFile = async (publicId) => {
  if (!publicId) return;

  if (isCloudinaryConfigured && !publicId.includes('.')) {
    try {
      await cloudinary.uploader.destroy(publicId);
      console.log(`Deleted Cloudinary asset: ${publicId}`);
    } catch (error) {
      console.error(`Failed to delete Cloudinary file: ${error.message}`);
    }
  } else {
    // Delete local fallback file
    const filePath = path.join(localUploadsDir, publicId);
    if (fs.existsSync(filePath)) {
      try {
        await fs.promises.unlink(filePath);
        console.log(`Deleted local file asset: ${publicId}`);
      } catch (error) {
        console.error(`Failed to delete local file: ${error.message}`);
      }
    }
  }
};
