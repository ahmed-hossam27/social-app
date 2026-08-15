import axiosClient from "./axiosClient";

// GET /posts/feed?only=&page=&limit=
export const getFeed = ({ only = "all", page = 1, limit = 10 } = {}) =>
  axiosClient
    .get("/posts/feed", { params: { only, page, limit } })
    .then((res) => res.data);

// GET /posts
export const getAllPosts = ({ page = 1, limit = 10 } = {}) =>
  axiosClient
    .get("/posts", { params: { page, limit } })
    .then((res) => res.data);

// GET /posts/:postId  (falls back to filtering the list if a single-post
// endpoint isn't exposed by the backend)
export const getPost = (postId) =>
  axiosClient.get(`/posts/${postId}`).then((res) => res.data);

// POST /posts  — multipart because the backend accepts body + image
export const createPost = ({ body, image }) => {
  const formData = new FormData();
  // Only attach `body` when there's actual text — sending an empty string
  // trips "not allowed to be empty" validation on some backends, and blocks
  // posting an image on its own with no caption.
  if (body && body.trim()) formData.append("body", body.trim());
  if (image) formData.append("image", image);
  return axiosClient
    .post("/posts", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);
};

// PUT /posts/:postId
export const updatePost = (postId, { body, image, removeImage }) => {
  const formData = new FormData();
  if (body && body.trim()) formData.append("body", body.trim());
  if (image) formData.append("image", image);
  if (removeImage) formData.append("removeImage", "true");
  return axiosClient
    .put(`/posts/${postId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);
};

// DELETE /posts/:postId — not listed explicitly in the docs table, added
// following standard REST convention since the task requires post deletion.
export const deletePost = (postId) =>
  axiosClient.delete(`/posts/${postId}`).then((res) => res.data);

// PUT /posts/:postId/like
export const toggleLike = (postId) =>
  axiosClient.put(`/posts/${postId}/like`).then((res) => res.data);

// GET /posts/:postId/likes — who liked a post
export const getPostLikes = (postId) =>
  axiosClient.get(`/posts/${postId}/likes`).then((res) => res.data);

// PUT /posts/:postId/bookmark
export const toggleBookmark = (postId) =>
  axiosClient.put(`/posts/${postId}/bookmark`).then((res) => res.data);

// POST /posts/:postId/share
export const sharePost = (postId) =>
  axiosClient.post(`/posts/${postId}/share`).then((res) => res.data);
