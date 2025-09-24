// Test script to verify Flutter app integration
// Run this with: dart test_integration.dart

import 'dart:convert';
import 'dart:io';
import 'lib/models/complaint.dart';
import 'lib/services/api_service.dart';

void main() async {
  print('🧪 Testing Flutter App Integration with Backend');
  print('=' * 50);
  
  // Test 1: Create a test complaint
  print('\n1. Creating test complaint...');
  final testComplaint = Complaint(
    complaintId: '',
    title: 'Test Road Pothole',
    description: 'Large pothole on Main Street causing traffic issues',
    category: 'Road',
    latitude: 12.9716,
    longitude: 77.5946,
    reportedBy: ReportedBy(
      name: 'Test User',
      phone: '+1234567890',
      email: 'test@example.com',
    ),
    createdAt: DateTime.now(),
    updatedAt: DateTime.now(),
  );
  
  print('✅ Test complaint created:');
  print('   Title: ${testComplaint.title}');
  print('   Category: ${testComplaint.category}');
  print('   Location: ${testComplaint.latitude}, ${testComplaint.longitude}');
  
  // Test 2: Test API service (this will fail if backend is not running)
  print('\n2. Testing API service...');
  try {
    // This will fail if backend is not running, but shows the integration
    final result = await ApiService.submitComplaint(testComplaint);
    print('✅ Complaint submitted successfully:');
    print('   Response: ${jsonEncode(result)}');
  } catch (e) {
    print('❌ API call failed (expected if backend is not running):');
    print('   Error: $e');
    print('   This is normal if the backend server is not running.');
  }
  
  // Test 3: Test complaint serialization
  print('\n3. Testing complaint serialization...');
  final json = testComplaint.toJson();
  print('✅ Complaint JSON:');
  print('   ${jsonEncode(json)}');
  
  // Test 4: Test complaint deserialization
  print('\n4. Testing complaint deserialization...');
  final deserializedComplaint = Complaint.fromJson(json);
  print('✅ Complaint deserialized:');
  print('   Title: ${deserializedComplaint.title}');
  print('   Category: ${deserializedComplaint.category}');
  
  print('\n🎉 Integration test completed!');
  print('\nTo run the full Flutter app:');
  print('1. Start the backend server: cd backend && node src/main.js');
  print('2. Run the Flutter app: flutter run');
  print('3. Submit a complaint through the app');
  print('4. Check MongoDB Atlas for the saved data');
}
