import api from "../apiClient";

/**
 * Fetches signed URLs for an array of items.
 * @param {Array} items - The list of objects containing file keys
 * @param {string} idKey - The unique identifier key in each object (e.g., 'post_id')
 * @param {string} fileKeyName - The property name where the file key is stored (default: 'fileKey')
 * @param {string} thumbnailKeyName - The property name for thumbnail file key (default: 'thumbnail_fileKey')
 * @returns {Promise<Object>} - A map of IDs to their signed URLs
 */
const fetchSignedUrls = async (
  items, 
  idKey, 
  fileKeyName = 'fileKey',
  thumbnailKeyName = 'thumbnail_fileKey'
) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {};
  }

  const urlsObject = {};

  try {
    await Promise.all(
      items.map(async (item) => {
        if (!item || !item[idKey]) return;

        // Try thumbnail first, fall back to regular fileKey
        const key = item[thumbnailKeyName] || item[fileKeyName];
        if (!key) return;

        try {
          const res = await api.post('/getObjectSignedUrl', {
            command: 'getObjectSignedUrl',
            key: key,
          });

          // Validate response
          if (res?.data && typeof res.data === 'string') {
            urlsObject[item[idKey]] = res.data;
          }
        } catch (err) {
          console.warn(`Failed to fetch URL for ${idKey}=${item[idKey]}:`, err);
          // Optionally store a null value to indicate failure
          urlsObject[item[idKey]] = null;
        }
      })
    );
  } catch (error) {
    console.error('Error in fetchSignedUrls batch:', error);
  }

  return urlsObject;
};

export default fetchSignedUrls;




