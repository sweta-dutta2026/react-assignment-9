import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen, Search, Plus, ArrowUpRight, Clock3, Pencil, Trash2,
  X, Image as ImageIcon, Video, Feather, FileText, CheckCircle2,
  AlertCircle, RefreshCw, Moon, Sun
} from "lucide-react";
import { getBlogs, createBlog, updateBlog, deleteBlog } from "./api";

const emptyForm = {
  title: "", author: "", category: "Lifestyle", content: "", image: "", video: ""
};

const categories = ["Lifestyle", "Technology", "Travel", "Food", "Books", "Growth", "Education", "Other"];

function countWords(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function formatDate(value) {
  if (!value) return "Just now";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function getExcerpt(text) {
  const words = text.trim().split(/\s+/);
  return words.length > 30 ? `${words.slice(0, 30).join(" ")}…` : text;
}

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  // Dark mode state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("ink-ideas-theme") === "dark";
  });

  // Save theme preference
  useEffect(() => {
    localStorage.setItem("ink-ideas-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  async function fetchBlogs() {
    setLoading(true);
    setError("");

    try {
      const response = await getBlogs();
      setBlogs(response.data);
    } catch {
      setError("We couldn't connect to the blog server. Make sure JSON Server is running on port 3001.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return blogs.filter((blog) => {
      const matchesCategory = activeCategory === "All" || blog.category === activeCategory;
      const searchable = `${blog.title} ${blog.author} ${blog.category} ${blog.content}`.toLowerCase();

      return matchesCategory && (!keyword || searchable.includes(keyword));
    });
  }, [blogs, search, activeCategory]);

  function openCreate() {
    setEditingBlog(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(blog) {
    setSelectedBlog(null);
    setEditingBlog(blog);

    setForm({
      title: blog.title || "",
      author: blog.author || "",
      category: blog.category || "Lifestyle",
      content: blog.content || "",
      image: blog.image || "",
      video: blog.video || ""
    });

    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingBlog(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const words = countWords(form.content);

    if (words > 1000) {
      setNotice("Your blog is over the 1,000-word limit. Please shorten it before saving.");
      return;
    }

    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) {
      setNotice("Please fill in the title, author and blog content.");
      return;
    }

    setSaving(true);
    setNotice("");

    const payload = {
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      content: form.content.trim(),
      image: form.image.trim(),
      video: form.video.trim(),
      createdAt: editingBlog?.createdAt || new Date().toISOString(),
      updatedAt: editingBlog ? new Date().toISOString() : undefined
    };

    try {
      if (editingBlog) {
        const response = await updateBlog(editingBlog.id, payload);

        setBlogs((previous) =>
          previous.map((blog) =>
            blog.id === editingBlog.id ? response.data : blog
          )
        );

        setNotice("Your changes have been saved.");
      } else {
        const response = await createBlog(payload);

        setBlogs((previous) => [response.data, ...previous]);
        setNotice("Your blog has been published.");
      }

      setModalOpen(false);
      setEditingBlog(null);
      setForm(emptyForm);
    } catch {
      setNotice("Unable to save your blog. Please check that JSON Server is running and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(blog) {
    const confirmed = window.confirm(`Delete "${blog.title}"? This action cannot be undone.`);

    if (!confirmed) return;

    try {
      await deleteBlog(blog.id);

      setBlogs((previous) =>
        previous.filter((item) => item.id !== blog.id)
      );

      setSelectedBlog(null);
      setNotice("Blog deleted successfully.");
    } catch {
      setError("Could not delete this blog. Please try again.");
    }
  }

  const totalWords = countWords(form.content);

  return (
    <div className="app-shell" data-theme={darkMode ? "dark" : "light"}>
      <header className="topbar">
        <a className="brand" href="#" onClick={(e) => e.preventDefault()}>
          <span className="brand-mark"><Feather size={21} /></span>
          <span>ink<span className="brand-amp">&</span>ideas</span>
        </a>

        <nav className="desktop-nav">
          <a className="nav-active" href="#stories">Stories</a>
          <a href="#about">About</a>
        </nav>

        <div className="topbar-actions">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode((previous) => !previous)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Light mode" : "Dark mode"}
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            <span>{darkMode ? "Light" : "Dark"}</span>
          </button>

          <button className="top-create" onClick={openCreate}>
            <Plus size={17} /> Write a story
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR SPACE TO SHARE</div>
            <h1>Ideas worth<br /><em>sharing.</em></h1>
            <p className="hero-description">
              A little corner of the internet for your thoughts, stories and discoveries.
              Read something lovely, or create something of your own.
            </p>
            <button className="hero-button" onClick={openCreate}>
              Start writing <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="hero-art">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />

            <div className="art-card">
              <div className="art-card-top">
                <span>THE DAILY NOTE</span>
                <span>№ 001</span>
              </div>
              <div className="art-sun" />
              <div className="art-horizon" />
              <div className="art-quote">“Make room<br />for wonder.”</div>
              <div className="art-signature">a thought for today</div>
            </div>

            <div className="floating-stamp">
              <BookOpen size={19} />
              <span>READ<br />SLOWLY</span>
            </div>

            <div className="art-spark spark-one">✳</div>
            <div className="art-spark spark-two">✦</div>
          </div>

          <div className="hero-bottom">
            <span>THOUGHTS. STORIES. PERSPECTIVES.</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </section>

        <section className="stories-section" id="stories">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE JOURNAL</div>
              <h2>Fresh from the <em>page.</em></h2>
              <p className="section-subtitle">
                Explore the latest thoughts from our little community.
              </p>
            </div>

            <div className="story-count">
              <strong>{blogs.length.toString().padStart(2, "0")}</strong>
              <span>STORIES<br />PUBLISHED</span>
            </div>
          </div>

          <div className="toolbar">
            <div className="category-list">
              {["All", "Lifestyle", "Technology", "Travel", "Food", "Growth", "Education"].map((category) => (
                <button
                  key={category}
                  className={`category-chip ${activeCategory === category ? "selected" : ""}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stories..."
                aria-label="Search blogs"
              />
              {search && (
                <button
                  className="clear-search"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          {notice && (
            <div className="notice">
              <CheckCircle2 size={17} />
              {notice}
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          )}

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={fetchBlogs}>
                <RefreshCw size={15} /> Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <span className="loader" />
              <p>Gathering the stories...</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={28} /></div>
              <h3>{blogs.length === 0 ? "The page is waiting for a story." : "No stories found."}</h3>
              <p>
                {blogs.length === 0
                  ? "Be the first to share an idea with the community."
                  : "Try another keyword or category."}
              </p>
              {blogs.length === 0 && (
                <button className="hero-button" onClick={openCreate}>
                  Write the first story <ArrowUpRight size={17} />
                </button>
              )}
            </div>
          ) : (
            <div className="blog-grid">
              {filteredBlogs.map((blog, index) => (
                <article
                  className={`blog-card ${index === 0 ? "featured-card" : ""}`}
                  key={blog.id}
                >
                  <button
                    className="card-image"
                    onClick={() => setSelectedBlog(blog)}
                    aria-label={`Read ${blog.title}`}
                  >
                    {blog.image ? (
                      <img
                        src={blog.image}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="image-placeholder">
                        <ImageIcon size={30} />
                        <span>A STORY IN THE MAKING</span>
                      </div>
                    )}
                    <span className="image-category">{blog.category}</span>
                    <span className="image-open"><ArrowUpRight size={19} /></span>
                  </button>

                  <div className="card-body">
                    <div className="card-meta">
                      <span>{blog.author}</span>
                      <i />
                      <span><Clock3 size={13} /> {formatDate(blog.createdAt)}</span>
                    </div>

                    <button
                      className="card-title"
                      onClick={() => setSelectedBlog(blog)}
                    >
                      {blog.title}
                    </button>

                    <p className="card-excerpt">{getExcerpt(blog.content)}</p>

                    <div className="card-footer">
                      <button
                        className="read-link"
                        onClick={() => setSelectedBlog(blog)}
                      >
                        Read story <ArrowUpRight size={15} />
                      </button>

                      <div className="card-actions">
                        <button title="Edit blog" onClick={() => openEdit(blog)}>
                          <Pencil size={15} />
                        </button>
                        <button title="Delete blog" onClick={() => handleDelete(blog)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="closing-note" id="about">
          <span className="closing-icon"><Feather size={22} /></span>
          <p>Every great story begins with a <em>single thought.</em></p>
          <button onClick={openCreate}>Add yours <ArrowUpRight size={17} /></button>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#" onClick={(e) => e.preventDefault()}>
          <span className="brand-mark"><Feather size={18} /></span>
          <span>ink<span className="brand-amp">&</span>ideas</span>
        </a>
        <span>MADE FOR THE LOVE OF STORIES.</span>
        <span>© 2026 INK & IDEAS</span>
      </footer>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <section
            className="editor-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-title"
          >
            <div className="modal-header">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> THE WRITING DESK</div>
                <h2 id="editor-title">
                  {editingBlog ? "Edit your story" : "Create a story"}
                </h2>
              </div>
              <button className="icon-button" onClick={closeModal} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  Story title
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Give your story a title..."
                    maxLength="100"
                    required
                  />
                </label>

                <label>
                  Your name
                  <input
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    placeholder="Author name"
                    maxLength="50"
                    required
                  />
                </label>
              </div>

              <label>
                Category
                <select name="category" value={form.category} onChange={handleChange}>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Your story
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Once upon a thought..."
                  rows="9"
                  required
                />
              </label>

              <div className={`word-counter ${totalWords > 1000 ? "over-limit" : ""}`}>
                <span>{totalWords} / 1,000 words</span>
                <span>{1000 - totalWords} words remaining</span>
              </div>

              <div className="form-row media-row">
                <label>
                  <span><ImageIcon size={15} /> Cover image URL <small>(optional)</small></span>
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </label>

                <label>
                  <span><Video size={15} /> Video URL <small>(optional)</small></span>
                  <input
                    name="video"
                    value={form.video}
                    onChange={handleChange}
                    placeholder="YouTube or video link"
                  />
                </label>
              </div>

              {form.video && (
                <p className="helper-text">
                  Video link will be included in the story details.
                </p>
              )}

              {notice && (
                <div className="inline-error">
                  <AlertCircle size={16} />{notice}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  className="publish-button"
                  type="submit"
                  disabled={saving || totalWords > 1000}
                >
                  {saving ? "Saving..." : editingBlog ? "Save changes" : "Publish story"}
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedBlog && (
        <div
          className="modal-backdrop detail-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedBlog(null);
          }}
        >
          <article
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            <button
              className="detail-close icon-button"
              onClick={() => setSelectedBlog(null)}
              aria-label="Close"
            >
              <X size={21} />
            </button>

            {selectedBlog.image && (
              <img className="detail-image" src={selectedBlog.image} alt="" />
            )}

            <div className="detail-content">
              <span className="detail-category">{selectedBlog.category}</span>
              <h2 id="detail-title">{selectedBlog.title}</h2>

              <div className="detail-meta">
                By {selectedBlog.author} <i /> {formatDate(selectedBlog.createdAt)}
                <i /> {countWords(selectedBlog.content)} words
              </div>

              <div className="detail-story">
                {selectedBlog.content.split("\n").map((paragraph, i) =>
                  paragraph ? <p key={i}>{paragraph}</p> : null
                )}
              </div>

              {selectedBlog.video && (
                <a
                  className="video-link"
                  href={selectedBlog.video}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Video size={17} /> Watch the related video <ArrowUpRight size={15} />
                </a>
              )}

              <div className="detail-actions">
                <button className="cancel-button" onClick={() => openEdit(selectedBlog)}>
                  <Pencil size={15} /> Edit story
                </button>
                <button className="delete-button" onClick={() => handleDelete(selectedBlog)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export default App;