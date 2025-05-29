import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class ApiService {
  final Duration timeoutDuration = const Duration(seconds: 10);
  
  String get baseUrl {
    // When testing on Android emulator, use 10.0.2.2 instead of localhost
    // For iOS simulator, use localhost
    // For real devices, use your machine's IP address or hosted backend URL
    if (Platform.isAndroid) {
      return 'http://192.168.0.101:3000/api';
    }
    return 'http://localhost:3000/api';
  }
  Future<Map<String, dynamic>> processUser(String idToken, Map<String, dynamic> userData) async {
    try {
      final response = await http.post(
        Uri.parse('${baseUrl}/auth/process-user'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $idToken',
        },
        body: json.encode(userData),
      ).timeout(timeoutDuration);

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to process user: ${response.body}');
      }
    } catch (e) {
      throw Exception('Failed to process user: $e');
    }
  }

  Future<void> logout(String idToken) async {
    try {      final response = await http.post(        Uri.parse('${baseUrl}/auth/logout'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $idToken',
        },
      ).timeout(timeoutDuration);

      if (response.statusCode != 200) {
        throw Exception('Logout failed: ${response.body}');
      }
    } catch (e) {
      throw Exception('Logout failed: $e');
    }
  }

  Future<void> resetPassword(String email) async {
    try {      final response = await http.post(        Uri.parse('${baseUrl}/auth/reset-password'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: json.encode({'email': email}),
      ).timeout(timeoutDuration);

      if (response.statusCode != 200) {
        throw Exception('Password reset failed: ${response.body}');
      }
    } catch (e) {
      throw Exception('Password reset failed: $e');
    }
  }
}
