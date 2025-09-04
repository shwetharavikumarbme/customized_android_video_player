


import apiClient from '../apiClient';

const withTimeout = (promise, timeout = 5000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), timeout)
    ),
  ]);
};

export const fetchCommentCount = async (forum_id) => {
  if (!forum_id) return 0;

  try {
    const res = await withTimeout(
      apiClient.post('/getForumCommentsCount', {
        command: 'getForumCommentsCount',
        forum_id, // ✅ singular, not plural
      }),
      10000
    );

    return res?.data?.count ?? 0;
  } catch (error) {
   
    return 0;
  }
};








