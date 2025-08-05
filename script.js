document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const fragmentInput = document.getElementById("fragment-input");
  const charCount = document.getElementById("char-count");
  const submitBtn = document.getElementById("submit-btn");
  const fragmentWall = document.getElementById("fragment-wall");
  const randomBtn = document.getElementById("random-btn");
  const futureBtn = document.getElementById("future-btn");
  const filterCategory = document.getElementById("filter-category");
  const categorySelect = document.getElementById("category");
  const authorInput = document.getElementById("author");
  const imageUpload = document.getElementById("image-upload");
  const imagePreview = document.getElementById("image-preview");
  const notification = document.getElementById("notification");

  // Sample data (in a real app, this would be loaded from entries.json)
  let fragments = [];

  // Load fragments from JSON file
  fetch("entries.json")
    .then((response) => response.json())
    .then((data) => {
      fragments = data;
      displayFragments(fragments);
    })
    .catch((error) => {
      console.error("Error loading fragments:", error);
      // Fallback to sample data if JSON fails to load
      fragments = getSampleFragments();
      displayFragments(fragments);
    });

  // Character counter
  fragmentInput.addEventListener("input", function () {
    const count = this.value.length;
    charCount.textContent = count;

    if (count > 200) {
      charCount.style.color = "#ff4081";
    } else if (count > 150) {
      charCount.style.color = "#ff9800";
    } else {
      charCount.style.color = "#666";
    }
  });

  // Image upload preview
  imageUpload.addEventListener("change", function (e) {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = function (event) {
        imagePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        imagePreview.style.display = "block";
      };

      reader.readAsDataURL(file);
    }
  });

  // Submit new fragment
  submitBtn.addEventListener("click", function () {
    const text = fragmentInput.value.trim();
    const category = categorySelect.value;
    const author = authorInput.value.trim() || "anonymous";

    if (!text) {
      showNotification("Fragment cannot be empty!", "error");
      return;
    }

    if (text.length > 250) {
      showNotification("Fragment too long! Max 250 chars.", "error");
      return;
    }

    // Create new fragment
    const newFragment = {
      id: Date.now(),
      text: text,
      category: category,
      author: author,
      date: new Date().toISOString(),
      likes: 0,
      liked: false,
    };

    // Handle image if uploaded
    if (imageUpload.files.length > 0) {
      const file = imageUpload.files[0];
      const reader = new FileReader();

      reader.onload = function (event) {
        newFragment.image = event.target.result;
        addFragmentToWall(newFragment);
      };

      reader.readAsDataURL(file);
    } else {
      addFragmentToWall(newFragment);
    }
  });

  // Add fragment to wall and reset form
  function addFragmentToWall(fragment) {
    // In a real app, you would save to a database or JSON file here
    fragments.unshift(fragment);
    displayFragments(fragments);

    // Reset form
    fragmentInput.value = "";
    charCount.textContent = "0";
    authorInput.value = "";
    imageUpload.value = "";
    imagePreview.innerHTML = "";
    imagePreview.style.display = "none";

    showNotification("Fragment submitted to the wall!");
  }

  // Display fragments on the wall
  function displayFragments(frags) {
    fragmentWall.innerHTML = "";

    if (frags.length === 0) {
      fragmentWall.innerHTML =
        '<div class="wall-message">No fragments found. Be the first to share!</div>';
      return;
    }

    const filteredFrags =
      filterCategory.value === "all"
        ? frags
        : frags.filter((f) => f.category === filterCategory.value);

    filteredFrags.forEach((fragment, index) => {
      const fragmentEl = document.createElement("div");
      fragmentEl.className = "fragment";
      fragmentEl.style.animationDelay = `${index * 0.1}s`;

      let imageHtml = "";
      if (fragment.image) {
        imageHtml = `<img src="${fragment.image}" class="fragment-image" alt="Fragment image">`;
      }

      fragmentEl.innerHTML = `
                <div class="fragment-content">${fragment.text}</div>
                ${imageHtml}
                <div class="fragment-meta">
                    <span class="fragment-category">${fragment.category}</span>
                    <span class="fragment-author">${fragment.author}</span>
                </div>
                <div class="fragment-date">${formatDate(fragment.date)}</div>
                <div class="fragment-actions">
                    <button class="like-btn ${
                      fragment.liked ? "liked" : ""
                    }" data-id="${fragment.id}">
                        <span class="like-icon">❤️</span>
                        <span class="like-count">${fragment.likes}</span>
                    </button>
                </div>
            `;

      fragmentWall.appendChild(fragmentEl);
    });

    // Add event listeners to like buttons
    document.querySelectorAll(".like-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = parseInt(this.getAttribute("data-id"));
        const fragment = fragments.find((f) => f.id === id);

        if (fragment) {
          if (fragment.liked) {
            fragment.likes--;
            fragment.liked = false;
            this.classList.remove("liked");
          } else {
            fragment.likes++;
            fragment.liked = true;
            this.classList.add("liked");
          }

          this.querySelector(".like-count").textContent = fragment.likes;
        }
      });
    });
  }

  // Random fragment button
  randomBtn.addEventListener("click", function () {
    if (fragments.length === 0) return;

    const randomIndex = Math.floor(Math.random() * fragments.length);
    const randomFragment = fragments[randomIndex];

    // Highlight the random fragment
    const fragmentEls = document.querySelectorAll(".fragment");
    fragmentEls.forEach((el) => (el.style.boxShadow = "none"));

    const randomEl = fragmentEls[randomIndex];
    randomEl.style.boxShadow = "0 0 20px var(--glow)";
    randomEl.scrollIntoView({ behavior: "smooth", block: "center" });

    // Add glitch effect temporarily
    randomEl.classList.add("glitch");
    setTimeout(() => {
      randomEl.classList.remove("glitch");
    }, 1000);
  });

  // From the future button
  futureBtn.addEventListener("click", function () {
    // Filter fragments from "the future" (random dates in the future)
    const futureFragments = fragments.filter((f) => {
      const fragmentDate = new Date(f.date);
      const now = new Date();
      return fragmentDate > now;
    });

    if (futureFragments.length > 0) {
      displayFragments(futureFragments);
      showNotification("Showing fragments from the future!");
    } else {
      // If no future fragments, create a mock one
      const mockFutureFragment = {
        id: Date.now(),
        text: "In 2099, EthOS has become the foundational layer for all digital consciousness.",
        category: "vision",
        author: "future-ethos",
        date: new Date("2099-01-01").toISOString(),
        likes: 0,
        liked: false,
      };

      displayFragments([mockFutureFragment]);
      showNotification(
        "No future fragments found. Here's a glimpse of what could be..."
      );
    }
  });

  // Filter by category
  filterCategory.addEventListener("change", function () {
    displayFragments(fragments);
  });

  // Show notification
  function showNotification(message, type = "success") {
    notification.textContent = message;
    notification.className = "notification";

    if (type === "error") {
      notification.style.backgroundColor = "#ff4081";
    } else if (type === "success") {
      notification.style.backgroundColor = "var(--primary)";
    }

    notification.classList.add("show");

    setTimeout(() => {
      notification.classList.remove("show");
    }, 3000);
  }

  // Format date
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Sample data for fallback
  function getSampleFragments() {
    return [
      {
        id: 1,
        text: "What if every interaction was a chance to evolve the collective consciousness?",
        category: "vision",
        author: "ethos-explorer",
        date: new Date("2023-05-15").toISOString(),
        likes: 12,
        liked: false,
      },
      {
        id: 2,
        text: "Dreamt of a network where every node was a unique perspective, all connected through EthOS.",
        category: "dream",
        author: "digital-dreamer",
        date: new Date("2023-06-22").toISOString(),
        likes: 8,
        liked: false,
      },
      {
        id: 3,
        text: "The glitches are features - they show us where the system needs to grow.",
        category: "glitch",
        author: "glitch-embracer",
        date: new Date("2023-07-10").toISOString(),
        likes: 15,
        liked: false,
      },
      {
        id: 4,
        text: "Layer Zero isn't just technology - it's the foundation of how we connect as humans.",
        category: "layer-zero",
        author: "anonymous",
        date: new Date("2023-08-05").toISOString(),
        likes: 20,
        liked: false,
      },
    ];
  }
});
