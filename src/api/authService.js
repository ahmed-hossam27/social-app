import axiosClient from "./axiosClient";

/**
 * NOTE ON FIELD NAMES
 * The public docs page for route-posts lists the endpoints but not the exact
 * body schema (the Postman docs are JS-rendered and weren't reachable while
 * building this). The field names below are the most common convention used
 * across Route Academy APIs. If the backend expects slightly different keys,
 * this is the ONLY file you need to touch — the UI/forms won't need to change.
 */

// POST /users/signup
export const signup = ({ name, email, password, rePassword, dateOfBirth, gender }) =>
  axiosClient
    .post("/users/signup", { name, email, password, rePassword, dateOfBirth, gender })
    .then((res) => res.data);

// POST /users/signin — backend supports login via email or username
export const signin = ({ identifier, password }) =>
  axiosClient
    .post("/users/signin", { email: identifier, password })
    .then((res) => res.data);

// PATCH /users/change-password
export const changePassword = ({ oldPassword, password, rePassword }) =>
  axiosClient
    .patch("/users/change-password", { oldPassword, password, rePassword })
    .then((res) => res.data);

// GET /users/profile-data
export const getProfile = () =>
  axiosClient.get("/users/profile-data").then((res) => res.data);

// PUT /users/upload-photo
export const uploadPhoto = (file) => {
  const formData = new FormData();
  formData.append("photo", file);
  return axiosClient
    .put("/users/upload-photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);
};

// Helper: pull the token out of whatever shape the backend returns it in.
export const extractToken = (payload) =>
  payload?.data?.token || payload?.token || null;

// Helper: pull the user object out of whatever shape the backend returns it in.
export const extractUser = (payload) =>
  payload?.data?.user || payload?.data || payload?.user || null;
