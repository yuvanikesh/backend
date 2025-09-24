import 'dart:convert';
import 'package:flutter/foundation.dart' show kIsWeb, defaultTargetPlatform, TargetPlatform;
import 'package:http/http.dart' as http;
import '../models/complaint.dart';
// Conditional import to abstract File for web vs mobile/desktop
import 'file_io.dart' if (dart.library.html) 'file_io_web.dart';

class ApiService {
  // Use host mapping suitable for Web, Android emulator, and others
  static String get baseUrl {
    if (kIsWeb) return 'http://localhost:3000/api';
    if (defaultTargetPlatform == TargetPlatform.android) return 'http://10.0.2.2:3000/api';
    return 'http://localhost:3000/api';
  }
  
  // Submit a new complaint
  static Future<Map<String, dynamic>> submitComplaint(Complaint complaint, {PlatformFile? imageFile}) async {
    try {
      var request = http.MultipartRequest(
        'POST',
        Uri.parse('$baseUrl/complaints'),
      );

      // Add form fields
      request.fields['title'] = complaint.title;
      request.fields['description'] = complaint.description;
      request.fields['category'] = complaint.category;
      request.fields['latitude'] = complaint.latitude.toString();
      request.fields['longitude'] = complaint.longitude.toString();
      
      if (complaint.reportedBy != null) {
        if (complaint.reportedBy!.name != null) {
          request.fields['reporterName'] = complaint.reportedBy!.name!;
        }
        if (complaint.reportedBy!.phone != null) {
          request.fields['reporterPhone'] = complaint.reportedBy!.phone!;
        }
        if (complaint.reportedBy!.email != null) {
          request.fields['reporterEmail'] = complaint.reportedBy!.email!;
        }
      }

      // Add image file if provided
      if (imageFile != null) {
        if (isWebPlatform) {
          final bytes = imageFile.bytes;
          final filename = imageFile.filename;
          request.files.add(
            http.MultipartFile.fromBytes('media', bytes, filename: filename),
          );
        } else {
          // PlatformFile is dart:io File on non-web
          request.files.add(
            await http.MultipartFile.fromPath('media', imageFile.path),
          );
        }
      }

      var response = await request.send();
      final responseData = await response.stream.bytesToString();

      if (response.statusCode == 200 || response.statusCode == 201) {
        return jsonDecode(responseData);
      } else {
        throw Exception('Failed to submit complaint: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error submitting complaint: $e');
    }
  }

  // Get all complaints
  static Future<List<Complaint>> getComplaints() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/complaints'),
        headers: {
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        if (data['success'] == true && data['complaints'] != null) {
          List<dynamic> complaintsJson = data['complaints'];
          return complaintsJson.map((json) => Complaint.fromJson(json)).toList();
        } else {
          throw Exception('Failed to fetch complaints: ${data['message']}');
        }
      } else {
        throw Exception('Failed to fetch complaints: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error fetching complaints: $e');
    }
  }

  // Get complaint by ID
  static Future<Complaint> getComplaintById(String id) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/complaints/$id'),
        headers: {
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        if (data['success'] == true && data['complaint'] != null) {
          return Complaint.fromJson(data['complaint']);
        } else {
          throw Exception('Failed to fetch complaint: ${data['message']}');
        }
      } else {
        throw Exception('Failed to fetch complaint: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error fetching complaint: $e');
    }
  }

  // Update complaint status
  static Future<Map<String, dynamic>> updateComplaintStatus(String id, String status) async {
    try {
      final response = await http.put(
        Uri.parse('$baseUrl/complaints/$id'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({'status': status}),
      );

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        throw Exception('Failed to update complaint: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error updating complaint: $e');
    }
  }

  // Upload image
  static Future<String> uploadImage(PlatformFile imageFile) async {
    try {
      var request = http.MultipartRequest(
        'POST',
        Uri.parse('$baseUrl/upload'),
      );
      
      if (isWebPlatform) {
        request.files.add(
          http.MultipartFile.fromBytes('image', imageFile.bytes, filename: imageFile.filename),
        );
      } else {
        request.files.add(
          await http.MultipartFile.fromPath('image', imageFile.path),
        );
      }

      var response = await request.send();
      
      if (response.statusCode == 200) {
        final responseData = await response.stream.bytesToString();
        final Map<String, dynamic> data = jsonDecode(responseData);
        return data['imageUrl'] ?? '';
      } else {
        throw Exception('Failed to upload image: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error uploading image: $e');
    }
  }
}
