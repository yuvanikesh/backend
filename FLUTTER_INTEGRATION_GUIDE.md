# Flutter App Integration with Backend

## 🎯 Overview

The Flutter app has been successfully integrated with your Node.js backend to save complaint data to MongoDB Atlas. Here's what has been implemented:

## 📱 Flutter App Features

### 1. **Complaint Submission**
- Form to submit civic complaints with:
  - Title and description
  - Category selection (Electrical, Road, Drainage, etc.)
  - Reporter information (name, phone, email)
  - Location coordinates (latitude/longitude)
  - Photo attachment support

### 2. **Complaint Viewing**
- List all submitted complaints
- View complaint details and status
- Real-time data from MongoDB Atlas

### 3. **Data Integration**
- Direct API communication with backend
- Automatic data synchronization
- Error handling and user feedback

## 🔧 Backend Integration

### API Endpoints Used:
- `POST /api/complaints` - Submit new complaint
- `GET /api/complaints` - Fetch all complaints
- `GET /api/complaints/:id` - Fetch specific complaint
- `PUT /api/complaints/:id` - Update complaint status

### Data Flow:
1. **Flutter App** → **Backend API** → **MongoDB Atlas**
2. User submits complaint form
3. App sends multipart form data to backend
4. Backend processes and saves to MongoDB
5. App displays success/error message

## 🚀 How to Run

### Prerequisites:
1. Flutter SDK installed
2. Backend server running on localhost:3000
3. MongoDB Atlas connection configured

### Steps:

1. **Start Backend Server:**
   ```bash
   cd backend
   node src/main.js
   ```

2. **Run Flutter App:**
   ```bash
   cd frontend/civic_complaint_app
   flutter pub get
   flutter run
   ```

3. **Test Integration:**
   ```bash
   cd frontend/civic_complaint_app
   dart test_integration.dart
   ```

## 📊 Data Structure

### Flutter Complaint Model:
```dart
class Complaint {
  String complaintId;
  String title;
  String description;
  String category;
  double latitude;
  double longitude;
  String status;
  List<MediaFile> mediaUrl;
  ReportedBy? reportedBy;
  // ... other fields
}
```

### MongoDB Schema:
```javascript
{
  complaint_id: String,
  title: String,
  description: String,
  category: String,
  latitude: Number,
  longitude: Number,
  status: String,
  media_url: [MediaFile],
  reportedBy: {
    name: String,
    phone: String,
    email: String
  },
  // ... other fields
}
```

## 🔄 Integration Features

### 1. **Real-time Data Sync**
- App fetches latest complaints from MongoDB
- Automatic refresh functionality
- Live status updates

### 2. **Image Upload**
- Camera integration for photos
- Automatic image upload to backend
- Image storage in MongoDB

### 3. **Error Handling**
- Network error handling
- User-friendly error messages
- Retry mechanisms

### 4. **Form Validation**
- Required field validation
- Data type validation
- User input sanitization

## 🧪 Testing

### Manual Testing:
1. Open Flutter app
2. Navigate to "Submit New Complaint"
3. Fill out the form with test data
4. Submit the complaint
5. Check "View All Complaints" to see the data
6. Verify data appears in MongoDB Atlas

### Automated Testing:
Run the integration test script:
```bash
dart test_integration.dart
```

## 🐛 Troubleshooting

### Common Issues:

1. **Backend not running:**
   - Error: "Connection refused"
   - Solution: Start backend server

2. **MongoDB connection failed:**
   - Error: "IP not whitelisted"
   - Solution: Add your IP to MongoDB Atlas whitelist

3. **Flutter dependencies missing:**
   - Error: "Package not found"
   - Solution: Run `flutter pub get`

4. **API endpoint not found:**
   - Error: "404 Not Found"
   - Solution: Check backend routes are properly configured

## 📱 App Screenshots

The app includes:
- **Home Screen**: Dashboard with navigation options
- **Complaint Form**: Multi-field form for complaint submission
- **Complaints List**: Display all complaints with status

## 🔐 Security Features

- Input validation and sanitization
- Secure API communication
- Error message sanitization
- Data type validation

## 📈 Next Steps

1. **Add GPS Location**: Integrate device GPS for automatic location detection
2. **Push Notifications**: Add real-time status updates
3. **Offline Support**: Cache data for offline viewing
4. **User Authentication**: Add user login/registration
5. **Admin Panel**: Create admin interface for complaint management

## 🎉 Success!

Your Flutter app is now fully integrated with the backend and can:
- ✅ Submit complaints to MongoDB Atlas
- ✅ View all complaints from the database
- ✅ Handle images and media files
- ✅ Provide real-time data synchronization
- ✅ Display user-friendly error messages

The integration is complete and ready for production use!
