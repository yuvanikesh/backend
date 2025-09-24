# Civic Complaint App

A Flutter application for reporting and tracking civic complaints with backend integration to MongoDB Atlas.

## Features

- **Submit Complaints**: Report civic issues with photos, location, and detailed descriptions
- **View Complaints**: Browse all submitted complaints with status tracking
- **Real-time Updates**: Track complaint status and resolution progress
- **Photo Support**: Attach photos to complaints for better documentation
- **Categorization**: Organize complaints by category (Infrastructure, Roads, Water, etc.)
- **Priority Levels**: Set priority levels (Low, Medium, High, Urgent)

## Backend Integration

The app integrates with a Node.js backend that stores data in MongoDB Atlas:

- **API Endpoints**: Communicates with REST API endpoints
- **Image Upload**: Supports image upload to the backend
- **Real-time Data**: Fetches and displays data from MongoDB Atlas
- **Error Handling**: Comprehensive error handling for network issues

## Setup Instructions

### Prerequisites

- Flutter SDK (>=3.0.0)
- Dart SDK
- Android Studio or VS Code with Flutter extension
- Backend server running on localhost:3000

### Installation

1. Navigate to the app directory:
   ```bash
   cd frontend/civic_complaint_app
   ```

2. Install dependencies:
   ```bash
   flutter pub get
   ```

3. Run the app:
   ```bash
   flutter run
   ```

### Backend Configuration

Make sure the backend server is running and accessible at `http://localhost:3000`. The app expects the following API endpoints:

- `POST /api/complaints` - Submit new complaint
- `GET /api/complaints` - Fetch all complaints
- `GET /api/complaints/:id` - Fetch specific complaint
- `PUT /api/complaints/:id` - Update complaint status
- `POST /api/upload` - Upload images

## App Structure

```
lib/
├── main.dart                 # App entry point
├── models/
│   └── complaint.dart        # Complaint data model
├── services/
│   └── api_service.dart      # API communication service
└── screens/
    ├── home_screen.dart      # Main dashboard
    ├── complaint_form_screen.dart  # Submit complaints
    └── complaints_list_screen.dart # View all complaints
```

## Usage

1. **Home Screen**: Main dashboard with options to submit or view complaints
2. **Submit Complaint**: Fill out the form with complaint details and optional photo
3. **View Complaints**: Browse all complaints with filtering and status tracking

## Dependencies

- `http`: For API communication
- `image_picker`: For camera and gallery access
- `shared_preferences`: For local data storage
- `permission_handler`: For camera permissions

## API Integration

The app communicates with the backend through the `ApiService` class, which handles:

- HTTP requests and responses
- JSON serialization/deserialization
- Error handling
- Image upload functionality

## Troubleshooting

- Ensure the backend server is running on port 3000
- Check network connectivity
- Verify MongoDB Atlas connection in the backend
- Check device permissions for camera access
