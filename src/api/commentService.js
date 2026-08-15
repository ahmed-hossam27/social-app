import axiosClient from "./axiosClient";

// GET /posts/:postId/comments?page=&limit=
export const getComments = (postId, { page = 1, limit = 20 } = {}) =>
  axiosClient
    .get(`/posts/${postId}/comments`, { params: { page, limit } })
    .then((res) => res.data);

// POST /posts/:postId/comments
export const createComment = (postId, { content, image }) => {
  const formData = new FormData();
  formData.append("content", content);
  if (image) formData.append("image", image);
  return axiosClient
    .post(`/posts/${postId}/comments`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);
};

// PUT /posts/:postId/comments/:commentId
export const updateComment = (postId, commentId, { content }) =>
  axiosClient
    .put(`/posts/${postId}/comments/${commentId}`, { content })
    .then((res) => res.data);

// DELETE /posts/:postId/comments/:commentId
export const deleteComment = (postId, commentId) =>
  axiosClient.delete(`/posts/${postId}/comments/${commentId}`).then((res) => res.data);

// PUT /posts/:postId/comments/:commentId/like
export const toggleCommentLike = (postId, commentId) =>
  axiosClient
    .put(`/posts/${postId}/comments/${commentId}/like`)
    .then((res) => res.data);
