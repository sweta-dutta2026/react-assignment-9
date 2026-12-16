
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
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
