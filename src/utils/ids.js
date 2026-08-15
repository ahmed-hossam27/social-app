// Normalizes an "id-like" value that might be:
//  - a populated object: { _id: "..." } or { id: "..." }
//  - a plain ObjectId string: "68a7..."
//  - null/undefined
export const getId = (o) => {
  if (!o) return undefined;
  if (typeof o === "string") return o;
  return o._id || o.id || undefined;
};

// Confirmed from the live API: comments use `commentCreator` (not `user`/
// `author`). Posts very likely follow the same convention (`postCreator`).
// We check every reasonable key so this keeps working regardless of which
// one a given endpoint actually uses.
const AUTHOR_KEYS = ["postCreator", "commentCreator", "user", "author", "createdBy", "owner"];

export const getAuthor = (item) => {
  for (const key of AUTHOR_KEYS) {
    const val = item?.[key];
    if (val && typeof val === "object") return val;
  }
  for (const key of AUTHOR_KEYS) {
    if (item?.[key]) return { _id: item[key] };
  }
  return {};
};

export const getOwnerId = (item) => getId(getAuthor(item));

export const isOwnedBy = (item, currentUser) => {
  const author = getAuthor(item);
  const ownerId = getId(author);
  const userId = getId(currentUser);
  if (ownerId && userId) return String(ownerId) === String(userId);

  // Some endpoints (e.g. the feed list) may return a lean author
  // projection without an id. Fall back to matching on username/email,
  // which are unique per account, so edit/delete still show correctly.
  if (author?.username && currentUser?.username) {
    return author.username === currentUser.username;
  }
  if (author?.email && currentUser?.email) {
    return author.email === currentUser.email;
  }
  return false;
};

// Confirmed from the live API: `likes` is an array of user ids (or
// populated user objects), not a `likesCount` number + `liked` boolean.
// These helpers derive both from that array, while still falling back to
// likesCount/liked directly in case an endpoint ever returns those instead.
export const getLikesCount = (item) => {
  if (Array.isArray(item?.likes)) return item.likes.length;
  if (typeof item?.likesCount === "number") return item.likesCount;
  return 0;
};

export const isLikedByUser = (item, currentUser) => {
  const userId = getId(currentUser);
  if (Array.isArray(item?.likes)) {
    return item.likes.some((l) => String(getId(l) || l) === String(userId));
  }
  return Boolean(item?.liked);
};
