# Civic Platform - Flutter + Node.js Integration

A complete civic issue reporting platform with Flutter frontend and Node.js backend, featuring AI-powered category detection and automatic department assignment.

## 🏗️ Architecture

- **Frontend**: Flutter mobile app
- **Backend**: Node.js + Express + MongoDB
- **AI Integration**: OpenAI for intelligent category detection
- **File Upload**: Multer for media handling

## 📋 Features

### Backend Features
- ✅ RESTful API for complaint management
- ✅ AI-powered category detection using OpenAI
- ✅ Automatic department assignment
- ✅ File upload support (images, videos, audio)
- ✅ Location-based filtering
- ✅ Real-time status updates
- ✅ MongoDB integration

### Frontend Features
- ✅ Modern Flutter UI
- ✅ Location services integration
- ✅ Camera and file picker
- ✅ Real-time API communication
- ✅ Form validation
- ✅ Status tracking

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB Atlas account
- Flutter SDK (v3.0+)
- OpenAI API key (optional, for AI categorization)

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**:
   Create `.env` file in the root directory:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   PORT=3000
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

   The API will be available at `http://localhost:3000`

### Frontend Setup

1. **Install Flutter dependencies**:
   ```bash
   cd frontend/SIH/civic_issue_reporter_ui_ie3wpi_alphaproject\ copy
   flutter pub get
   ```

2. **Run the Flutter app**:
   ```bash
   flutter run
   ```

## 📊 Data Schema

### Complaint Model
```javascript
{
  complaint_id: String,        // Unique ID (auto-generated)
  title: String,               // Complaint title
  description: String,         // Detailed description
  category: String,            // AI-detected or manual category
  latitude: Number,            // GPS latitude
  longitude: Number,           // GPS longitude
  media_url: [MediaFile],      // Uploaded media files
  status: String,              // New, In Progress, Resolved, Rejected
  assigned_to: {
    department: String,        // Auto-assigned department
    officer: String,           // Assigned officer
    assignedAt: Date
  },
  reportedBy: {
    name: String,
    phone: String,
    email: String
  },
  timeline: [TimelineEvent],   // Status history
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 API Endpoints

### Complaints
- `POST /api/complaints` - Submit new complaint
- `GET /api/complaints` - Get all complaints (with filters)
- `GET /api/complaints/:id` - Get single complaint
- `PATCH /api/complaints/:id/status` - Update complaint status
- `DELETE /api/complaints/:id` - Delete complaint

### Example API Usage
```bash
# Submit a complaint
curl -X POST http://localhost:3000/api/complaints \
  -F "title=Broken Street Light" \
  -F "description=Street light is flickering all night" \
  -F "category=Electrical" \
  -F "latitude=40.7128" \
  -F "longitude=-74.0060" \
  -F "reporterName=John Doe" \
  -F "reporterPhone=1234567890" \
  -F "reporterEmail=john@example.com" \
  -F "media=@photo.jpg"
```

## 🤖 AI Features

### Automatic Category Detection
The system uses OpenAI's GPT models to automatically categorize complaints:

1. **Primary**: OpenAI API (if configured)
2. **Fallback**: Keyword-based matching

### Department Assignment
Complaints are automatically assigned to relevant departments:
- Electrical → Electrical Department
- Road → Public Works Department
- Drainage → Water & Sewer Department
- Sanitation → Sanitation Department
- Public Safety → Public Safety Department
- Municipality → Municipal Administration
- Emergency → Emergency Services
- Other → General Administration

## 📱 Flutter Integration

### API Service
The Flutter app includes a comprehensive API service (`lib/services/api_service.dart`) that handles:
- Complaint submission with file uploads
- Real-time data fetching
- Status updates
- Error handling

### Key Components
- `Complaint` model matching backend schema
- `ReportFormWidget` with backend integration
- Location services integration
- File upload functionality

## 🔒 Security Features

- CORS configuration for Flutter integration
- File type validation
- Input sanitization
- Error handling and logging

## 📁 Project Structure

```
civic-platform/
├── backend/
│   ├── src/
│   │   ├── models/Complaint.js
│   │   ├── routes/complaints.js
│   │   ├── middleware/upload.js
│   │   └── main.js
│   ├── uploads/
│   └── package.json
├── frontend/
│   └── SIH/civic_issue_reporter_ui_ie3wpi_alphaproject copy/
│       ├── lib/
│       │   ├── models/complaint.dart
│       │   ├── services/api_service.dart
│       │   ├── widgets/report_form_widget.dart
│       │   └── ...
│       └── pubspec.yaml
└── README.md
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### API Testing
```bash
# Test server health
curl http://localhost:3000/

# Test complaint submission
curl -X POST http://localhost:3000/api/complaints \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test complaint","category":"Other","latitude":0,"longitude":0}'
```

## 🚀 Deployment

### Backend Deployment
1. Deploy to Heroku, Railway, or similar platform
2. Set environment variables
3. Configure MongoDB Atlas
4. Update CORS origins for production

### Flutter Deployment
1. Build APK: `flutter build apk`
2. Build for iOS: `flutter build ios`
3. Update API endpoints for production

## 🔧 Configuration

### Environment Variables
- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 3000)
- `OPENAI_API_KEY`: OpenAI API key for AI features

### Flutter Configuration
Update `lib/services/api_service.dart`:
```dart
static const String baseUrl = 'https://your-backend-url.com/api';
```

## 📈 Future Enhancements

- [ ] Real-time notifications
- [ ] Admin dashboard
- [ ] Push notifications
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Offline support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

---

**Status**: ✅ Fully Integrated and Ready for Use