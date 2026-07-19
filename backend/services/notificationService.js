import Notification from '../models/Notification.js';
import { sendRealtimeNotification } from '../config/socket.js';

/**
 * Creates a notification in the database and triggers a real-time socket push.
 * @param {Object} params Notification parameters.
 * @param {string} params.recipient ObjectId of the recipient.
 * @param {string} [params.sender] ObjectId of the sender user.
 * @param {string} params.title Notification title.
 * @param {string} params.message Notification body content.
 * @param {string} params.type Notification type enum.
 * @param {string} [params.relativeUrl] Frontend relative navigation link.
 * @returns {Promise<Object>}
 */
export const createNotification = async ({ recipient, sender, title, message, type, relativeUrl }) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      title,
      message,
      type,
      relativeUrl,
    });

    const populated = await Notification.findById(notification._id)
      .populate('sender', 'firstName lastName avatarUrl')
      .lean();

    // Socket dispatch
    sendRealtimeNotification(recipient, populated);

    return populated;
  } catch (error) {
    console.error(`Failed to dispatch notification: ${error.message}`);
  }
};
