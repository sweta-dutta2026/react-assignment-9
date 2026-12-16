import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  console.error("VITE_API_URL is missing!");
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export const getBlogs = () =>
  api.get("/blogs?_sort=createdAt&_order=desc");

export const createBlog = (blog) =>
  api.post("/blogs", blog);

export const updateBlog = (id, blog) =>
  api.put(`/blogs/${id}`, blog);

export const deleteBlog = (id) =>
  api.delete(`/blogs/${id}`);