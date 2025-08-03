// Admin Area JavaScript

// Toggle sidebar on mobile
function toggleSidebar() {
  const sidebar = document.querySelector('.admin-sidebar');
  sidebar.classList.toggle('collapsed');
}

// Show different sections
function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.admin-section').forEach(section => {
    section.classList.remove('active');
  });

  // Remove active class from all nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Show selected section
  const section = document.getElementById(`${sectionName}-section`);
  if (section) {
    section.classList.add('active');
  }

  // Add active class to clicked nav item
  const navItem = document.querySelector(`[href*="${sectionName}"]`);
  if (navItem) {
    navItem.classList.add('active');
  }
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  // Load users table if on users page
  if (document.getElementById('users-table-body')) {
    loadUsersTable();
  }
  
  // Load songs table if on content page
  if (document.getElementById('songs-table-body')) {
    loadSongsTable();
  }
  
  // Add event listeners for forms
  const addSongForm = document.getElementById('add-song-form');
  if (addSongForm) {
    addSongForm.addEventListener('submit', function(e) {
      e.preventDefault();
      addSong();
    });
  }
});

// Load users table
function loadUsersTable() {
  const tableBody = document.getElementById('users-table-body');
  if (!tableBody) return;

  // Fetch users from API
  fetch('../api/admin/users.php')
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        const users = data.users;
        
        tableBody.innerHTML = users
          .map(
            (user) => `
          <tr data-id="${user.id}" data-status="${user.is_active ? 'active' : 'inactive'}">
            <td>
              <div class="user-info">
                <img src="../placeholder.svg?height=32&width=32" alt="${user.name}" class="user-avatar-small">
                <span>${user.name}</span>
              </div>
            </td>
            <td>${user.email}</td>
            <td>
              <span class="status-badge ${user.is_active ? 'active' : 'inactive'}">
                ${user.is_active ? 'Active' : 'Inactive'}
              </span>
            </td>
            <td>${user.role}</td>
            <td>${user.created_at}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" onclick="editUser(${user.id})">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" onclick="deleteUser(${user.id})">
                  <i class="fas fa-trash"></i>
                </button>
                <button class="btn-icon" onclick="toggleUserStatus(${user.id}, ${user.is_active})">
                  <i class="fas fa-${user.is_active ? 'ban' : 'check'}"></i>
                </button>
              </div>
            </td>
          </tr>
        `
          )
          .join('');
      } else {
        console.error('Error loading users:', data.message);
        tableBody.innerHTML = `<tr><td colspan="6">Error loading users</td></tr>`;
      }
    })
    .catch(error => {
      console.error('Error fetching users:', error);
      tableBody.innerHTML = `<tr><td colspan="6">Error loading users</td></tr>`;
    });
}

// Modal functions
function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'block';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
  }
}


// Show add song modal
function showAddSongModal() {
  showModal('add-song-modal');
}

// Filter users
function filterUsers() {
  const searchInput = document.getElementById('user-search').value.toLowerCase();
  const statusFilter = document.getElementById('user-status-filter').value;
  
  const rows = document.querySelectorAll('#users-table-body tr');
  
  rows.forEach(row => {
    const userName = row.querySelector('td:first-child').textContent.toLowerCase();
    const userEmail = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
    const userStatus = row.getAttribute('data-status');
    
    const matchesSearch = userName.includes(searchInput) || userEmail.includes(searchInput);
    const matchesStatus = statusFilter === 'all' || userStatus === statusFilter;
    
    row.style.display = matchesSearch && matchesStatus ? '' : 'none';
  });
}

// Edit user function
function editUser(userId) {
  console.log(`Editing user with ID: ${userId}`);
  // In a real app, this would fetch user data and populate a modal
  alert(`Editing user ${userId} - This would open an edit form in a real app`);
}

// Delete user function
function deleteUser(userId) {
  console.log(`Deleting user with ID: ${userId}`);
  if (confirm(`Are you sure you want to delete user ${userId}?`)) {
    // Send delete request to API
    fetch(`../api/admin/users.php?id=${userId}`, {
      method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert('User deleted successfully');
        loadUsersTable();
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert('An error occurred while deleting the user');
    });
  }
}

// Toggle user status (active/inactive)
function toggleUserStatus(userId, currentStatus) {
  const newStatus = currentStatus ? 0 : 1;
  const statusText = newStatus ? 'activate' : 'deactivate';
  
  if (confirm(`Are you sure you want to ${statusText} this user?`)) {
    // Send update request to API
    fetch(`../api/admin/users.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: userId,
        is_active: newStatus
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert(`User ${statusText}d successfully`);
        loadUsersTable();
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert(`An error occurred while ${statusText}ing the user`);
    });
  }
}



// Load songs table
function loadSongsTable() {
  const tableBody = document.getElementById('songs-table-body');
  if (!tableBody) return;

  // Fetch songs from API
  fetch('../api/admin/content.php')
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        const songs = data.songs;
        
        tableBody.innerHTML = songs
          .map(
            (song) => `
          <tr data-id="${song.id}">
            <td>${song.title}</td>
            <td>${song.artist}</td>
            <td>
              <span class="difficulty-badge ${song.difficulty}">
                ${song.difficulty.charAt(0).toUpperCase() + song.difficulty.slice(1)}
              </span>
            </td>
            <td>${song.views}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" onclick="editSong(${song.id})">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" onclick="deleteSong(${song.id})">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `
          )
          .join('');
      } else {
        console.error('Error loading songs:', data.message);
        tableBody.innerHTML = `<tr><td colspan="5">Error loading songs</td></tr>`;
      }
    })
    .catch(error => {
      console.error('Error fetching songs:', error);
      tableBody.innerHTML = `<tr><td colspan="5">Error loading songs</td></tr>`;
    });
}

// Add new song
function addSong() {
  console.log('addSong function called');
  const form = document.getElementById('add-song-form');
  const formData = new FormData(form);
  const songData = {};
  
  formData.forEach((value, key) => {
    songData[key] = value;
  });
  
  console.log('Song data:', songData);
  
  // Check if we have an artist name but no artist_id
  if (songData.artist && (!songData.artist_id || songData.artist_id === '0')) {
    // First check if artist exists
    fetch(`../api/admin/content.php?check_artist=${encodeURIComponent(songData.artist)}`)
      .then(response => response.json())
      .then(data => {
        if (data.success && data.artist_id) {
          // Artist exists, use the existing ID
          songData.artist_id = data.artist_id;
          createSong(songData);
        } else {
          // Artist doesn't exist, create a new one
          createArtistThenSong(songData);
        }
      })
      .catch(error => {
        console.error('Error checking artist:', error);
        // Fallback: try to create song directly
        createSong(songData);
      });
  } else {
    // We have an artist_id or no artist, proceed with song creation
    createSong(songData);
  }
}

// Create artist then song
function createArtistThenSong(songData) {
  const artistName = songData.artist;
  
  // Create artist first
  fetch('../api/admin/content.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      action: 'create_artist',
      name: artistName
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success && data.artist_id) {
      // Artist created, now create song with the new artist_id
      songData.artist_id = data.artist_id;
      createSong(songData);
    } else {
      // Fallback: try to create song with artist_id=0
      songData.artist_id = 0;
      createSong(songData);
    }
  })
  .catch(error => {
    console.error('Error creating artist:', error);
    // Fallback: try to create song with artist_id=0
    songData.artist_id = 0;
    createSong(songData);
  });
}

// Create song with the given data
function createSong(songData) {
  console.log('createSong function called with data:', songData);
  
  // Send create request to API using the admin endpoint that doesn't require authentication
  fetch('../api/admin/songs.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(songData)
  })
  .then(response => {
    console.log('API response status:', response.status);
    return response.json();
  })
  .then(data => {
    if (data.success) {
      alert('Song added successfully');
      document.getElementById('add-song-form').reset();
      closeModal('add-song-modal');
      loadSongsTable();
    } else {
      alert(`Error: ${data.message}`);
    }
  })
  .catch(error => {
    console.error('Error:', error);
    alert('An error occurred while adding the song');
  });
}

// Edit song function
function editSong(songId) {
  console.log(`Editing song with ID: ${songId}`);
  // In a real app, this would fetch song data and populate a modal
  alert(`Editing song ${songId} - This would open an edit form in a real app`);
}

// Delete song function
function deleteSong(songId) {
  console.log(`Deleting song with ID: ${songId}`);
  if (confirm(`Are you sure you want to delete this song?`)) {
    // Send delete request to API using the admin endpoint that doesn't require authentication
    fetch(`../api/admin/songs.php?id=${songId}`, {
      method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert('Song deleted successfully');
        loadSongsTable();
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert('An error occurred while deleting the song');
    });
  }
}

// Admin stats functionality removed

// Setup admin event listeners
function setupAdminEventListeners() {
  // Close user dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.getElementById('userDropdown');

    if (userMenu && dropdown && !userMenu.contains(e.target)) {
      dropdown.classList.remove('show');
    }
  });
}

// Test Admin Songs API directly
function testAdminSongsAPI() {
  console.log('Testing Admin Songs API');
  
  // Create a test song object
  const testSong = {
    title: 'Test Song ' + new Date().toISOString(),
    artist: 'Test Artist',
    difficulty: 'beginner',
    genre: 'Test Genre',
    content: 'Test Content'
  };
  
  console.log('Sending test song:', testSong);
  
  // Send test request directly to the admin songs API
  fetch('../api/admin/songs.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(testSong)
  })
  .then(response => {
    console.log('API response status:', response.status);
    return response.json();
  })
  .then(data => {
    console.log('API response data:', data);
    alert('API test complete. Check console for details.');
  })
  .catch(error => {
    console.error('API test error:', error);
    alert('API test failed. Check console for details.');
  });
}

// Initialize admin page
function initializeAdminPage() {
  loadUsersTable();
  // No admin stats to update
  setupAdminEventListeners();
}

// Run on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeAdminPage();
});