// Toggle password visibility
function togglePassword(inputId, e) {
  const passwordInput = document.getElementById(inputId);
  const icon = e.currentTarget.querySelector("i");

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    passwordInput.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

// Chord transposition functionality
const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const noteAliases = {
  Db: "C#",
  Eb: "D#",
  Gb: "F#",
  Ab: "G#",
  Bb: "A#",
};

let currentTransposition = 0;

function transposeChord(chord, semitones) {
  if (!chord || semitones === 0) return chord;

  // Handle chord aliases
  let normalizedChord = chord;
  for (const [alias, note] of Object.entries(noteAliases)) {
    normalizedChord = normalizedChord.replace(alias, note);
  }

  // Extract the root note
  let rootNote = "";
  let suffix = "";

  if (normalizedChord.length >= 2 && normalizedChord[1] === "#") {
    rootNote = normalizedChord.substring(0, 2);
    suffix = normalizedChord.substring(2);
  } else {
    rootNote = normalizedChord.substring(0, 1);
    suffix = normalizedChord.substring(1);
  }

  // Find the current note index
  const currentIndex = notes.indexOf(rootNote)
  if (currentIndex === -1) return chord

  // Calculate new index with wrapping
  let newIndex = (currentIndex + semitones) % 12
  if (newIndex < 0) newIndex += 12

  return notes[newIndex] + suffix
}

function transposeChordProgression(chords, semitones) {
  return chords.map((chord) => transposeChord(chord, semitones))
}

// Audio Context for chord playback
let audioContext = null
let isAudioInitialized = false

// Initialize audio context
function initializeAudio() {
  if (!isAudioInitialized) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
      isAudioInitialized = true
    } catch (error) {
      console.warn("Audio context not supported:", error)
    }
  }
}

// Chord frequency mappings (simplified for demo)
const chordFrequencies = {
  G: [196, 247, 294, 392, 494, 588],
  C: [131, 165, 196, 262, 330, 392],
  D: [147, 185, 220, 294, 370, 440],
  Em: [82, 123, 165, 220, 247, 330],
  Am: [110, 131, 165, 220, 262, 330],
  E: [82, 110, 131, 165, 208, 247],
  F: [87, 110, 131, 175, 220, 262],
  Bm: [123, 147, 185, 247, 294, 370],
  E5: [82, 110, 131],
  A5: [110, 147, 175],
}

// Play chord function
function playChord(chordName) {
  initializeAudio()

  if (!audioContext) {
    showNotification(`${chordName} chord selected (Audio not available)`)
    return
  }

  // Visual feedback
  const chordElement = event.currentTarget
  chordElement.classList.add("chord-playing")
  setTimeout(() => {
    chordElement.classList.remove("chord-playing")
  }, 500)

  // Get frequencies for the chord
  const frequencies = chordFrequencies[chordName] || chordFrequencies.G

  // Play the chord
  playChordTones(frequencies)

  showNotification(`Playing ${chordName} chord`)
}

// Play multiple tones simultaneously
function playChordTones(frequencies) {
  if (!audioContext) return

  const duration = 2 // seconds
  const now = audioContext.currentTime

  frequencies.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.setValueAtTime(frequency, now)
    oscillator.type = "sine"

    // Envelope for natural sound
    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(0.1 / frequencies.length, now + 0.1)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration)

    oscillator.start(now + index * 0.05) // Slight stagger for realism
    oscillator.stop(now + duration)
  })
}

// Form submission handling
document.addEventListener("DOMContentLoaded", () => {
  const forms = document.querySelectorAll("form")

  forms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault()

      // Get form data
      const formData = new FormData(form)
      const formValues = Object.fromEntries(formData.entries())

      // Here you would typically send this data to your server
      console.log("Form submitted with values:", formValues)

      // Show a success message (for demo purposes)
      alert("Form submitted successfully!")
    })
  })

  // Load featured songs on homepage
  if (window.location.pathname === "/" || window.location.pathname.includes("index.html")) {
    loadFeaturedSongs()
  }

  // Load songs on songs page
  if (window.location.pathname.includes("songs.html")) {
    loadSongs()
  }

  // Load lessons on lessons page
  if (window.location.pathname.includes("lessons.html")) {
    loadLessons()
  }

  // Load chord charts
  if (window.location.pathname.includes("chord-chart.html")) {
    loadChordCharts()
  }

  // Setup search functionality
  setupSearch()

  // Setup transposition controls
  setupTransposition()

  // Initialize audio on user interaction
  document.addEventListener("click", initializeAudio, { once: true })

  // Initialize user data and stats
  initializeUserData()

  // Update playlist display
  if (window.location.pathname.includes("playlist.html")) {
    updatePlaylistDisplay()
  }

  // Load dashboard data
  if (window.location.pathname.includes("dashboard.html")) {
    loadDashboardData()
  }
})

// User data and stats - Real-time tracking
let userData = {
  songsLearned: 0,
  practiceTime: 0, // in minutes
  achievements: 0,
  goals: {
    practice: 0, // minutes practiced today
    chords: 0, // chords learned today
    lessons: 0, // lessons completed today
  },
  recentSongs: [],
  lastPracticeSession: null,
}

// Initialize user data from localStorage or database
function initializeUserData() {
  // Try to load from localStorage first
  const storedData = localStorage.getItem("chordify-user-data")

  if (storedData) {
    userData = JSON.parse(storedData)
  } else {
    // Set some initial data for demo purposes
    userData = {
      songsLearned: 0,
      practiceTime: 0,
      achievements: 0,
      goals: {
        practice: 0,
        chords: 0,
        lessons: 0,
      },
      recentSongs: [],
      lastPracticeSession: null,
    }
    saveUserData()
  }

  // Update username display
  const usernameElements = document.querySelectorAll("#username")
  const displayNameElements = document.querySelectorAll("#user-display-name")

  const user = JSON.parse(localStorage.getItem("chordify-user")) || { username: "Guest", firstName: "Guest" }

  usernameElements.forEach((el) => {
    if (el) el.textContent = user.username
  })

  displayNameElements.forEach((el) => {
    if (el) el.textContent = user.firstName || user.username
  })
}

// Save user data to localStorage
function saveUserData() {
  localStorage.setItem("chordify-user-data", JSON.stringify(userData))
}

// Update user stats in real-time
function updateUserStats(type, value) {
  switch (type) {
    case "song":
      userData.songsLearned += value
      break
    case "practice":
      userData.practiceTime += value
      userData.goals.practice += value
      break
    case "chord":
      userData.goals.chords += value
      break
    case "lesson":
      userData.goals.lessons += value
      break
    case "achievement":
      userData.achievements += value
      break
  }

  saveUserData()
  updateStatsDisplay()
}

// Update stats display on dashboard
function updateStatsDisplay() {
  const songsLearnedEl = document.getElementById("songs-learned")
  const practiceTimeEl = document.getElementById("practice-time")
  const achievementsEl = document.getElementById("achievements")

  if (songsLearnedEl) songsLearnedEl.textContent = userData.songsLearned.toString()

  if (practiceTimeEl) {
    // Convert minutes to hours and minutes
    const hours = Math.floor(userData.practiceTime / 60)
    const minutes = userData.practiceTime % 60
    practiceTimeEl.textContent = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  if (achievementsEl) achievementsEl.textContent = userData.achievements.toString()

  // Update goals
  updateGoalsDisplay()
}

// Update goals display
function updateGoalsDisplay() {
  const goalPracticeEl = document.getElementById("goal-practice")
  const goalChordsEl = document.getElementById("goal-chords")
  const goalLessonEl = document.getElementById("goal-lesson")

  const goalPracticeProgressEl = document.getElementById("goal-practice-progress")
  const goalChordsProgressEl = document.getElementById("goal-chords-progress")
  const goalLessonProgressEl = document.getElementById("goal-lesson-progress")

  if (goalPracticeProgressEl) {
    goalPracticeProgressEl.textContent = `${userData.goals.practice}/30 min`

    if (userData.goals.practice >= 30) {
      goalPracticeEl.classList.add("completed")
      goalPracticeEl.querySelector("i").className = "fas fa-check-circle"
    }
  }

  if (goalChordsProgressEl) {
    goalChordsProgressEl.textContent = `${userData.goals.chords}/2 chords`

    if (userData.goals.chords >= 2) {
      goalChordsEl.classList.add("completed")
      goalChordsEl.querySelector("i").className = "fas fa-check-circle"
    }
  }

  if (goalLessonProgressEl) {
    goalLessonProgressEl.textContent = `${userData.goals.lessons}/1 lesson`

    if (userData.goals.lessons >= 1) {
      goalLessonEl.classList.add("completed")
      goalLessonEl.querySelector("i").className = "fas fa-check-circle"
    }
  }
}

// Load dashboard data
function loadDashboardData() {
  // Update stats display
  updateStatsDisplay()

  // Load recent songs
  loadRecentSongs()

  // Load favorite songs
  loadFavoriteSongs()

  // Load achievements
  loadAchievements()

  // Start practice time tracking
  startPracticeTimeTracking()
}

// Start tracking practice time
function startPracticeTimeTracking() {
  // Update practice time every minute
  setInterval(() => {
    // Only count if the user is active (has interacted in the last 5 minutes)
    const lastActivity = localStorage.getItem("chordify-last-activity") || "0"
    const now = Date.now()

    if (now - Number.parseInt(lastActivity) < 5 * 60 * 1000) {
      updateUserStats("practice", 1) // Add 1 minute
    }
  }, 60 * 1000) // Every minute

  // Track user activity
  document.addEventListener("click", updateLastActivity)
  document.addEventListener("keydown", updateLastActivity)
}

// Update last activity timestamp
function updateLastActivity() {
  localStorage.setItem("chordify-last-activity", Date.now().toString())
}

// Load recent songs
function loadRecentSongs() {
  const container = document.getElementById("recent-songs")
  if (!container) return

  const recentSongs = userData.recentSongs.slice(0, 3)

  if (recentSongs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-music"></i>
        <p>No recent songs yet</p>
        <a href="songs.html" class="btn-primary">Browse Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = recentSongs
    .map(
      (song) => `
      <div class="recent-song-item" onclick="playSong('${song.name}')">
        <div class="song-thumbnail">
          <i class="fas fa-music"></i>
        </div>
        <div class="song-details">
          <h4>${song.name}</h4>
          <p>${song.artist}</p>
          <span class="last-played">${getTimeAgo(song.playedAt)}</span>
        </div>
        <button class="play-btn-small">
          <i class="fas fa-play"></i>
        </button>
      </div>
    `,
    )
    .join("")
}

// Get time ago string
function getTimeAgo(timestamp) {
  const now = new Date()
  const past = new Date(timestamp)
  const diffMs = now - past

  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  return `${diffDays} days ago`
}

// Load achievements
function loadAchievements() {
  const container = document.getElementById("achievements-list")
  if (!container) return

  // Sample achievements
  const achievements = [
    {
      icon: "🎸",
      title: "First Song Mastered",
      description: 'Completed "Bulong" perfectly',
      date: "2 days ago",
    },
    {
      icon: "⚡",
      title: "Speed Demon",
      description: "Played 10 songs in one session",
      date: "1 week ago",
    },
  ]

  if (achievements.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-trophy"></i>
        <p>No achievements yet</p>
        <p>Keep practicing to earn achievements!</p>
      </div>
    `
    return
  }

  container.innerHTML = achievements
    .map(
      (achievement) => `
      <div class="achievement-item">
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-info">
          <h4>${achievement.title}</h4>
          <p>${achievement.description}</p>
          <span class="achievement-date">${achievement.date}</span>
        </div>
      </div>
    `,
    )
    .join("")
}

// Enhanced Playlist Management - Real-time
let playlist = JSON.parse(localStorage.getItem("chordify-playlist")) || []

function addToPlaylist(songName, artist, chords, difficulty, rating) {
  // Check if song is already in playlist
  const existingIndex = playlist.findIndex((song) => song.name === songName)

  if (existingIndex === -1) {
    // Add new song with all details
    playlist.push({
      name: songName,
      artist: artist || "Unknown Artist",
      chords: chords || "",
      difficulty: difficulty || "beginner",
      rating: rating || 4.5,
      addedAt: new Date().toISOString(),
    })

    // Save to localStorage
    localStorage.setItem("chordify-playlist", JSON.stringify(playlist))

    // Update button state
    const songCards = document.querySelectorAll(".song-card")
    songCards.forEach((card) => {
      const cardSongName = card.querySelector("h3").textContent
      if (cardSongName === songName) {
        const button = card.querySelector(".btn-favorite")
        if (button) {
          button.classList.add("active")
          button.innerHTML = '<i class="fas fa-heart"></i>'
        }
      }
    })

    // Show success message
    showNotification(`"${songName}" added to your playlist!`)

    // Update playlist count if on playlist page
    updatePlaylistDisplay()

    // Update dashboard favorites
    loadFavoriteSongs()
  } else {
    showNotification(`"${songName}" is already in your playlist!`)
  }
}

function removeFromPlaylist(songName) {
  // Remove song from playlist
  playlist = playlist.filter((song) => song.name !== songName)

  // Save to localStorage
  localStorage.setItem("chordify-playlist", JSON.stringify(playlist))

  // Update display
  updatePlaylistDisplay()

  // Update dashboard favorites
  loadFavoriteSongs()

  showNotification(`"${songName}" removed from playlist`)
}

function clearPlaylist() {
  if (confirm("Are you sure you want to clear your entire playlist?")) {
    playlist = []
    localStorage.setItem("chordify-playlist", JSON.stringify(playlist))
    updatePlaylistDisplay()
    loadFavoriteSongs()
    showNotification("Playlist cleared")
  }
}

function updatePlaylistDisplay() {
  const playlistContainer = document.getElementById("playlist-container")
  const playlistCount = document.getElementById("playlist-count")
  const emptyMessage = document.getElementById("empty-playlist-message")
  const songsGrid = document.getElementById("playlist-songs-grid")
  const clearBtn = document.getElementById("clear-playlist-btn")

  if (!playlistContainer) return

  if (playlistCount) {
    playlistCount.textContent = `${playlist.length} songs in your playlist`
  }

  if (clearBtn) {
    clearBtn.style.display = playlist.length > 0 ? "inline-flex" : "none"
  }

  if (playlist.length === 0) {
    if (emptyMessage) emptyMessage.style.display = "block"
    if (songsGrid) songsGrid.style.display = "none"
  } else {
    if (emptyMessage) emptyMessage.style.display = "none"
    if (songsGrid) {
      songsGrid.style.display = "grid"
      songsGrid.innerHTML = playlist
        .map(
          (song) => `
          <div class="song-card">
            <div class="song-info">
              <h3>${song.name}</h3>
              <p>${song.artist}</p>
              <div class="chord-preview" onclick="viewSongChords('${song.name}')">${song.chords || "Click to view chords"}</div>
              <div class="song-meta">
                <span class="difficulty ${song.difficulty}">${song.difficulty}</span>
                <span class="rating">★ ${song.rating}</span>
              </div>
            </div>
            <div class="song-actions">
              <button class="btn-play" onclick="playSong('${song.name}')"><i class="fas fa-play"></i></button>
              <button class="btn-favorite active" onclick="removeFromPlaylist('${song.name}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        `,
        )
        .join("")
    }
  }
}

// Load favorite songs for dashboard
function loadFavoriteSongs() {
  const container = document.getElementById("favorite-songs")
  if (!container) return

  if (playlist.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-heart"></i>
        <p>No favorites yet</p>
        <a href="songs.html" class="btn-primary">Find Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = playlist
    .slice(0, 4)
    .map(
      (song) => `
      <div class="favorite-song-item" onclick="playSong('${song.name}')">
        <span class="song-name">${song.name}</span>
        <button class="play-btn-mini">
          <i class="fas fa-play"></i>
        </button>
      </div>
    `,
    )
    .join("")
}

// Filipino Songs Database
function simulateUGSearch(query) {
  query = query ? query.toLowerCase() : ""

  const songDatabase = [
    {
      id: 1,
      name: "Bulong",
      artist: "December Avenue",
      chords: "G - D - Em - C",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.8,
    },
    {
      id: 2,
      name: "Demonyo",
      artist: "Juan Karlos",
      chords: "Am - F - C - G",
      originalKey: "Am",
      difficulty: "intermediate",
      rating: 4.7,
    },
    {
      id: 3,
      name: "Binibini",
      artist: "Zack Tabudlo",
      chords: "C - G - Am - F",
      originalKey: "C",
      difficulty: "beginner",
      rating: 4.9,
    },
    {
      id: 4,
      name: "Mag Balik",
      artist: "Calilly",
      chords: "Em - C - G - D",
      originalKey: "Em",
      difficulty: "intermediate",
      rating: 4.6,
    },
    {
      id: 5,
      name: "Multo",
      artist: "Cup of Joe",
      chords: "Am - F - C - G",
      originalKey: "Am",
      difficulty: "intermediate",
      rating: 4.5,
    },
    {
      id: 6,
      name: "Kahit Maputi Na Ang Buhok Ko",
      artist: "Rey Valera",
      chords: "G - Em - C - D",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.9,
    },
    {
      id: 7,
      name: "Ang Huling El Bimbo",
      artist: "Eraserheads",
      chords: "D - A - Bm - G",
      originalKey: "D",
      difficulty: "intermediate",
      rating: 4.9,
    },
    {
      id: 8,
      name: "Torete",
      artist: "Moonstar88",
      chords: "G - Em - C - D",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.7,
    },
    {
      id: 9,
      name: "Ligaya",
      artist: "Eraserheads",
      chords: "A - E - F#m - D",
      originalKey: "A",
      difficulty: "intermediate",
      rating: 4.8,
    },
    {
      id: 10,
      name: "Harana",
      artist: "Parokya ni Edgar",
      chords: "G - D - Em - C",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.6,
    },
  ]

  if (!query) {
    return { results: songDatabase }
  }

  const results = songDatabase.filter(
    (song) => song.name.toLowerCase().includes(query) || song.artist.toLowerCase().includes(query),
  )

  return { results }
}

// Ultimate Guitar API functions
async function searchUltimateGuitar(query) {
  try {
    // First try to get songs from the admin API
    try {
      const response = await fetch('./api/admin/content.php')
      const adminData = await response.json()
      
      if (adminData.success && adminData.songs && adminData.songs.length > 0) {
        // Transform admin songs to match the expected format
        const adminSongs = adminData.songs.map((song, index) => ({
          id: song.id || (index + 100), // Use admin ID or generate one
          name: song.title,
          artist: song.artist,
          chords: "C - G - Am - F", // Default chord progression
          originalKey: "C", // Default key
          difficulty: song.difficulty || "beginner",
          rating: 4.5 // Default rating
        }))
        
        // Filter by query if provided
        const results = query ? 
          adminSongs.filter(song => 
            song.name.toLowerCase().includes(query.toLowerCase()) || 
            song.artist.toLowerCase().includes(query.toLowerCase())
          ) : adminSongs
        
        // Combine with simulated songs
        const simulatedData = simulateUGSearch(query)
        const combinedResults = [...results, ...simulatedData.results]
        
        // Remove duplicates based on name
        const uniqueSongs = Array.from(new Map(combinedResults.map(song => [song.name, song])).values())
        
        return { results: uniqueSongs }
      }
    } catch (apiError) {
      console.warn("Could not fetch songs from admin API, falling back to simulated data:", apiError)
    }
    
    // Fallback to simulated response with Filipino songs
    const data = simulateUGSearch(query)
    return data
  } catch (error) {
    console.error("Error searching Ultimate Guitar:", error)
    return { results: [] }
  }
}

// Load songs from Ultimate Guitar API with transposition
async function loadSongs(query = "") {
  const songsContainer = document.querySelector(".songs-grid")
  if (!songsContainer) return

  // Show loading state
  songsContainer.innerHTML = '<div class="loading">Loading songs...</div>'

  try {
    // First try to get songs from the actual API
    let apiUrl = 'api/songs/index.php';
    if (query) {
      apiUrl += `?search=${encodeURIComponent(query)}`;
    }
    
    const response = await fetch(apiUrl);
    const apiData = await response.json();
    
    if (apiData.success && apiData.data && apiData.data.length > 0) {
      // Use real API data if available
      renderSongs(apiData.data, songsContainer);
      return;
    }
    
    // Fallback to simulated data if API returns no results
    const data = await searchUltimateGuitar(query);
    
    if (data.results.length === 0) {
      songsContainer.innerHTML = '<div class="no-results">No songs found. Try a different search.</div>';
      return;
    }
    
    // Render songs with simulated data
    renderSongs(data.results, songsContainer);
  } catch (error) {
    console.error("Error loading songs:", error);
    // Fallback to simulated data if API fails
    const data = await searchUltimateGuitar(query);
    
    if (data.results.length === 0) {
      songsContainer.innerHTML = '<div class="no-results">No songs found. Try a different search.</div>';
      return;
    }
    
    renderSongs(data.results, songsContainer);
  }
}

// Render songs in the container
function renderSongs(songs, container) {
  container.innerHTML = songs
    .map((song) => {
      // Get song properties with fallbacks for different API formats
      const songName = song.name || song.title || "";
      const artistName = song.artist || song.artist_name || "Unknown Artist";
      const songDifficulty = song.difficulty || "intermediate";
      
      // Handle chords differently based on data source
      let chordString = "";
      let transposedChordString = "";
      
      if (song.chords) {
        // Format from simulated data
        const chordArray = song.chords.split(" - ");
        const transposedChords = transposeChordProgression(chordArray, currentTransposition);
        transposedChordString = transposedChords.join(" - ");
      } else if (song.content) {
        // Format from real API - extract first line of content as preview
        const contentLines = song.content.split('\n').filter(line => line.trim());
        transposedChordString = contentLines.length > 0 ? contentLines[0] : "No chords available";
      } else {
        transposedChordString = "No chords available";
      }
      
      // Check if song is in playlist
      const isInPlaylist = playlist.some((item) => item.name === songName || item.title === songName);
      
      // Calculate rating (use actual rating or generate one between 4.5-5.0)
      const rating = song.rating || (4.5 + Math.random() * 0.5).toFixed(1);

      return `
    <div class="song-card" data-id="${song.id}">
      <div class="song-info">
        <h3>${songName}</h3>
        <p>${artistName}</p>
        <div class="chord-preview" onclick="viewSongChords('${songName}')">${transposedChordString}</div>
        <div class="song-meta">
          <span class="difficulty ${songDifficulty.toLowerCase()}">${songDifficulty}</span>
          <span class="rating">★ ${rating}</span>
        </div>
      </div>
      <div class="song-actions">
        <button class="btn-play" onclick="playSong('${song.name}', '${song.artist}')"><i class="fas fa-play"></i></button>
        <button class="btn-favorite ${isInPlaylist ? "active" : ""}" onclick="toggleFavorite('${song.name}', '${song.artist}', '${song.chords}', '${song.difficulty}', ${song.rating})">
          <i class="fas fa-heart"></i>
        </button>
      </div>
    </div>
  `
    })
    .join("")
}

// Toggle favorite status
function toggleFavorite(songName, artist, chords, difficulty, rating) {
  const isInPlaylist = playlist.some((song) => song.name === songName)

  if (isInPlaylist) {
    removeFromPlaylist(songName)

    // Update button state
    const button = event.currentTarget
    button.classList.remove("active")
  } else {
    addToPlaylist(songName, artist, chords, difficulty, rating)

    // Update button state
    const button = event.currentTarget
    button.classList.add("active")
  }
}

// Load featured songs on homepage
async function loadFeaturedSongs() {
  const featuredContainer = document.querySelector(".features-grid")
  if (!featuredContainer) return

  // Get top rated songs
  const data = await searchUltimateGuitar("")
  const topSongs = data.results.sort((a, b) => b.rating - a.rating).slice(0, 4)

  // Update the first feature card if it exists
  const songFeatureCard = featuredContainer.querySelector(".feature-card:first-child")
  if (songFeatureCard) {
    songFeatureCard.innerHTML = `
      <i class="fas fa-music feature-icon"></i>
      <h3>Top Filipino Songs & Chords</h3>
      <div class="mini-songs">
        ${topSongs
          .map(
            (song) => `
          <div class="mini-song" onclick="window.location.href='songs.html'">
            <span class="mini-song-name">${song.name}</span>
            <span class="mini-song-artist">${song.artist}</span>
          </div>
        `,
          )
          .join("")}
      </div>
      <a href="songs.html" class="feature-link">Browse All Songs</a>
    `
  }
}

// Yousician API functions
async function getYousicianLessons(level = "all") {
  try {
    // Simulated response
    const data = simulateYousicianLessons(level)
    return data
  } catch (error) {
    console.error("Error fetching Yousician lessons:", error)
    return { lessons: [] }
  }
}

function simulateYousicianLessons(level) {
  const allLessons = [
    // Beginner lessons
    {
      id: 101,
      title: "Basic Chords",
      level: "beginner",
      duration: "15 min",
      description: "Learn your first guitar chords: G, C, D, Em, and Am",
      videoId: "beginner-chords",
    },
    {
      id: 102,
      title: "Strumming Patterns",
      level: "beginner",
      duration: "20 min",
      description: "Master basic down and up strumming techniques",
      videoId: "basic-strumming",
    },
    {
      id: 103,
      title: "Chord Transitions",
      level: "beginner",
      duration: "25 min",
      description: "Smooth transitions between basic chords",
      videoId: "chord-transitions",
    },
    {
      id: 104,
      title: "Reading Chord Charts",
      level: "beginner",
      duration: "10 min",
      description: "How to read and understand chord diagrams",
      videoId: "chord-charts",
    },

    // Intermediate lessons
    {
      id: 201,
      title: "Barre Chords",
      level: "intermediate",
      duration: "30 min",
      description: "Learn F major and other essential barre chords",
      videoId: "barre-chords",
    },
    {
      id: 202,
      title: "Fingerpicking",
      level: "intermediate",
      duration: "35 min",
      description: "Introduction to fingerstyle guitar techniques",
      videoId: "fingerpicking",
    },
    {
      id: 203,
      title: "Power Chords",
      level: "intermediate",
      duration: "25 min",
      description: "Rock and metal power chord fundamentals",
      videoId: "power-chords",
    },
    {
      id: 204,
      title: "Pentatonic Scales",
      level: "intermediate",
      duration: "40 min",
      description: "Learn the minor pentatonic scale patterns",
      videoId: "pentatonic-scales",
    },

    // Advanced lessons
    {
      id: 301,
      title: "Jazz Chords",
      level: "advanced",
      duration: "45 min",
      description: "Complex jazz chord voicings and progressions",
      videoId: "jazz-chords",
    },
    {
      id: 302,
      title: "Lead Guitar",
      level: "advanced",
      duration: "50 min",
      description: "Scales, solos, and lead guitar techniques",
      videoId: "lead-guitar",
    },
    {
      id: 303,
      title: "Advanced Fingerstyle",
      level: "advanced",
      duration: "40 min",
      description: "Complex fingerpicking patterns and arrangements",
      videoId: "advanced-fingerstyle",
    },
    {
      id: 304,
      title: "Music Theory for Guitar",
      level: "advanced",
      duration: "60 min",
      description: "Understanding scales, modes, and harmony",
      videoId: "music-theory",
    },
  ]

  if (level === "all") {
    return { lessons: allLessons }
  }

  return { lessons: allLessons.filter((lesson) => lesson.level === level) }
}

// Load lessons from Yousician API
async function loadLessons() {
  const beginnerContainer = document.querySelector(".category-section:nth-child(1) .lessons-grid")
  const intermediateContainer = document.querySelector(".category-section:nth-child(2) .lessons-grid")
  const advancedContainer = document.querySelector(".category-section:nth-child(3) .lessons-grid")

  if (!beginnerContainer || !intermediateContainer || !advancedContainer) return

  // Show loading state
  const loadingHTML = '<div class="loading">Loading lessons...</div>'
  beginnerContainer.innerHTML = loadingHTML
  intermediateContainer.innerHTML = loadingHTML
  advancedContainer.innerHTML = loadingHTML

  // Get lessons from API (simulated)
  const beginnerData = await getYousicianLessons("beginner")
  const intermediateData = await getYousicianLessons("intermediate")
  const advancedData = await getYousicianLessons("advanced")

  // Render beginner lessons
  beginnerContainer.innerHTML = beginnerData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")

  // Render intermediate lessons
  intermediateContainer.innerHTML = intermediateData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")

  // Render advanced lessons
  advancedContainer.innerHTML = advancedData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")
}

// Load chord charts
function loadChordCharts() {
  // This function would typically fetch chord data from an API
  // For now, we'll use the existing static content
  console.log("Chord charts loaded with audio playback functionality")
}

// View song chords with transposition support
async function viewSongChords(songName) {
  // Create modal for chord display
  const modal = document.createElement("div")
  modal.className = "chord-modal"
  
  // Show loading state
  modal.innerHTML = `
    <div class="chord-modal-content">
      <div class="chord-modal-header">
        <h2>${songName}</h2>
        <button class="close-modal" onclick="closeModal()">&times;</button>
      </div>
      <div class="chord-modal-body">
        <div class="loading">Loading chord data...</div>
      </div>
    </div>
  `
  
  // Add modal to body
  document.body.appendChild(modal)
  document.body.style.overflow = "hidden"
  
  // Add event listener to close when clicking outside
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal()
    }
  })
  
  try {
    // Get chord data from API or fallback
    const chordData = await getChordData(songName)
    
    // Store chord data in a global variable for transposition
    window.currentChordData = chordData
    
    // Update modal with chord data
    modal.innerHTML = `
      <div class="chord-modal-content">
        <div class="chord-modal-header">
          <h2>${songName}</h2>
          <div class="transpose-controls">
            <label for="modal-key-selector">Key:</label>
            <select id="modal-key-selector" onchange="transposeModalChords('${songName}')">
              ${notes.map((note) => `<option value="${note}" ${note === "G" ? "selected" : ""}>${note}</option>`).join("")}
            </select>
          </div>
          <button class="close-modal" onclick="closeModal()">&times;</button>
        </div>
        <div class="chord-modal-body">
          <div class="chord-sheet" id="chord-sheet-content">
            ${chordData.chordSheet}
          </div>
          <div class="chord-diagrams">
            <h3>Chords Used</h3>
            <div class="chord-diagram-grid" id="chord-diagram-grid">
              ${chordData.chordsUsed
                .map(
                  (chord) => `
                <div class="chord-item">
                  <div class="chord-name">${chord.name}</div>
                  <div class="chord-diagram">
                    <div class="fret-board">
                      <div class="string">${chord.diagram}</div>
                      <div class="fret-numbers">${chord.fingers}</div>
                    </div>
                  </div>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        </div>
        <div class="chord-modal-footer">
          <button class="btn-play-along" onclick="playAlong('${songName}')">
            <i class="fas fa-guitar"></i> Play Along
          </button>
          <button class="btn-print" onclick="printChords('${songName}')">
            <i class="fas fa-print"></i> Print
          </button>
        </div>
      </div>
    `
  } catch (error) {
    console.error("Error displaying chord data:", error)
    modal.innerHTML = `
      <div class="chord-modal-content">
        <div class="chord-modal-header">
          <h2>${songName}</h2>
          <button class="close-modal" onclick="closeModal()">&times;</button>
        </div>
        <div class="chord-modal-body">
          <div class="error">Sorry, we couldn't load chord data for this song.</div>
        </div>
      </div>
    `
  }
}

// Transpose chords in modal
function transposeModalChords(songName) {
  const keySelector = document.getElementById("modal-key-selector")
  const selectedKey = keySelector.value
  const originalKey = "G" // Default original key
  const semitones = notes.indexOf(selectedKey) - notes.indexOf(originalKey)

  // Use the stored chord data from the global variable
  const chordData = window.currentChordData
  if (!chordData) {
    console.error("No chord data available for transposition")
    return
  }

  // Transpose chord sheet content
  let transposedChordSheet = chordData.chordSheet
  chordData.chordsUsed.forEach((chord) => {
    const transposedChord = transposeChord(chord.name, semitones)
    const regex = new RegExp(`\\b${chord.name}\\b`, "g")
    transposedChordSheet = transposedChordSheet.replace(regex, transposedChord)
  })

  document.getElementById("chord-sheet-content").innerHTML = transposedChordSheet

  // Update chord diagrams
  const transposedChordsUsed = chordData.chordsUsed.map((chord) => ({
    ...chord,
    name: transposeChord(chord.name, semitones),
  }))

  document.getElementById("chord-diagram-grid").innerHTML = transposedChordsUsed
    .map(
      (chord) => `
    <div class="chord-item">
      <div class="chord-name">${chord.name}</div>
      <div class="chord-diagram">
        <div class="fret-board">
          <div class="string">${chord.diagram}</div>
          <div class="fret-numbers">${chord.fingers}</div>
        </div>
      </div>
    </div>
  `,
    )
    .join("")
}

// Close chord modal
function closeModal() {
  const modal = document.querySelector(".chord-modal")
  if (modal) {
    modal.remove()
    document.body.style.overflow = "auto"
  }
}

// Get chord data for Filipino songs
async function getChordData(songName) {
  try {
    // First try to get song data from the API
    const response = await fetch(`api/songs/index.php?search=${encodeURIComponent(songName)}`)
    const data = await response.json()
    
    if (data.success && data.data && data.data.length > 0) {
      // Use the first matching song from the API
      const song = data.data[0]
      
      // Format the chord sheet from the song content
      const formattedContent = formatSongContent(song.content)
      
      // Extract unique chords from the content
      const uniqueChords = extractChords(song.content)
      
      return {
        chordSheet: formattedContent,
        chordsUsed: uniqueChords.map(chord => ({
          name: chord,
          diagram: getChordDiagram(chord),
          fingers: getChordFingers(chord)
        }))
      }
    }
    
    // Fallback to the hardcoded database if API doesn't return results
    return getFallbackChordData(songName)
  } catch (error) {
    console.error("Error fetching chord data:", error)
    // Fallback to hardcoded database on error
    return getFallbackChordData(songName)
  }
}

// Format song content into a chord sheet
function formatSongContent(content) {
  if (!content) return "<p>No chord data available</p>"
  
  // Split content into sections (intro, verse, chorus, etc.)
  const lines = content.split('\n')
  let formattedContent = ''
  let currentSection = ''
  
  lines.forEach(line => {
    const trimmedLine = line.trim()
    
    // Check if this is a section header
    if (trimmedLine.toLowerCase().includes('intro') || 
        trimmedLine.toLowerCase().includes('verse') || 
        trimmedLine.toLowerCase().includes('chorus') || 
        trimmedLine.toLowerCase().includes('bridge')) {
      
      // Close previous section if exists
      if (currentSection) {
        formattedContent += '</pre>\n'
      }
      
      // Start new section
      formattedContent += `<h3>${trimmedLine}:</h3>\n<pre>\n`
      currentSection = trimmedLine
    } else if (trimmedLine) {
      // Add content line
      formattedContent += `${line}\n`
    }
  })
  
  // Close the last section
  if (currentSection) {
    formattedContent += '</pre>'
  }
  
  return formattedContent
}

// Extract unique chords from song content
function extractChords(content) {
  if (!content) return []
  
  // Common chord patterns
  const chordRegex = /\b([A-G][#b]?(?:maj|min|m|sus|aug|dim|\d)?(?:\/[A-G][#b]?)?)\b/g
  const matches = content.match(chordRegex) || []
  
  // Get unique chords
  return [...new Set(matches)]
}

// Get chord diagram representation
function getChordDiagram(chordName) {
  // Default diagrams for common chords
  const diagrams = {
    "G": "●○○○○●",
    "D": "××○●●○",
    "Em": "○●●○○○",
    "C": "○●○○●○",
    "Am": "○○●●○○",
    "F": "●●●○●○",
    "A": "○○●●●○",
    "E": "○●●○○○",
    "Dm": "××○●●●",
    "G7": "●○○○○○",
    "C7": "○●○●●○",
    "D7": "××○●○○",
    "A7": "○○●○●○",
    "E7": "○●○●○○",
    "B7": "×●○●○●"
  }
  
  return diagrams[chordName] || "○○○○○○" // Default empty diagram if not found
}

// Get chord finger positions
function getChordFingers(chordName) {
  // Default finger positions for common chords
  const fingers = {
    "G": "3 2 0 0 0 3",
    "D": "x x 0 2 3 2",
    "Em": "0 2 2 0 0 0",
    "C": "x 3 2 0 1 0",
    "Am": "0 0 2 2 1 0",
    "F": "1 3 3 2 1 1",
    "A": "0 0 2 2 2 0",
    "E": "0 2 2 1 0 0",
    "Dm": "x x 0 2 3 1",
    "G7": "3 2 0 0 0 1",
    "C7": "0 3 2 3 1 0",
    "D7": "x x 0 2 1 2",
    "A7": "0 0 2 0 2 0",
    "E7": "0 2 0 1 0 0",
    "B7": "x 2 1 2 0 2"
  }
  
  return fingers[chordName] || "0 0 0 0 0 0" // Default if not found
}

// Fallback to hardcoded chord database
function getFallbackChordData(songName) {
  // Filipino songs chord database
  const chordDatabase = {
    Bulong: {
      chordSheet: `
        <h3>Intro:</h3>
        <pre>G - D - Em - C</pre>
        
        <h3>Verse:</h3>
        <pre>
G                    D
Nakaupo sa sulok ng kwarto
Em                   C
Nag-iisip kung paano sasabihin
G                    D
Ang mga salitang nakatago
Em              C
Sa puso kong hindi mapakali
        </pre>
        
        <h3>Chorus:</h3>
        <pre>
Em              C
Bulong sa hangin
G                D
Ang aking damdamin
Em              C
Sana'y marinig mo
G               D
Kahit malayo ka
        </pre>
      `,
      chordsUsed: [
        { name: "G", diagram: "●○○○○●", fingers: "3 2 0 0 0 3" },
        { name: "D", diagram: "××○●●○", fingers: "x x 0 2 3 2" },
        { name: "Em", diagram: "○●●○○○", fingers: "0 2 2 0 0 0" },
        { name: "C", diagram: "○●○○●○", fingers: "x 3 2 0 1 0" },
      ],
    },
    Demonyo: {
      chordSheet: `
        <h3>Intro:</h3>
        <pre>Am - F - C - G</pre>
        
        <h3>Verse:</h3>
        <pre>
Am              F
Hindi ko alam kung bakit
C                    G
Ganito ang naging takbo ng buhay
Am              F
Akala ko'y magiging masaya
C           G
Pero bakit ganito
        </pre>
        
        <h3>Chorus:</h3>
        <pre>
F           C
Demonyo sa isip ko
G                Am
Bumubulong ng masasamang bagay
F           C
Demonyo sa puso ko
G              Am
Nagdudulot ng sakit
        </pre>
      `,
      chordsUsed: [
        { name: "Am", diagram: "○●●○○○", fingers: "x 0 2 2 1 0" },
        { name: "F", diagram: "●●●●●●", fingers: "1 3 3 2 1 1" },
        { name: "C", diagram: "○●○○●○", fingers: "x 3 2 0 1 0" },
        { name: "G", diagram: "●○○○○●", fingers: "3 2 0 0 0 3" },
      ],
    },
    Binibini: {
      chordSheet: `
        <h3>Intro:</h3>
        <pre>C - G - Am - F</pre>
        
        <h3>Verse:</h3>
        <pre>
C                G
Binibini, ikaw ba'y handang sumama
Am               F
Sa isang lugar na walang iba
C                G
Kundi ikaw at ako lamang
Am          F
Magkasama sa walang hanggan
        </pre>
        
        <h3>Chorus:</h3>
        <pre>
F           C
Binibini, mahal kita
G                Am
Hindi mo ba nararamdaman
F           C
Ang puso kong umaawit
G           Am
Para sa'yo lamang
        </pre>
      `,
      chordsUsed: [
        { name: "Am", diagram: "○●●○○○", fingers: "x 0 2 2 1 0" },
        { name: "F", diagram: "●●●●●●", fingers: "1 3 3 2 1 1" },
        { name: "C", diagram: "○●○○●○", fingers: "x 3 2 0 1 0" },
        { name: "G", diagram: "●○○○○●", fingers: "3 2 0 0 0 3" },
      ],
    },
  }

  return (
    chordDatabase[songName] || {
      chordSheet: `<p>Chord sheet for "${songName}" not available yet.</p>`,
      chordsUsed: [],
    }
  )
}

// Play song function has been moved to line ~1573
// Removing duplicate function declaration to fix syntax errors

// Start lesson and Continue lesson functions have been moved to line ~1576
// Removing duplicate function declarations to fix syntax errors

// Start practice session function
function startPracticeSession() {
  showNotification("Practice session started! Your time will be tracked automatically.")

  // Mark practice session start
  userData.lastPracticeSession = new Date().toISOString()
  saveUserData()

  // Navigate to songs or lessons
  window.location.href = "songs.html"
}

// Open metronome function
function openMetronome() {
  showNotification("Metronome feature coming soon!")
}

// Play along function has been moved to line ~1596
// Removing duplicate function declaration to fix syntax errors

// Print chords function
function printChords(songName) {
  window.print();
}

// Search functionality
function setupSearch() {
  const searchInput = document.getElementById("song-search");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      const query = event.target.value;
      if (query.length > 2 || query.length === 0) {
        loadSongs(query);
      }
    });
  }
}

function searchSongs() {
  const searchInput = document.getElementById("song-search");
  if (searchInput) {
    const query = searchInput.value;
    loadSongs(query);
  }
}

// Transposition controls
function setupTransposition() {
  const keySelector = document.getElementById("key-selector");
  if (keySelector) {
    keySelector.addEventListener("change", (event) => {
      const selectedKey = event.target.value;
      const originalKey = "G"; // Default original key
      currentTransposition = notes.indexOf(selectedKey) - notes.indexOf(originalKey);
      loadSongs(); // Reload songs with new transposition
    });
  }
}

// Notification system
function showNotification(message, type = "info") {
  // Remove existing notification
  const existingNotification = document.querySelector(".notification");
  if (existingNotification) {
    existingNotification.remove();
  }

  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;

  // Add to page
  document.body.appendChild(notification);

  // Show notification
  setTimeout(() => {
    notification.classList.add("show");
  }, 100);

  // Hide notification after 3 seconds
  setTimeout(() => {
    notification.classList.remove("show");
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 300);
  }, 3000);
}

// User menu toggle for dashboard pages
function toggleUserMenu() {
  const dropdown = document.getElementById('userDropdown');
  if (dropdown) {
    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
  }
}

// Hide dropdown when clicking outside
document.addEventListener('click', function(event) {
  const userMenu = document.querySelector('.user-menu');
  const dropdown = document.getElementById('userDropdown');
  if (dropdown && !userMenu.contains(event.target)) {
    dropdown.style.display = 'none';
  }
});

// Logout function for dashboard
function logout() {
  localStorage.removeItem('chordify-logged-in');
  localStorage.removeItem('chordify-user');
  localStorage.removeItem('chordify-user-data');
  localStorage.removeItem('chordify-playlist');
  window.location.href = 'login.html';
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  initializeUserData();
  updateStatsDisplay();
});
    })
  }, (30000) // Update every 30 seconds
}

// Admin dashboard removed

// User Authentication State
const isLoggedIn = localStorage.getItem("chordify-logged-in") === "true"
const currentUser = JSON.parse(localStorage.getItem("chordify-user")) || null

// Initialize page based on login status
document.addEventListener("DOMContentLoaded", () => {
  // Check if we're on the main index page and redirect accordingly
  if (window.location.pathname === "/" || window.location.pathname.includes("index.html")) {
    if (isLoggedIn) {
      window.location.href = "dashboard.html"
    } else {
      window.location.href = "browse.html"
    }
  }

  // Initialize dashboard if logged in
  if (window.location.pathname.includes("dashboard.html")) {
    initializeDashboard()
  }

  // Initialize browse page
  if (window.location.pathname.includes("browse.html")) {
    initializeBrowsePage()
  }

  // Admin page initialization removed
})

// Dashboard Functions
function initializeDashboard() {
  if (!isLoggedIn) {
    window.location.href = "browse.html"
    return
  }

  loadUserData()
  loadRecentSongs()
  loadFavoriteSongs()
  updateDashboardStats()
}

function loadUserData() {
  if (currentUser) {
    document.getElementById("username").textContent = currentUser.username
    document.getElementById("user-display-name").textContent = currentUser.firstName || currentUser.username
  }
}

function loadRecentSongs() {
  const recentSongs = JSON.parse(localStorage.getItem("chordify-recent-songs")) || []
  const container = document.getElementById("recent-songs")

  if (!container) return

  if (recentSongs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-music"></i>
        <p>No recent songs yet</p>
        <a href="songs.html" class="btn-primary">Browse Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = recentSongs
    .slice(0, 3)
    .map(
      (song) => `
    <div class="recent-song-item" onclick="playSong('${song.name}')">
      <div class="song-thumbnail">
        <i class="fas fa-music"></i>
      </div>
      <div class="song-details">
        <h4>${song.name}</h4>
        <p>${song.artist}</p>
        <span class="last-played">2 hours ago</span>
      </div>
      <button class="play-btn-small">
        <i class="fas fa-play"></i>
      </button>
    </div>
  `,
    )
    .join("")
}

function loadFavoriteSongs() {
  const container = document.getElementById("favorite-songs")
  if (!container) return

  if (playlist.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-heart"></i>
        <p>No favorites yet</p>
        <a href="songs.html" class="btn-primary">Find Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = playlist
    .slice(0, 4)
    .map(
      (song) => `
    <div class="favorite-song-item" onclick="playSong('${song}')">
      <span class="song-name">${song}</span>
      <button class="play-btn-mini">
        <i class="fas fa-play"></i>
      </button>
    </div>
  `,
    )
    .join("")
}

function updateDashboardStats() {
  // Simulate user progress data
  const stats = {
    songsLearned: Math.floor(Math.random() * 50) + 10,
    practiceTime: Math.floor(Math.random() * 20) + 5,
    achievements: Math.floor(Math.random() * 15) + 3,
  }

  document.getElementById("songs-learned").textContent = stats.songsLearned
  document.getElementById("practice-time").textContent = `${stats.practiceTime}h`
  document.getElementById("achievements").textContent = stats.achievements
}

function continueLesson(lessonId) {
  showNotification("Continuing lesson...")
  startLesson(lessonId)
}

// startPracticeSession function has been moved to line ~1579
// Removing duplicate function declaration to fix syntax errors

// openMetronome function has been moved to line ~1591
// Removing duplicate function declaration to fix syntax errors

function toggleUserMenu() {
  const dropdown = document.getElementById("userDropdown")
  if (dropdown) {
    dropdown.classList.toggle("show")
  }
}

function logout() {
  localStorage.removeItem("chordify-logged-in")
  localStorage.removeItem("chordify-user")
  showNotification("Logged out successfully")
  window.location.href = "browse.html"
}

// Browse Page Functions
function initializeBrowsePage() {
  loadFeaturedContent()
}

function loadFeaturedContent() {
  // This would typically load featured content from APIs
  console.log("Loading featured content for browse page")
}

// Admin Page Functions
function initializeAdminPage() {
  // No dashboard to load
  loadUsersTable()
  setupAdminEventListeners()
}

// Admin dashboard functionality removed

function loadUsersTable() {
  const tableBody = document.getElementById("users-table-body")
  if (!tableBody) return

  // Simulate user data
  const users = [
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      status: "Active",
      plan: "Premium",
      joined: "2024-01-15",
    },
    {
      id: 2,
      name: "Maria Santos",
      email: "maria@example.com",
      status: "Active",
      plan: "Free",
      joined: "2024-02-20",
    },
    {
      id: 3,
      name: "Carlos Rodriguez",
      email: "carlos@example.com",
      status: "Inactive",
      plan: "Premium",
      joined: "2024-01-08",
    },
  ]

  tableBody.innerHTML = users
    .map(
      (user) => `
    <tr>
      <td>
        <div class="user-info">
          <img src="/placeholder.svg?height=32&width=32" alt="${user.name}" class="user-avatar-small">
          <span>${user.name}</span>
        </div>
      </td>
      <td>${user.email}</td>
      <td>
        <span class="status-badge ${user.status.toLowerCase()}">${user.status}</span>
      </td>
      <td>
        <span class="plan-badge ${user.plan.toLowerCase()}">${user.plan}</span>
      </td>
      <td>${user.joined}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-action edit" onclick="editUser(${user.id})">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-action delete" onclick="deleteUser(${user.id})">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `,
    )
    .join("")
}

function setupAdminEventListeners() {
  // Close user dropdown when clicking outside
  document.addEventListener("click", (e) => {
    const userMenu = document.querySelector(".user-menu")
    const dropdown = document.getElementById("userDropdown")

    if (userMenu && dropdown && !userMenu.contains(e.target)) {
      dropdown.classList.remove("show")
    }
  })
}

function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll(".admin-section").forEach((section) => {
    section.classList.remove("active")
  })

  // Remove active class from all nav items
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active")
  })

  // Show selected section
  const section = document.getElementById(`${sectionName}-section`)
  if (section) {
    section.classList.add("active")
  }

  // Add active class to clicked nav item
  const navItem = document.querySelector(`[onclick="showSection('${sectionName}')"]`)
  if (navItem) {
    navItem.classList.add("active")
  }

  // Update section title
  const titles = {
    dashboard: "Dashboard Overview",
    users: "User Management",
    content: "Content Management",
    analytics: "Analytics & Insights",
    settings: "System Settings",
    reports: "Reports & Export",
  }

  const titleElement = document.getElementById("section-title")
  if (titleElement) {
    titleElement.textContent = titles[sectionName] || "Admin Panel"
  }
}

function refreshActivity() {
  showNotification("Refreshing activity feed...")
  // Simulate refreshing activity data
}

function exportUsers() {
  showNotification("Exporting user data...")
  // Simulate export functionality
}

function addUser() {
  showNotification("Opening add user form...")
  // Could open a modal or redirect to add user page
}

function editUser(userId) {
  showNotification(`Editing user ${userId}...`)
  // Could open edit modal
}

function deleteUser(userId) {
  if (confirm("Are you sure you want to delete this user?")) {
    showNotification(`User ${userId} deleted`)
    // Remove from table and update backend
  }
}

function addContent() {
  showNotification("Opening add content form...")
  // Could open content creation modal
}

function showContentTab(tabName) {
  // Hide all content tabs
  document.querySelectorAll(".content-tab").forEach((tab) => {
    tab.classList.remove("active")
  })

  // Remove active class from all tab buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active")
  })

  // Show selected tab
  const tab = document.getElementById(`${tabName}-tab`)
  if (tab) {
    tab.classList.add("active")
  }

  // Add active class to clicked button
  const button = document.querySelector(`[onclick="showContentTab('${tabName}')"]`)
  if (button) {
    button.classList.add("active")
  }
}

function generateReport(reportType) {
  showNotification(`Generating ${reportType} report...`)
  // Simulate report generation
  setTimeout(() => {
    showNotification(`${reportType} report generated successfully!`)
  }, 2000)
}

// Enhanced form handling for login/signup
function handleLoginForm(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const email = formData.get("email")
  const password = formData.get("password")

  // Simulate login validation
  if (email && password) {
    const user = {
      id: 1,
      username: email.split("@")[0],
      email: email,
      firstName: "John",
      lastName: "Doe",
      privacyAccepted: true,
      loginTimestamp: new Date().toISOString(),
    }

    localStorage.setItem("chordify-logged-in", "true")
    localStorage.setItem("chordify-user", JSON.stringify(user))

    showNotification("Login successful!")
    window.location.href = "dashboard.html"
  } else {
    showNotification("Please fill in all fields")
  }
}

function handleSignupForm(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const username = formData.get("username")
  const email = formData.get("email")
  const firstName = formData.get("firstName")
  const lastName = formData.get("lastName")
  const password = formData.get("password")
  const acceptTerms = formData.get("acceptTerms")

  if (!acceptTerms) {
    showNotification("Please accept the Terms of Service and Privacy Policy")
    return
  }

  if (username && email && firstName && lastName && password) {
    const user = {
      id: Date.now(),
      username: username,
      email: email,
      firstName: firstName,
      lastName: lastName,
      privacyAccepted: true,
      termsAccepted: true,
      signupTimestamp: new Date().toISOString(),
    }

    localStorage.setItem("chordify-logged-in", "true")
    localStorage.setItem("chordify-user", JSON.stringify(user))

    showNotification("Account created successfully!")
    window.location.href = "dashboard.html"
  } else {
    showNotification("Please fill in all fields")
  }
}

// Update existing form handlers
document.addEventListener("DOMContentLoaded", () => {
  // Override existing form handlers
  const forms = document.querySelectorAll("form")
  forms.forEach((form) => {
    // eslint-disable-next-line no-unused-vars
    function handleFormSubmit(event) {
      event.preventDefault()
    }
    form.removeEventListener("submit", handleFormSubmit) // Remove old handler

    if (window.location.pathname.includes("login.html")) {
      form.addEventListener("submit", handleLoginForm)
    } else if (window.location.pathname.includes("signup.html")) {
      form.addEventListener("submit", handleSignupForm)
    }
  })
})

// Add recent song to history when playing
function addToRecentSongs(songName, artist = "Unknown Artist") {
  let recentSongs = JSON.parse(localStorage.getItem("chordify-recent-songs")) || []

  // Remove if already exists
  recentSongs = recentSongs.filter((song) => song.name !== songName)

  // Add to beginning
  recentSongs.unshift({
    name: songName,
    artist: artist,
    playedAt: new Date().toISOString(),
  })

  // Keep only last 10
  recentSongs = recentSongs.slice(0, 10)

  localStorage.setItem("chordify-recent-songs", JSON.stringify(recentSongs))
}

// Override playSong to add to recent songs
if (typeof playSong !== 'undefined') {
  const originalPlaySong = playSong;
  playSong = (songName) => {
    addToRecentSongs(songName);
    originalPlaySong(songName);
  };
}

// Browse Songs Functionality
let currentPage = 1;
let currentFilters = {
  genre: "",
  difficulty: "",
  artist: "",
  sort: "popular",
};
let currentView = "grid";

function searchBrowseSongs() {
  const query = document.getElementById("browse-search").value;
  loadBrowseSongs(query);
}

function applyFilters() {
  currentFilters = {
    genre: document.getElementById("genre-filter")?.value || "",
    difficulty: document.getElementById("difficulty-filter")?.value || "",
    artist: document.getElementById("artist-filter")?.value || "",
    sort: document.getElementById("sort-filter")?.value || "popular",
  }
  currentPage = 1
  loadBrowseSongs()
}

function setView(view) {
  currentView = view
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  document.querySelector(`[data-view="${view}"]`).classList.add("active")

  const grid = document.getElementById("browse-songs-grid")
  if (grid) {
    grid.className = view === "list" ? "songs-list" : "songs-grid"
  }
}

function changePage(direction) {
  const newPage = currentPage + direction
  if (newPage >= 1) {
    currentPage = newPage
    loadBrowseSongs()
    updatePagination()
  }
}

function loadBrowseSongs(query = "") {
  const container = document.getElementById("browse-songs-grid")
  if (!container) return

  container.innerHTML = '<div class="loading">Loading songs...</div>'

  // Simulate API call with filters
  setTimeout(() => {
    const songs = getFilteredSongs(query)
    renderBrowseSongs(songs)
    updatePagination()
  }, 500)
}

function getFilteredSongs(query = "") {
  const allSongs = [
    {
      id: 1,
      name: "Bulong",
      artist: "December Avenue",
      genre: "ballad",
      difficulty: "beginner",
      rating: 4.8,
      chords: "G - D - Em - C",
      key: "G Major",
    },
    {
      id: 2,
      name: "Demonyo",
      artist: "Juan Karlos",
      genre: "rock",
      difficulty: "intermediate",
      rating: 4.7,
      chords: "Am - F - C - G",
      key: "A Minor",
    },
    {
      id: 3,
      name: "Binibini",
      artist: "Zack Tabudlo",
      genre: "pop",
      difficulty: "beginner",
      rating: 4.9,
      chords: "C - G - Am - F",
      key: "C Major",
    },
    {
      id: 4,
      name: "Mag Balik",
      artist: "Calilly",
      genre: "ballad",
      difficulty: "intermediate",
      rating: 4.6,
      chords: "Em - C - G - D",
      key: "E Minor",
    },
    {
      id: 5,
      name: "Multo",
      artist: "Cup of Joe",
      genre: "indie",
      difficulty: "intermediate",
      rating: 4.5,
      chords: "Am - F - C - G",
      key: "A Minor",
    },
  ]

  let filtered = allSongs

  // Apply search query
  if (query) {
    filtered = filtered.filter(
      (song) =>
        song.name.toLowerCase().includes(query.toLowerCase()) ||
        song.artist.toLowerCase().includes(query.toLowerCase()),
    )
  }

  // Apply filters
  if (currentFilters.genre) {
    filtered = filtered.filter((song) => song.genre === currentFilters.genre)
  }
  if (currentFilters.difficulty) {
    filtered = filtered.filter((song) => song.difficulty === currentFilters.difficulty)
  }
  if (currentFilters.artist) {
    const artistMap = {
      "december-avenue": "December Avenue",
      "juan-karlos": "Juan Karlos",
      "zack-tabudlo": "Zack Tabudlo",
    }
    filtered = filtered.filter((song) => song.artist === artistMap[currentFilters.artist])
  }

  // Apply sorting
  switch (currentFilters.sort) {
    case "newest":
      filtered.sort((a, b) => b.id - a.id)
      break
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating)
      break
    case "alphabetical":
      filtered.sort((a, b) => a.name.localeCompare(b.name))
      break
    default: // popular
      filtered.sort((a, b) => b.rating - a.rating)
  }

  return filtered
}

function renderBrowseSongs(songs) {
  const container = document.getElementById("browse-songs-grid")
  if (!container) return

  if (songs.length === 0) {
    container.innerHTML = '<div class="no-results">No songs found matching your criteria.</div>'
    return
  }

  container.innerHTML = songs
    .map(
      (song) => `
    <div class="song-card browse-song-card" onclick="openSongPreview(${song.id})">
      <div class="song-info">
        <h3>${song.name}</h3>
        <p>${song.artist}</p>
        <div class="chord-preview">${song.chords}</div>
        <div class="song-meta">
          <span class="difficulty ${song.difficulty}">${song.difficulty}</span>
          <span class="rating">★ ${song.rating}</span>
        </div>
      </div>
      <div class="song-actions">
        <button class="btn-preview" onclick="event.stopPropagation(); openSongPreview(${song.id})">
          <i class="fas fa-eye"></i>
        </button>
      </div>
    </div>
  `,
    )
    .join("")
}

function updatePagination() {
  const pageNumbers = document.getElementById("page-numbers")
  if (!pageNumbers) return

  const totalPages = 5 // Simulate total pages
  let paginationHTML = ""

  for (let i = 1; i <= totalPages; i++) {
    paginationHTML += `
      <button class="page-number ${i === currentPage ? "active" : ""}" 
              onclick="goToPage(${i})">${i}</button>
    `
  }

  pageNumbers.innerHTML = paginationHTML
}

function goToPage(page) {
  currentPage = page
  loadBrowseSongs()
  updatePagination()
}

// Song Preview Modal
function openSongPreview(songId) {
  const songs = getFilteredSongs()
  const song = songs.find((s) => s.id === songId)
  if (!song) return

  document.getElementById("preview-song-title").textContent = song.name
  document.getElementById("preview-artist").textContent = song.artist
  document.getElementById("preview-difficulty").textContent = song.difficulty
  document.getElementById("preview-key").textContent = song.key
  document.getElementById("preview-chords").textContent = song.chords

  document.getElementById("song-preview-modal").style.display = "flex"
  document.body.style.overflow = "hidden"
}

function closeSongPreview() {
  document.getElementById("song-preview-modal").style.display = "none"
  document.body.style.overflow = "auto"
}

function previewPlay() {
  showNotification("Preview playing... Sign up for full access!")
}

function viewFullChords() {
  showNotification("Sign up to view full chord sheets!")
}

// Browse Lessons Functionality
function selectSkillLevel(level) {
  document.querySelectorAll(".skill-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  document.querySelector(`[data-level="${level}"]`).classList.add("active")
  loadBrowseLessons(level)
}

function loadBrowseLessons(level = "all") {
  const container = document.getElementById("lessons-categories")
  if (!container) return

  const lessons = getBrowseLessons(level)
  renderBrowseLessons(lessons)
}

function getBrowseLessons(level) {
  const allLessons = [
    {
      id: 101,
      title: "Basic Chords",
      level: "beginner",
      duration: "15 min",
      description: "Learn your first guitar chords",
      topics: ["G Major", "C Major", "D Major", "E Minor", "A Minor"],
    },
    {
      id: 102,
      title: "Strumming Patterns",
      level: "beginner",
      duration: "20 min",
      description: "Master basic strumming techniques",
      topics: ["Down strums", "Up strums", "Rhythm patterns", "Timing"],
    },
    {
      id: 201,
      title: "Barre Chords",
      level: "intermediate",
      duration: "30 min",
      description: "Learn essential barre chord shapes",
      topics: ["F Major barre", "B Minor barre", "Moveable shapes", "Finger strength"],
    },
    {
      id: 301,
      title: "Jazz Chords",
      level: "advanced",
      duration: "45 min",
      description: "Complex jazz chord voicings",
      topics: ["7th chords", "9th chords", "Voice leading", "Substitutions"],
    },
  ]

  if (level === "all") {
    return allLessons
  }
  return allLessons.filter((lesson) => lesson.level === level)
}

function renderBrowseLessons(lessons) {
  const container = document.getElementById("lessons-categories")
  if (!container) return

  const groupedLessons = {
    beginner: lessons.filter((l) => l.level === "beginner"),
    intermediate: lessons.filter((l) => l.level === "intermediate"),
    advanced: lessons.filter((l) => l.level === "advanced"),
  }

  let html = ""

  Object.entries(groupedLessons).forEach(([level, levelLessons]) => {
    if (levelLessons.length === 0) return

    const levelIcon = {
      beginner: "fas fa-seedling",
      intermediate: "fas fa-tree",
      advanced: "fas fa-crown",
    }

    html += `
      <div class="category-section">
        <h2><i class="${levelIcon[level]}"></i> ${level.charAt(0).toUpperCase() + level.slice(1)} Lessons</h2>
        <div class="lessons-grid">
          ${levelLessons
            .map(
              (lesson) => `
            <div class="lesson-card" onclick="openLessonPreview(${lesson.id})">
              <h3>${lesson.title}</h3>
              <p>${lesson.description}</p>
              <div class="lesson-duration">
                <i class="fas fa-clock"></i> ${lesson.duration}
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `
  })

  container.innerHTML = html
}

function openLessonPreview(lessonId) {
  const lessons = getBrowseLessons("all")
  const lesson = lessons.find((l) => l.id === lessonId)
  if (!lesson) return

  document.getElementById("preview-lesson-title").textContent = lesson.title
  document.getElementById("preview-lesson-level").textContent = lesson.level
  document.getElementById("preview-lesson-duration").textContent = lesson.duration
  document.getElementById("preview-lesson-description").textContent = lesson.description

  const topicsList = document.getElementById("preview-lesson-topics")
  topicsList.innerHTML = lesson.topics.map((topic) => `<li>${topic}</li>`).join("")

  document.getElementById("lesson-preview-modal").style.display = "flex"
  document.body.style.overflow = "hidden"
}

function closeLessonPreview() {
  document.getElementById("lesson-preview-modal").style.display = "none"
  document.body.style.overflow = "auto"
}

// Forgot Password Functionality
function handleForgotPassword(event) {
  event.preventDefault()

  const email = event.target.email.value
  if (!email) {
    showNotification("Please enter your email address")
    return
  }

  // Simulate sending reset email
  showNotification("Sending reset instructions...")

  setTimeout(() => {
    document.querySelector(".auth-form").style.display = "none"
    document.querySelector(".form-footer").style.display = "none"
    document.getElementById("success-message").style.display = "block"
  }, 1500)
}

function resendEmail() {
  showNotification("Resending reset instructions...")
  setTimeout(() => {
    showNotification("Reset instructions sent again!")
  }, 1000)
}

// Reset Password Functionality
function handleResetPassword(event) {
  event.preventDefault()

  const newPassword = event.target.newPassword.value
  const confirmPassword = event.target.confirmPassword.value

  if (newPassword !== confirmPassword) {
    showNotification("Passwords do not match")
    return
  }

  if (!validatePassword(newPassword)) {
    showNotification("Password does not meet requirements")
    return
  }

  showNotification("Password reset successfully!")
  setTimeout(() => {
    window.location.href = "login.html"
  }, 1500)
}

function validatePassword(password) {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
  }

  // Update UI indicators
  Object.entries(requirements).forEach(([req, valid]) => {
    const element = document.getElementById(`req-${req}`)
    if (element) {
      element.classList.toggle("valid", valid)
      const icon = element.querySelector("i")
      if (icon) {
        icon.className = valid ? "fas fa-check" : "fas fa-times"
      }
    }
  })

  // Enable/disable submit button
  const submitBtn = document.getElementById("reset-submit")
  const allValid = Object.values(requirements).every(Boolean)
  if (submitBtn) {
    submitBtn.disabled = !allValid
  }

  return allValid
}

// Terms and Privacy Checkbox Validation
function validateSignupForm() {
  const termsCheckbox = document.getElementById("terms-checkbox")
  const submitBtn = document.getElementById("signup-submit")

  if (termsCheckbox && submitBtn) {
    submitBtn.disabled = !termsCheckbox.checked
  }
}

// Initialize page-specific functionality
document.addEventListener("DOMContentLoaded", () => {
  // Initialize browse songs page
  if (window.location.pathname.includes("browse-songs.html")) {
    loadBrowseSongs()
  }

  // Initialize browse lessons page
  if (window.location.pathname.includes("browse-lessons.html")) {
    loadBrowseLessons()
  }

  // Initialize forgot password page
  if (window.location.pathname.includes("forgot-password.html")) {
    const form = document.getElementById("forgot-password-form")
    if (form) {
      form.addEventListener("submit", handleForgotPassword)
    }
  }

  // Initialize reset password page
  if (window.location.pathname.includes("reset-password.html")) {
    const form = document.getElementById("reset-password-form")
    const newPasswordInput = document.getElementById("new-password")

    if (form) {
      form.addEventListener("submit", handleResetPassword)
    }

    if (newPasswordInput) {
      newPasswordInput.addEventListener("input", (e) => {
        validatePassword(e.target.value)
      })
    }
  }

  // Initialize signup form validation
  if (window.location.pathname.includes("signup.html")) {
    const termsCheckbox = document.getElementById("terms-checkbox")
    if (termsCheckbox) {
      termsCheckbox.addEventListener("change", validateSignupForm)
      validateSignupForm() // Initial check
    }
  }

  // Close modals when clicking outside
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("song-preview-modal") || e.target.classList.contains("lesson-preview-modal")) {
      e.target.style.display = "none"
      document.body.style.overflow = "auto"
    }
  })
})

// Enhanced form handlers with privacy compliance
function handleLoginForm(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const email = formData.get("email")
  const password = formData.get("password")

  if (email && password) {
    const user = {
      id: 1,
      username: email.split("@")[0],
      email: email,
      firstName: "John",
      lastName: "Doe",
      privacyAccepted: true,
      loginTimestamp: new Date().toISOString(),
    }

    localStorage.setItem("chordify-logged-in", "true")
    localStorage.setItem("chordify-user", JSON.stringify(user))

    showNotification("Login successful!")
    window.location.href = "dashboard.html"
  } else {
    showNotification("Please fill in all fields")
  }
}

function handleSignupForm(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const username = formData.get("username")
  const email = formData.get("email")
  const firstName = formData.get("firstName")
  const lastName = formData.get("lastName")
  const password = formData.get("password")
  const acceptTerms = formData.get("acceptTerms")

  if (!acceptTerms) {
    showNotification("Please accept the Terms of Service and Privacy Policy")
    return
  }

  if (username && email && firstName && lastName && password) {
    const user = {
      id: Date.now(),
      username: username,
      email: email,
      firstName: firstName,
      lastName: lastName,
      privacyAccepted: true,
      termsAccepted: true,
      signupTimestamp: new Date().toISOString(),
    }

    localStorage.setItem("chordify-logged-in", "true")
    localStorage.setItem("chordify-user", JSON.stringify(user))

    showNotification("Account created successfully!")
    window.location.href = "dashboard.html"
  } else {
    showNotificat// Toggle password visibility
function togglePassword(inputId) {
  const passwordInput = document.getElementById(inputId)
  const icon = event.currentTarget.querySelector("i")

  if (passwordInput.type === "password") {
    passwordInput.type = "text"
    icon.classList.remove("fa-eye")
    icon.classList.add("fa-eye-slash")
  } else {
    passwordInput.type = "password"
    icon.classList.remove("fa-eye-slash")
    icon.classList.add("fa-eye")
  }
}

// Chord transposition functionality
const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
const noteAliases = {
  Db: "C#",
  Eb: "D#",
  Gb: "F#",
  Ab: "G#",
  Bb: "A#",
}

let currentTransposition = 0

function transposeChord(chord, semitones) {
  if (!chord || semitones === 0) return chord

  // Handle chord aliases
  let normalizedChord = chord
  for (const [alias, note] of Object.entries(noteAliases)) {
    normalizedChord = normalizedChord.replace(alias, note)
  }

  // Extract the root note
  let rootNote = ""
  let suffix = ""

  if (normalizedChord.length >= 2 && normalizedChord[1] === "#") {
    rootNote = normalizedChord.substring(0, 2)
    suffix = normalizedChord.substring(2)
  } else {
    rootNote = normalizedChord.substring(0, 1)
    suffix = normalizedChord.substring(1)
  }

  // Find the current note index
  const currentIndex = notes.indexOf(rootNote)
  if (currentIndex === -1) return chord

  // Calculate new index with wrapping
  let newIndex = (currentIndex + semitones) % 12
  if (newIndex < 0) newIndex += 12

  return notes[newIndex] + suffix
}

function transposeChordProgression(chords, semitones) {
  return chords.map((chord) => transposeChord(chord, semitones))
}

// Audio Context for chord playback
let audioContext = null
let isAudioInitialized = false

// Initialize audio context
function initializeAudio() {
  if (!isAudioInitialized) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
      isAudioInitialized = true
    } catch (error) {
      console.warn("Audio context not supported:", error)
    }
  }
}

// Chord frequency mappings (simplified for demo)
const chordFrequencies = {
  G: [196, 247, 294, 392, 494, 588],
  C: [131, 165, 196, 262, 330, 392],
  D: [147, 185, 220, 294, 370, 440],
  Em: [82, 123, 165, 220, 247, 330],
  Am: [110, 131, 165, 220, 262, 330],
  E: [82, 110, 131, 165, 208, 247],
  F: [87, 110, 131, 175, 220, 262],
  Bm: [123, 147, 185, 247, 294, 370],
  E5: [82, 110, 131],
  A5: [110, 147, 175],
}

// Play chord function
function playChord(chordName) {
  initializeAudio()

  if (!audioContext) {
    showNotification(`${chordName} chord selected (Audio not available)`)
    return
  }

  // Visual feedback
  const chordElement = event.currentTarget
  chordElement.classList.add("chord-playing")
  setTimeout(() => {
    chordElement.classList.remove("chord-playing")
  }, 500)

  // Get frequencies for the chord
  const frequencies = chordFrequencies[chordName] || chordFrequencies.G

  // Play the chord
  playChordTones(frequencies)

  showNotification(`Playing ${chordName} chord`)
}

// Play multiple tones simultaneously
function playChordTones(frequencies) {
  if (!audioContext) return

  const duration = 2 // seconds
  const now = audioContext.currentTime

  frequencies.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.setValueAtTime(frequency, now)
    oscillator.type = "sine"

    // Envelope for natural sound
    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(0.1 / frequencies.length, now + 0.1)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration)

    oscillator.start(now + index * 0.05) // Slight stagger for realism
    oscillator.stop(now + duration)
  })
}

// Form submission handling
document.addEventListener("DOMContentLoaded", () => {
  const forms = document.querySelectorAll("form")

  forms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault()

      // Get form data
      const formData = new FormData(form)
      const formValues = Object.fromEntries(formData.entries())

      // Here you would typically send this data to your server
      console.log("Form submitted with values:", formValues)

      // Show a success message (for demo purposes)
      alert("Form submitted successfully!")
    })
  })

  // Load featured songs on homepage
  if (window.location.pathname === "/" || window.location.pathname.includes("index.html")) {
    loadFeaturedSongs()
  }

  // Load songs on songs page
  if (window.location.pathname.includes("songs.html")) {
    loadSongs()
  }

  // Load lessons on lessons page
  if (window.location.pathname.includes("lessons.html")) {
    loadLessons()
  }

  // Load chord charts
  if (window.location.pathname.includes("chord-chart.html")) {
    loadChordCharts()
  }

  // Setup search functionality
  setupSearch()

  // Setup transposition controls
  setupTransposition()

  // Initialize audio on user interaction
  document.addEventListener("click", initializeAudio, { once: true })

  // Initialize user data and stats
  initializeUserData()

  // Update playlist display
  if (window.location.pathname.includes("playlist.html")) {
    updatePlaylistDisplay()
  }

  // Load dashboard data
  if (window.location.pathname.includes("dashboard.html")) {
    loadDashboardData()
  }
})

// User data and stats - Real-time tracking
let userData = {
  songsLearned: 0,
  practiceTime: 0, // in minutes
  achievements: 0,
  goals: {
    practice: 0, // minutes practiced today
    chords: 0, // chords learned today
    lessons: 0, // lessons completed today
  },
  recentSongs: [],
  lastPracticeSession: null,
}

// Initialize user data from localStorage or database
function initializeUserData() {
  // Try to load from localStorage first
  const storedData = localStorage.getItem("chordify-user-data")

  if (storedData) {
    userData = JSON.parse(storedData)
  } else {
    // Set some initial data for demo purposes
    userData = {
      songsLearned: 0,
      practiceTime: 0,
      achievements: 0,
      goals: {
        practice: 0,
        chords: 0,
        lessons: 0,
      },
      recentSongs: [],
      lastPracticeSession: null,
    }
    saveUserData()
  }

  // Update username display
  const usernameElements = document.querySelectorAll("#username")
  const displayNameElements = document.querySelectorAll("#user-display-name")

  const user = JSON.parse(localStorage.getItem("chordify-user")) || { username: "Guest", firstName: "Guest" }

  usernameElements.forEach((el) => {
    if (el) el.textContent = user.username
  })

  displayNameElements.forEach((el) => {
    if (el) el.textContent = user.firstName || user.username
  })
}

// Save user data to localStorage
function saveUserData() {
  localStorage.setItem("chordify-user-data", JSON.stringify(userData))
}

// Update user stats in real-time
function updateUserStats(type, value) {
  switch (type) {
    case "song":
      userData.songsLearned += value
      break
    case "practice":
      userData.practiceTime += value
      userData.goals.practice += value
      break
    case "chord":
      userData.goals.chords += value
      break
    case "lesson":
      userData.goals.lessons += value
      break
    case "achievement":
      userData.achievements += value
      break
  }

  saveUserData()
  updateStatsDisplay()
}

// Update stats display on dashboard
function updateStatsDisplay() {
  const songsLearnedEl = document.getElementById("songs-learned")
  const practiceTimeEl = document.getElementById("practice-time")
  const achievementsEl = document.getElementById("achievements")

  if (songsLearnedEl) songsLearnedEl.textContent = userData.songsLearned.toString()

  if (practiceTimeEl) {
    // Convert minutes to hours and minutes
    const hours = Math.floor(userData.practiceTime / 60)
    const minutes = userData.practiceTime % 60
    practiceTimeEl.textContent = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  if (achievementsEl) achievementsEl.textContent = userData.achievements.toString()

  // Update goals
  updateGoalsDisplay()
}

// Update goals display
function updateGoalsDisplay() {
  const goalPracticeEl = document.getElementById("goal-practice")
  const goalChordsEl = document.getElementById("goal-chords")
  const goalLessonEl = document.getElementById("goal-lesson")

  const goalPracticeProgressEl = document.getElementById("goal-practice-progress")
  const goalChordsProgressEl = document.getElementById("goal-chords-progress")
  const goalLessonProgressEl = document.getElementById("goal-lesson-progress")

  if (goalPracticeProgressEl) {
    goalPracticeProgressEl.textContent = `${userData.goals.practice}/30 min`

    if (userData.goals.practice >= 30) {
      goalPracticeEl.classList.add("completed")
      goalPracticeEl.querySelector("i").className = "fas fa-check-circle"
    }
  }

  if (goalChordsProgressEl) {
    goalChordsProgressEl.textContent = `${userData.goals.chords}/2 chords`

    if (userData.goals.chords >= 2) {
      goalChordsEl.classList.add("completed")
      goalChordsEl.querySelector("i").className = "fas fa-check-circle"
    }
  }

  if (goalLessonProgressEl) {
    goalLessonProgressEl.textContent = `${userData.goals.lessons}/1 lesson`

    if (userData.goals.lessons >= 1) {
      goalLessonEl.classList.add("completed")
      goalLessonEl.querySelector("i").className = "fas fa-check-circle"
    }
  }
}

// Load dashboard data
function loadDashboardData() {
  // Update stats display
  updateStatsDisplay()

  // Load recent songs
  loadRecentSongs()

  // Load favorite songs
  loadFavoriteSongs()

  // Load achievements
  loadAchievements()

  // Start practice time tracking
  startPracticeTimeTracking()
}

// Start tracking practice time
function startPracticeTimeTracking() {
  // Update practice time every minute
  setInterval(() => {
    // Only count if the user is active (has interacted in the last 5 minutes)
    const lastActivity = localStorage.getItem("chordify-last-activity") || "0"
    const now = Date.now()

    if (now - Number.parseInt(lastActivity) < 5 * 60 * 1000) {
      updateUserStats("practice", 1) // Add 1 minute
    }
  }, 60 * 1000) // Every minute

  // Track user activity
  document.addEventListener("click", updateLastActivity)
  document.addEventListener("keydown", updateLastActivity)
}

// Update last activity timestamp
function updateLastActivity() {
  localStorage.setItem("chordify-last-activity", Date.now().toString())
}

// Load recent songs
function loadRecentSongs() {
  const container = document.getElementById("recent-songs")
  if (!container) return

  const recentSongs = userData.recentSongs.slice(0, 3)

  if (recentSongs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-music"></i>
        <p>No recent songs yet</p>
        <a href="songs.html" class="btn-primary">Browse Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = recentSongs
    .map(
      (song) => `
      <div class="recent-song-item" onclick="playSong('${song.name}')">
        <div class="song-thumbnail">
          <i class="fas fa-music"></i>
        </div>
        <div class="song-details">
          <h4>${song.name}</h4>
          <p>${song.artist}</p>
          <span class="last-played">${getTimeAgo(song.playedAt)}</span>
        </div>
        <button class="play-btn-small">
          <i class="fas fa-play"></i>
        </button>
      </div>
    `,
    )
    .join("")
}

// Get time ago string
function getTimeAgo(timestamp) {
  const now = new Date()
  const past = new Date(timestamp)
  const diffMs = now - past

  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  return `${diffDays} days ago`
}

// Load achievements
function loadAchievements() {
  const container = document.getElementById("achievements-list")
  if (!container) return

  // Sample achievements
  const achievements = [
    {
      icon: "🎸",
      title: "First Song Mastered",
      description: 'Completed "Bulong" perfectly',
      date: "2 days ago",
    },
    {
      icon: "⚡",
      title: "Speed Demon",
      description: "Played 10 songs in one session",
      date: "1 week ago",
    },
  ]

  if (achievements.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-trophy"></i>
        <p>No achievements yet</p>
        <p>Keep practicing to earn achievements!</p>
      </div>
    `
    return
  }

  container.innerHTML = achievements
    .map(
      (achievement) => `
      <div class="achievement-item">
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-info">
          <h4>${achievement.title}</h4>
          <p>${achievement.description}</p>
          <span class="achievement-date">${achievement.date}</span>
        </div>
      </div>
    `,
    )
    .join("")
}

// Enhanced Playlist Management - Real-time
let playlist = JSON.parse(localStorage.getItem("chordify-playlist")) || []

function addToPlaylist(songName, artist, chords, difficulty, rating) {
  // Check if song is already in playlist
  const existingIndex = playlist.findIndex((song) => song.name === songName)

  if (existingIndex === -1) {
    // Add new song with all details
    playlist.push({
      name: songName,
      artist: artist || "Unknown Artist",
      chords: chords || "",
      difficulty: difficulty || "beginner",
      rating: rating || 4.5,
      addedAt: new Date().toISOString(),
    })

    // Save to localStorage
    localStorage.setItem("chordify-playlist", JSON.stringify(playlist))

    // Update button state
    const songCards = document.querySelectorAll(".song-card")
    songCards.forEach((card) => {
      const cardSongName = card.querySelector("h3").textContent
      if (cardSongName === songName) {
        const button = card.querySelector(".btn-favorite")
        if (button) {
          button.classList.add("active")
          button.innerHTML = '<i class="fas fa-heart"></i>'
        }
      }
    })

    // Show success message
    showNotification(`"${songName}" added to your playlist!`)

    // Update playlist count if on playlist page
    updatePlaylistDisplay()

    // Update dashboard favorites
    loadFavoriteSongs()
  } else {
    showNotification(`"${songName}" is already in your playlist!`)
  }
}

function removeFromPlaylist(songName) {
  // Remove song from playlist
  playlist = playlist.filter((song) => song.name !== songName)

  // Save to localStorage
  localStorage.setItem("chordify-playlist", JSON.stringify(playlist))

  // Update display
  updatePlaylistDisplay()

  // Update dashboard favorites
  loadFavoriteSongs()

  showNotification(`"${songName}" removed from playlist`)
}

function clearPlaylist() {
  if (confirm("Are you sure you want to clear your entire playlist?")) {
    playlist = []
    localStorage.setItem("chordify-playlist", JSON.stringify(playlist))
    updatePlaylistDisplay()
    loadFavoriteSongs()
    showNotification("Playlist cleared")
  }
}

function updatePlaylistDisplay() {
  const playlistContainer = document.getElementById("playlist-container")
  const playlistCount = document.getElementById("playlist-count")
  const emptyMessage = document.getElementById("empty-playlist-message")
  const songsGrid = document.getElementById("playlist-songs-grid")
  const clearBtn = document.getElementById("clear-playlist-btn")

  if (!playlistContainer) return

  if (playlistCount) {
    playlistCount.textContent = `${playlist.length} songs in your playlist`
  }

  if (clearBtn) {
    clearBtn.style.display = playlist.length > 0 ? "inline-flex" : "none"
  }

  if (playlist.length === 0) {
    if (emptyMessage) emptyMessage.style.display = "block"
    if (songsGrid) songsGrid.style.display = "none"
  } else {
    if (emptyMessage) emptyMessage.style.display = "none"
    if (songsGrid) {
      songsGrid.style.display = "grid"
      songsGrid.innerHTML = playlist
        .map(
          (song) => `
          <div class="song-card">
            <div class="song-info">
              <h3>${song.name}</h3>
              <p>${song.artist}</p>
              <div class="chord-preview" onclick="viewSongChords('${song.name}')">${song.chords || "Click to view chords"}</div>
              <div class="song-meta">
                <span class="difficulty ${song.difficulty}">${song.difficulty}</span>
                <span class="rating">★ ${song.rating}</span>
              </div>
            </div>
            <div class="song-actions">
              <button class="btn-play" onclick="playSong('${song.name}')"><i class="fas fa-play"></i></button>
              <button class="btn-favorite active" onclick="removeFromPlaylist('${song.name}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        `,
        )
        .join("")
    }
  }
}

// Load favorite songs for dashboard
function loadFavoriteSongs() {
  const container = document.getElementById("favorite-songs")
  if (!container) return

  if (playlist.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-heart"></i>
        <p>No favorites yet</p>
        <a href="songs.html" class="btn-primary">Find Songs</a>
      </div>
    `
    return
  }

  container.innerHTML = playlist
    .slice(0, 4)
    .map(
      (song) => `
      <div class="favorite-song-item" onclick="playSong('${song.name}')">
        <span class="song-name">${song.name}</span>
        <button class="play-btn-mini">
          <i class="fas fa-play"></i>
        </button>
      </div>
    `,
    )
    .join("")
}

// Filipino Songs Database
function simulateUGSearch(query) {
  query = query ? query.toLowerCase() : ""

  const songDatabase = [
    {
      id: 1,
      name: "Bulong",
      artist: "December Avenue",
      chords: "G - D - Em - C",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.8,
    },
    {
      id: 2,
      name: "Demonyo",
      artist: "Juan Karlos",
      chords: "Am - F - C - G",
      originalKey: "Am",
      difficulty: "intermediate",
      rating: 4.7,
    },
    {
      id: 3,
      name: "Binibini",
      artist: "Zack Tabudlo",
      chords: "C - G - Am - F",
      originalKey: "C",
      difficulty: "beginner",
      rating: 4.9,
    },
    {
      id: 4,
      name: "Mag Balik",
      artist: "Calilly",
      chords: "Em - C - G - D",
      originalKey: "Em",
      difficulty: "intermediate",
      rating: 4.6,
    },
    {
      id: 5,
      name: "Multo",
      artist: "Cup of Joe",
      chords: "Am - F - C - G",
      originalKey: "Am",
      difficulty: "intermediate",
      rating: 4.5,
    },
    {
      id: 6,
      name: "Kahit Maputi Na Ang Buhok Ko",
      artist: "Rey Valera",
      chords: "G - Em - C - D",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.9,
    },
    {
      id: 7,
      name: "Ang Huling El Bimbo",
      artist: "Eraserheads",
      chords: "D - A - Bm - G",
      originalKey: "D",
      difficulty: "intermediate",
      rating: 4.9,
    },
    {
      id: 8,
      name: "Torete",
      artist: "Moonstar88",
      chords: "G - Em - C - D",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.7,
    },
    {
      id: 9,
      name: "Ligaya",
      artist: "Eraserheads",
      chords: "A - E - F#m - D",
      originalKey: "A",
      difficulty: "intermediate",
      rating: 4.8,
    },
    {
      id: 10,
      name: "Harana",
      artist: "Parokya ni Edgar",
      chords: "G - D - Em - C",
      originalKey: "G",
      difficulty: "beginner",
      rating: 4.6,
    },
  ]

  if (!query) {
    return { results: songDatabase }
  }

  const results = songDatabase.filter(
    (song) => song.name.toLowerCase().includes(query) || song.artist.toLowerCase().includes(query),
  )

  return { results }
}

// Ultimate Guitar API functions
async function searchUltimateGuitar(query) {
  try {
    // Simulated response with Filipino songs
    const data = simulateUGSearch(query)
    return data
  } catch (error) {
    console.error("Error searching Ultimate Guitar:", error)
    return { results: [] }
  }
}

// Load songs from Ultimate Guitar API with transposition
async function loadSongs(query = "") {
  const songsContainer = document.querySelector(".songs-grid")
  if (!songsContainer) return

  // Show loading state
  songsContainer.innerHTML = '<div class="loading">Loading songs...</div>'

  // Get songs from API (simulated)
  const data = await searchUltimateGuitar(query)

  if (data.results.length === 0) {
    songsContainer.innerHTML = '<div class="no-results">No songs found. Try a different search.</div>'
    return
  }

  // Render songs with transposed chords
  songsContainer.innerHTML = data.results
    .map((song) => {
      // Transpose chords if needed
      const chordArray = song.chords.split(" - ")
      const transposedChords = transposeChordProgression(chordArray, currentTransposition)
      const transposedChordString = transposedChords.join(" - ")

      // Check if song is in playlist
      const isInPlaylist = playlist.some((item) => item.name === song.name)

      return `
    <div class="song-card" data-id="${song.id}">
      <div class="song-info">
        <h3>${song.name}</h3>
        <p>${song.artist}</p>
        <div class="chord-preview" onclick="viewSongChords('${song.name}')">${transposedChordString}</div>
        <div class="song-meta">
          <span class="difficulty ${song.difficulty.toLowerCase()}">${song.difficulty}</span>
          <span class="rating">★ ${song.rating}</span>
        </div>
      </div>
      <div class="song-actions">
        <button class="btn-play" onclick="playSong('${song.name}', '${song.artist}')"><i class="fas fa-play"></i></button>
        <button class="btn-favorite ${isInPlaylist ? "active" : ""}" onclick="toggleFavorite('${song.name}', '${song.artist}', '${song.chords}', '${song.difficulty}', ${song.rating})">
          <i class="fas fa-heart"></i>
        </button>
      </div>
    </div>
  `
    })
    .join("")
}

// Toggle favorite status
function toggleFavorite(songName, artist, chords, difficulty, rating) {
  const isInPlaylist = playlist.some((song) => song.name === songName)

  if (isInPlaylist) {
    removeFromPlaylist(songName)

    // Update button state
    const button = event.currentTarget
    button.classList.remove("active")
  } else {
    addToPlaylist(songName, artist, chords, difficulty, rating)

    // Update button state
    const button = event.currentTarget
    button.classList.add("active")
  }
}

// Load featured songs on homepage
async function loadFeaturedSongs() {
  const featuredContainer = document.querySelector(".features-grid")
  if (!featuredContainer) return

  // Get top rated songs
  const data = await searchUltimateGuitar("")
  const topSongs = data.results.sort((a, b) => b.rating - a.rating).slice(0, 4)

  // Update the first feature card if it exists
  const songFeatureCard = featuredContainer.querySelector(".feature-card:first-child")
  if (songFeatureCard) {
    songFeatureCard.innerHTML = `
      <i class="fas fa-music feature-icon"></i>
      <h3>Top Filipino Songs & Chords</h3>
      <div class="mini-songs">
        ${topSongs
          .map(
            (song) => `
          <div class="mini-song" onclick="window.location.href='songs.html'">
            <span class="mini-song-name">${song.name}</span>
            <span class="mini-song-artist">${song.artist}</span>
          </div>
        `,
          )
          .join("")}
      </div>
      <a href="songs.html" class="feature-link">Browse All Songs</a>
    `
  }
}

// Yousician API functions
async function getYousicianLessons(level = "all") {
  try {
    // Simulated response
    const data = simulateYousicianLessons(level)
    return data
  } catch (error) {
    console.error("Error fetching Yousician lessons:", error)
    return { lessons: [] }
  }
}

function simulateYousicianLessons(level) {
  const allLessons = [
    // Beginner lessons
    {
      id: 101,
      title: "Basic Chords",
      level: "beginner",
      duration: "15 min",
      description: "Learn your first guitar chords: G, C, D, Em, and Am",
      videoId: "beginner-chords",
    },
    {
      id: 102,
      title: "Strumming Patterns",
      level: "beginner",
      duration: "20 min",
      description: "Master basic down and up strumming techniques",
      videoId: "basic-strumming",
    },
    {
      id: 103,
      title: "Chord Transitions",
      level: "beginner",
      duration: "25 min",
      description: "Smooth transitions between basic chords",
      videoId: "chord-transitions",
    },
    {
      id: 104,
      title: "Reading Chord Charts",
      level: "beginner",
      duration: "10 min",
      description: "How to read and understand chord diagrams",
      videoId: "chord-charts",
    },

    // Intermediate lessons
    {
      id: 201,
      title: "Barre Chords",
      level: "intermediate",
      duration: "30 min",
      description: "Learn F major and other essential barre chords",
      videoId: "barre-chords",
    },
    {
      id: 202,
      title: "Fingerpicking",
      level: "intermediate",
      duration: "35 min",
      description: "Introduction to fingerstyle guitar techniques",
      videoId: "fingerpicking",
    },
    {
      id: 203,
      title: "Power Chords",
      level: "intermediate",
      duration: "25 min",
      description: "Rock and metal power chord fundamentals",
      videoId: "power-chords",
    },
    {
      id: 204,
      title: "Pentatonic Scales",
      level: "intermediate",
      duration: "40 min",
      description: "Learn the minor pentatonic scale patterns",
      videoId: "pentatonic-scales",
    },

    // Advanced lessons
    {
      id: 301,
      title: "Jazz Chords",
      level: "advanced",
      duration: "45 min",
      description: "Complex jazz chord voicings and progressions",
      videoId: "jazz-chords",
    },
    {
      id: 302,
      title: "Lead Guitar",
      level: "advanced",
      duration: "50 min",
      description: "Scales, solos, and lead guitar techniques",
      videoId: "lead-guitar",
    },
    {
      id: 303,
      title: "Advanced Fingerstyle",
      level: "advanced",
      duration: "40 min",
      description: "Complex fingerpicking patterns and arrangements",
      videoId: "advanced-fingerstyle",
    },
    {
      id: 304,
      title: "Music Theory for Guitar",
      level: "advanced",
      duration: "60 min",
      description: "Understanding scales, modes, and harmony",
      videoId: "music-theory",
    },
  ]

  if (level === "all") {
    return { lessons: allLessons }
  }

  return { lessons: allLessons.filter((lesson) => lesson.level === level) }
}

// Load lessons from Yousician API
async function loadLessons() {
  const beginnerContainer = document.querySelector(".category-section:nth-child(1) .lessons-grid")
  const intermediateContainer = document.querySelector(".category-section:nth-child(2) .lessons-grid")
  const advancedContainer = document.querySelector(".category-section:nth-child(3) .lessons-grid")

  if (!beginnerContainer || !intermediateContainer || !advancedContainer) return

  // Show loading state
  const loadingHTML = '<div class="loading">Loading lessons...</div>'
  beginnerContainer.innerHTML = loadingHTML
  intermediateContainer.innerHTML = loadingHTML
  advancedContainer.innerHTML = loadingHTML

  // Get lessons from API (simulated)
  const beginnerData = await getYousicianLessons("beginner")
  const intermediateData = await getYousicianLessons("intermediate")
  const advancedData = await getYousicianLessons("advanced")

  // Render beginner lessons
  beginnerContainer.innerHTML = beginnerData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")

  // Render intermediate lessons
  intermediateContainer.innerHTML = intermediateData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")

  // Render advanced lessons
  advancedContainer.innerHTML = advancedData.lessons
    .map(
      (lesson) => `
    <div class="lesson-card" onclick="startLesson(${lesson.id})">
      <h3>${lesson.title}</h3>
      <p>${lesson.description}</p>
      <div class="lesson-duration">
        <i class="fas fa-clock"></i> ${lesson.duration}
      </div>
    </div>
  `,
    )
    .join("")
}

// Load chord charts
function loadChordCharts() {
  // This function would typically fetch chord data from an API
  // For now, we'll use the existing static content
  console.log("Chord charts loaded with audio playback functionality")
}

// View song chords with transposition support
// Second viewSongChords function removed to fix duplicate function declaration
// This was causing a syntax error
// The async version of this function is used instead
          <i class="fas fa-print"></i> Print
        </button>
      </div>
    </div>
  `

  document.body.appendChild(modal)

  // Prevent scrolling on the body
  document.body.style.overflow = "hidden"

  // Add event listener to close when clicking outside
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal()
    }
  })
}

// Transpose chords in modal
function transposeModalChords(songName) {
  const keySelector = document.getElementById("modal-key-selector")
  const selectedKey = keySelector.value
  const originalKey = "G" // Default original key
  const semitones = notes.indexOf(selectedKey) - notes.indexOf(originalKey)

  const chordData = getChordData(songName)

  // Transpose chord sheet content
  let transposedChordSheet = chordData.chordSheet
  chordData.chordsUsed.forEach((chord) => {
    const transposedChord = transposeChord(chord.name, semitones)
    const regex = new RegExp(`\\b${chord.name}\\b`, "g")
    transposedChordSheet = transposedChordSheet.replace(regex, transposedChord)
  })

  document.getElementById("chord-sheet-content").innerHTML = transposedChordSheet

  // Update chord diagrams
  const transposedChordsUsed = chordData.chordsUsed.map((chord) => ({
    ...chord,
    name: transposeChord(chord.name, semitones),
  }))

  document.getElementById("chord-diagram-grid").innerHTML = transposedChordsUsed
    .map(
      (chord) => `
    <div class="chord-item">
      <div class="chord-name">${chord.name}</div>
      <div class="chord-diagram">
        <div class="fret-board">
          <div class="string">${chord.diagram}</div>
          <div class="fret-numbers">${chord.fingers}</div>
        </div>
      </div>
    </div>
  `,
    )
    .join("")
}

// Close chord modal
function closeModal() {
  const modal = document.querySelector(".chord-modal")
  if (modal) {
    modal.remove()
    document.body.style.overflow = "auto"
  }
}

// Get chord data for Filipino songs
// This function has been replaced by the async getChordData function above
// Keeping this comment as a placeholder for the removed duplicate function

// All duplicate chord data has been removed to fix syntax errors

// Play song function
function playSong(songName, artist = "") {
  // Add to recent songs
  const recentSong = {
    name: songName,
    artist: artist,
    playedAt: new Date().toISOString(),
  }

  // Remove if already exists and add to beginning
  userData.recentSongs = userData.recentSongs.filter((song) => song.name !== songName)
  userData.recentSongs.unshift(recentSong)

  // Keep only last 10 recent songs
  userData.recentSongs = userData.recentSongs.slice(0, 10)

  // Update stats
  updateUserStats("song", 1)

  // Save data
  saveUserData()

  // Update displays
  loadRecentSongs()

  showNotification(`Now playing: ${songName}`)

  // Here you would typically start audio playback
  console.log(`Playing: ${songName} by ${artist}`)
}

// Start lesson function
function startLesson(lessonId) {
  // Update lesson progress
  updateUserStats("lesson", 1)

  showNotification("Lesson started! Keep practicing to improve your skills.")

  // Here you would typically navigate to lesson content
  console.log(`Starting lesson ${lessonId}`)
}

// Continue lesson function
function continueLesson(lessonId) {
  startLesson(lessonId)
}

// Start practice session
function startPracticeSession() {
  showNotification("Practice session started! Your time will be tracked automatically.")

  // Mark practice session start
  userData.lastPracticeSession = new Date().toISOString()
  saveUserData()

  // Navigate to songs or lessons
  window.location.href = "songs.html"
}

// Open metronome
function openMetronome() {
  showNotification("Metronome feature coming soon!")
}

// Play along function
function playAlong(songName) {
  showNotification(`Starting play-along mode for ${songName}`)
  closeModal()
}

// Print chords function
function printChords(songName) {
  window.print()
}

// Search functionality
function setupSearch() {
  const searchInput = document.getElementById("song-search")
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      const query = event.target.value
      if (query.length > 2 || query.length === 0) {
        loadSongs(query)
      }
    })
  }
}

function searchSongs() {
  const searchInput = document.getElementById("song-search")
  if (searchInput) {
    const query = searchInput.value
    loadSongs(query)
  }
}

// Transposition controls
function setupTransposition() {
  const keySelector = document.getElementById("key-selector")
  if (keySelector) {
    keySelector.addEventListener("change", (event) => {
      const selectedKey = event.target.value
      const originalKey = "G" // Default original key
      currentTransposition = notes.indexOf(selectedKey) - notes.indexOf(originalKey)
      loadSongs() // Reload songs with new transposition
    })
  }
}

// Notification system
function showNotification(message, type = "info") {
  // Remove existing notification
  const existingNotification = document.querySelector(".notification")
  if (existingNotification) {
    existingNotification.remove()
  }

  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification ${type}`
  notification.textContent = message

  // Add to page
  document.body.appendChild(notification)

  // Show notification
  setTimeout(() => {
    notification.classList.add("show")
  }, 100)

  // Hide notification after 3 seconds
  setTimeout(() => {
    notification.classList.remove("show")
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove()
      }
    }, 300)
  }, 3000)
}

// User menu toggle
function toggleUserMenu() {
  const dropdown = document.getElementById("userDropdown");
  if (dropdown) {
    dropdown.classList.toggle("show");
  }
}

// Close user menu when clicking outside
document.addEventListener("click", (event) => {
  const userMenu = document.querySelector(".user-menu");
  const dropdown = document.getElementById("userDropdown");

  if (dropdown && !userMenu.contains(event.target)) {
    dropdown.classList.remove("show");
  }
});

// Logout function
function logout() {
  localStorage.removeItem("chordify-user");
  localStorage.removeItem("chordify-user-data");
  localStorage.removeItem("chordify-playlist");
  window.location.href = "index.html";
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  initializeUserData();
  updateStatsDisplay();
});

