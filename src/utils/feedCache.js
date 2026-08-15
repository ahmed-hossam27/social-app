// A tiny module-level cache (survives route changes, resets on full page
// reload) so the home feed doesn't refetch from page 1 and lose scroll
// position every time the user opens a post and comes back.
let cache = null;

export const getFeedCache = () => cache;

export const setFeedCache = (data) => {
  cache = data;
};

export const clearFeedCache = () => {
  cache = null;
};
