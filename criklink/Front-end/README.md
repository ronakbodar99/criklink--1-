# CrikLink - Cricket Community Platform

A full-stack React application for connecting cricket players, booking grounds, and managing tournaments. Similar to CricHeroes with enhanced features.

## Features

### 🏏 Core Features

- **Player Registration**: Register as a player or ground owner with backend integration
- **User Authentication**: Secure login/logout with JWT tokens
- **Availability Posts**: Tweet-like updates to find players ("I am free at this time for playing cricket")
- **Nearby Players**: Discover and chat with players in your area
- **Ground Booking**: Browse and book nearby cricket grounds
- **Tournament Management**:
  - Players can register teams for tournaments
  - Ground owners can create tournaments
- **Real-time Feed**: See posts from nearby players with distance information
- **Chat System**: Connect with players (UI ready for backend integration)
- **User Profiles**: View player stats, recent matches, and teams

### 🎨 Design

- Cricket-themed green and white color scheme
- Fully responsive design (mobile, tablet, desktop)
- Modern, clean UI with smooth animations
- Professional user experience

### 🔧 Backend Integration

- ✅ User registration with API
- ✅ User login with API
- ✅ JWT token authentication
- ✅ API service layer for all endpoints
- ✅ Loading states and error handling
- ✅ Secure token storage

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend server running (see Back-end folder)

### Installation

1. Install dependencies:

```bash
npm install
```

2. Configure environment:
   - A `.env` file has been created with default settings
   - Update `VITE_API_URL` if your backend runs on a different port

```env
VITE_API_URL=http://localhost:5000/api
```

3. Make sure the backend server is running (see ../Back-end/README.md)

4. Start the development server:

```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## Project Structure

```
Front-end/
├── src/
│   ├── pages/
│   │   ├── Login.jsx          # Login page (✅ API integrated)
│   │   ├── Register.jsx       # Registration page (✅ API integrated)
│   │   ├── Home.jsx           # Home feed page
│   │   ├── Profile.jsx        # User profile page
│   │   └── demo.jsx           # Demo component
│   ├── services/
│   │   └── api.js             # API service layer (✅ NEW)
│   ├── styles/
│   │   ├── Home.css
│   │   ├── Login.css
│   │   ├── Profile.css
│   │   └── Register.css
│   ├── App.jsx                # Main app component
│   └── main.jsx               # Entry point
├── .env                       # Environment variables (✅ NEW)
└── package.json
│   │   ├── Register.jsx       # Registration page (Player/Ground Owner)
│   │   └── Home.jsx           # Main dashboard/home page
│   ├── styles/
│   │   ├── index.css          # Global styles
│   │   ├── Login.css          # Login page styles
│   │   ├── Register.css       # Registration page styles
│   │   └── Home.css           # Home page styles
│   ├── App.jsx                # Main app component with routing
│   └── main.jsx               # Entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Usage

### Registration

1. Navigate to the registration page
2. Choose your role: **Player** or **Ground Owner**
3. Fill in the required information:
   - **Players**: Name, Email, Phone, Password
   - **Ground Owners**: All player fields + Ground Name, Ground Location
4. Click "Create Account" to register

### Login

1. Enter your email and password
2. Click "Login" or use "Login with Google" (UI only)
3. You'll be redirected to the Home page

### Home Page Features

#### Post Availability

- Write a message in the post box (e.g., "I am free at this time for playing cricket")
- Click "Post" to share with nearby players
- Your post appears in the feed with your name and distance

#### Feed Tab

- View posts from nearby players
- Like posts (increments like count)
- Chat with players who posted
- See distance information for each post

#### Grounds Tab

- Browse available cricket grounds
- View ground details: name, location, price per hour, rating
- Book grounds (UI only - ready for payment integration)

#### Tournaments Tab

- View active tournaments
- See tournament details: organizer, dates, teams registered, prize money
- Register your team for open tournaments
- Ground owners see a "Create Tournament" button in the navbar

#### Nearby Players Sidebar

- See list of nearby players with distance
- Online/offline status indicators
- Chat button to connect with players

## Technologies Used

- **React 18** - UI library
- **React Router DOM 6** - Client-side routing
- **Vite** - Build tool and dev server
- **CSS3** - Styling (no external frameworks)

## Mock Data

All features use mock data stored in component state:

- Player posts with names, messages, timestamps, likes, and distances
- Nearby players list with online/offline status
- Cricket grounds with pricing and ratings
- Tournaments with registration status and details

## Notes

- **Frontend Only**: No backend, APIs, or database integration
- **Mock Authentication**: Login state stored in localStorage
- **UI-Only Features**: Interactive buttons show alerts indicating they're UI-only
- **Ready for Backend**: Structure is ready for API integration

## Future Enhancements (Backend Integration)

- Real-time chat functionality
- Payment gateway for ground bookings
- Tournament creation and management system
- User authentication and authorization
- Location-based services (GPS integration)
- Push notifications
- Team formation and management
- Payment processing for ground owners

## License

This project is for demonstration purposes.
