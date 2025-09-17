# Civic Platform FastAPI Bridge

This FastAPI bridge service connects the civic platform backend with the web dashboard, providing two-way communication and data transformation between the systems.

## Features

- **Data Transformation**: Maps civic platform complaint data to web dashboard issue format
- **Department Categorization**: Transforms categories like 'Electrical', 'Road', 'Drainage', 'Sanitation' to dashboard departments
- **Status Mapping**: Converts status between backend ('New', 'In Progress', 'Resolved') and dashboard formats
- **Two-way Communication**: Allows status updates from dashboard to be sent back to civic platform
- **Error Handling**: Graceful error handling with fallbacks to prevent dashboard crashes
- **CORS Support**: Configured for cross-origin requests from Next.js dashboard

## Architecture

```
Civic Platform Backend (Node.js/Express)
           ↕
FastAPI Bridge Service (Python)
           ↕
Web Dashboard (Next.js/React)
```

## Department/Category Mapping

| Civic Platform Category | Dashboard Department |
|-------------------------|---------------------|
| Electrical             | Electrical          |
| Road                   | Road & Transport    |
| Drainage               | Sewer               |
| Sanitation             | Sanitation          |
| Other                  | Water               |

## API Endpoints

### Health Check
- `GET /` - Health check endpoint

### Issues
- `GET /api/issues` - Get all issues
- `GET /api/issues/by-department/{department}` - Get issues by department
- `GET /api/issues/by-status/{status}` - Get issues by status
- `GET /api/issues/nearby?lat={lat}&lng={lng}&radius={radius}` - Get nearby issues
- `PUT /api/issues/{issue_id}/status` - Update issue status

### Statistics
- `GET /api/statistics` - Get complaint statistics

## Setup & Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package installer)
- Access to the civic platform backend API

### Installation

1. **Navigate to the bridge directory**:
   ```bash
   cd C:\Users\sbi\civic-platform\fastapi-bridge
   ```

2. **Run the startup script** (Windows):
   ```bash
   start.bat
   ```
   
   Or manually:
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate virtual environment
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Linux/Mac
   
   # Install requirements
   pip install -r requirements.txt
   
   # Start the server
   python main.py
   ```

### Configuration

Edit the `.env` file to configure the service:

```env
# Civic Platform API Configuration
CIVIC_PLATFORM_API_BASE=http://localhost:3000
API_GATEWAY_PORT=3000

# FastAPI Bridge Configuration
BRIDGE_PORT=8000
BRIDGE_HOST=0.0.0.0
```

## Running the Service

1. **Start the civic platform backend** (ensure it's running on port 3000)
2. **Start the FastAPI bridge**: Run `start.bat` or `python main.py`
3. **Start the web dashboard** (see dashboard README)

The bridge service will be available at: `http://localhost:8000`

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive API documentation provided by FastAPI's automatic OpenAPI/Swagger integration.

## Troubleshooting

### Common Issues

1. **Connection refused to civic platform**
   - Ensure civic platform backend is running on port 3000
   - Check `CIVIC_PLATFORM_API_BASE` in `.env` file

2. **CORS errors from web dashboard**
   - Verify the dashboard URL is in the `allow_origins` list in `main.py`
   - Default allows `http://localhost:3000` for Next.js

3. **Data transformation errors**
   - Check logs for specific complaint IDs that failed to transform
   - Verify the complaint structure matches expected format

### Logs

The service logs all API requests and errors to the console. Look for:
- Request URLs being called
- Transformation errors for specific complaints
- API health check results

## Development

### Adding New Endpoints

1. Add the new endpoint function to `main.py`
2. Use the existing error handling patterns
3. Add appropriate Pydantic models if needed
4. Update this README with the new endpoint

### Modifying Data Transformation

The `transform_complaint_to_issue()` function handles all data mapping. Update this function to:
- Change how categories map to departments
- Modify status mappings
- Add new fields to the Issue model

## Integration Testing

Test the integration by:
1. Starting all three services (civic backend, bridge, dashboard)
2. Creating a complaint in the civic platform
3. Verifying it appears in the web dashboard
4. Testing status updates from the dashboard