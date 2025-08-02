// LocalStorage Helper Functions
const storage = {
  // Check storage availability
  checkStorage: () => {
    try {
      const test = "__storage_test__";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.error("Local storage is not available:", e);
      return false;
    }
  },

  // User management
  getUsers: () => {
    try {
      if (!storage.checkStorage()) return [];
      const users = localStorage.getItem("users");
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error("Error reading users from storage:", error);
      return [];
    }
  },

  saveUsers: (users) => {
    try {
      if (!storage.checkStorage()) return false;
      localStorage.setItem("users", JSON.stringify(users));
      return true;
    } catch (error) {
      console.error("Error saving users to storage:", error);
      return false;
    }
  },

  // Club management
  getClubs: () => {
    try {
      if (!storage.checkStorage()) return [];
      const clubs = localStorage.getItem("clubs");
      return clubs ? JSON.parse(clubs) : [];
    } catch (error) {
      console.error("Error reading clubs from storage:", error);
      return [];
    }
  },

  saveClubs: (clubs) => {
    try {
      if (!storage.checkStorage()) return false;
      localStorage.setItem("clubs", JSON.stringify(clubs));
      return true;
    } catch (error) {
      console.error("Error saving clubs to storage:", error);
      return false;
    }
  },

  // Session management
  setCurrentUser: (user) => {
    try {
      if (!storage.checkStorage()) return false;
      sessionStorage.setItem("currentUser", JSON.stringify(user));
      return true;
    } catch (error) {
      console.error("Error setting current user:", error);
      return false;
    }
  },

  getCurrentUser: () => {
    try {
      if (!storage.checkStorage()) return null;
      const user = sessionStorage.getItem("currentUser");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("Error getting current user:", error);
      return null;
    }
  },

  clearSession: () => {
    try {
      sessionStorage.removeItem("currentUser");
      return true;
    } catch (error) {
      console.error("Error clearing session:", error);
      return false;
    }
  },
};

// User Functions
function signup(username, password, interests = []) {
  // Input validation
  if (!username || !password) {
    return { success: false, message: "Username and password are required" };
  }

  if (username.length < 3) {
    return {
      success: false,
      message: "Username must be at least 3 characters long",
    };
  }

  if (password.length < 6) {
    return {
      success: false,
      message: "Password must be at least 6 characters long",
    };
  }

  const users = storage.getUsers();

  // Check if username exists
  if (users.some((user) => user.username === username)) {
    return { success: false, message: "Username already exists" };
  }

  // Create new user
  const newUser = {
    id: users.length + 1,
    username,
    password, // Note: Storing plaintext for prototype
    interests: interests.filter((i) => i.trim()), // Remove empty interests
    joinedClubs: [],
  };

  users.push(newUser);
  storage.saveUsers(users);
  return { success: true, user: newUser };
}

function login(username, password) {
  const users = storage.getUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (user) {
    storage.setCurrentUser(user);
    return { success: true, user };
  }
  return { success: false, message: "Invalid credentials" };
}

function logout() {
  storage.clearSession();
}

// Club Functions
function editClub(clubId, adminUsername, updates) {
  const clubs = storage.getClubs();
  const club = clubs.find((c) => c.id === clubId);

  if (!club || club.admin_username !== adminUsername) {
    return {
      success: false,
      message: "Only the club admin can edit this club",
    };
  }

  // Validate updates
  if (updates.name && updates.name.trim().length < 3) {
    return {
      success: false,
      message: "Club name must be at least 3 characters long",
    };
  }

  if (updates.description && updates.description.trim().length < 10) {
    return {
      success: false,
      message: "Description must be at least 10 characters long",
    };
  }

  if (updates.category) {
    const validCategories = [
      "Sports",
      "Arts",
      "Technology",
      "Academics",
      "Community Service",
      "Cultural",
    ];
    if (!validCategories.includes(updates.category)) {
      return {
        success: false,
        message: "Invalid category",
      };
    }
  }

  if (updates.tags) {
    updates.tags = updates.tags.filter((tag) => tag.trim());
    if (updates.tags.length === 0) {
      return {
        success: false,
        message: "At least one tag is required",
      };
    }
  }

  // Apply updates
  Object.assign(club, {
    name: updates.name?.trim() || club.name,
    description: updates.description?.trim() || club.description,
    category: updates.category || club.category,
    tags: updates.tags || club.tags,
    image_url: updates.imageUrl || club.image_url,
  });

  storage.saveClubs(clubs);
  return { success: true, club };
}

function createClub(
  name,
  description,
  category,
  tags,
  adminUsername,
  imageUrl = ""
) {
  // Input validation
  if (!name || !description || !category || !tags || !adminUsername) {
    return null;
  }

  name = name.trim();
  description = description.trim();

  if (name.length < 3) {
    return null;
  }

  if (description.length < 10) {
    return null;
  }

  // Validate category
  const validCategories = [
    "Sports",
    "Arts",
    "Technology",
    "Academics",
    "Community Service",
    "Cultural",
  ];
  if (!validCategories.includes(category)) {
    return null;
  }

  // Clean and validate tags
  tags = tags.filter((tag) => tag.trim());
  if (tags.length === 0) {
    return null;
  }

  const clubs = storage.getClubs();
  const newClub = {
    id: clubs.length + 1,
    name,
    description,
    category,
    tags,
    image_url: imageUrl,
    admin_username: adminUsername,
    members: [adminUsername], // Admin is first member
    announcements: [],
    rating: 0,
  };

  clubs.push(newClub);
  storage.saveClubs(clubs);

  // Add club to admin's joined clubs
  const users = storage.getUsers();
  const adminUser = users.find((u) => u.username === adminUsername);
  if (adminUser) {
    adminUser.joinedClubs.push(newClub.id);
    storage.saveUsers(users);
  }

  return newClub;
}

function joinClub(clubId, username) {
  const clubs = storage.getClubs();
  const club = clubs.find((c) => c.id === clubId);

  if (club && !club.members.includes(username)) {
    club.members.push(username);
    storage.saveClubs(clubs);

    // Add to user's joined clubs
    const users = storage.getUsers();
    const user = users.find((u) => u.username === username);
    if (user) {
      user.joinedClubs.push(clubId);
      storage.saveUsers(users);
    }
    return true;
  }
  return false;
}

function leaveClub(clubId, username) {
  const clubs = storage.getClubs();
  const club = clubs.find((c) => c.id === clubId);

  if (club && club.members.includes(username)) {
    // Prevent admin from leaving their own club
    if (club.admin_username === username) {
      return {
        success: false,
        message: "Admin cannot leave club. Delete the club instead.",
      };
    }

    // Remove user from club members
    club.members = club.members.filter((member) => member !== username);

    // Remove user's rating if they had one
    if (club.ratings && club.ratings[username]) {
      delete club.ratings[username];
      // Recalculate average rating
      club.rating = calculateAverageRating(club.ratings);
    }

    storage.saveClubs(clubs);

    // Remove club from user's joined clubs
    const users = storage.getUsers();
    const user = users.find((u) => u.username === username);
    if (user) {
      user.joinedClubs = user.joinedClubs.filter((id) => id !== clubId);
      storage.saveUsers(users);
    }

    return { success: true };
  }
  return { success: false, message: "User is not a member of this club" };
}

function rateClub(clubId, username, rating) {
  const clubs = storage.getClubs();
  const club = clubs.find((c) => c.id === clubId);

  if (club && club.members.includes(username) && rating >= 1 && rating <= 5) {
    // Initialize ratings object if it doesn't exist
    if (!club.ratings) {
      club.ratings = {};
    }

    // Add or update user's rating
    club.ratings[username] = rating;

    // Calculate new average rating
    club.rating = calculateAverageRating(club.ratings);

    storage.saveClubs(clubs);
    return {
      success: true,
      newRating: club.rating,
      ratingCount: Object.keys(club.ratings).length,
    };
  }
  return { success: false, message: "Cannot rate this club" };
}

function calculateAverageRating(ratings) {
  if (!ratings || Object.keys(ratings).length === 0) {
    return 0;
  }

  const values = Object.values(ratings);
  const sum = values.reduce((acc, rating) => acc + rating, 0);
  return sum / values.length;
}

function deleteClub(clubId, adminUsername) {
  const clubs = storage.getClubs();
  const clubIndex = clubs.findIndex((c) => c.id === clubId);
  const club = clubs[clubIndex];

  if (club && club.admin_username === adminUsername) {
    // Remove club from all members' joined clubs
    const users = storage.getUsers();
    club.members.forEach((memberUsername) => {
      const user = users.find((u) => u.username === memberUsername);
      if (user) {
        user.joinedClubs = user.joinedClubs.filter((id) => id !== clubId);
      }
    });
    storage.saveUsers(users);

    // Remove the club
    clubs.splice(clubIndex, 1);
    storage.saveClubs(clubs);

    return { success: true };
  }
  return {
    success: false,
    message: "Only the club admin can delete this club",
  };
}

// Initialize sample data if no data exists
function initializeSampleData() {
  if (storage.getUsers().length === 0) {
    signup("admin", "admin123", ["sports", "technology"]);
    signup("student1", "pass123", ["arts", "music"]);
  }

  if (storage.getClubs().length === 0) {
    createClub(
      "Basketball Club",
      "For basketball enthusiasts",
      "Sports",
      ["sports", "basketball"],
      "admin"
    );

    createClub(
      "Music Club",
      "Join our music community",
      "Arts",
      ["arts", "music"],
      "admin"
    );
  }
}

// Run initialization on first load
document.addEventListener("DOMContentLoaded", initializeSampleData);
