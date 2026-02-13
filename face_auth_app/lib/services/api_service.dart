import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'dart:typed_data';

class AuthService {
  static const String baseUrl = "http://10.0.2.2:3001/api/auth";

  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      final response = await http
          .post(
            Uri.parse("$baseUrl/login"),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({"email": email, "password": password}),
          )
          .timeout(const Duration(seconds: 10));

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 && data['accessToken'] != null) {
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString("accessToken", data['accessToken']);
      }

      return data;
    } catch (e) {
      return {"message": "Login failed: $e"};
    }
  }

  Future<Map<String, dynamic>> loginWithFace(
      String email, Uint8List imageBytes) async {
    try {
      // Resize / compress image jika perlu sebelum base64
      String imageBase64 = base64Encode(imageBytes);

      final response = await http
          .post(
            Uri.parse("$baseUrl/login-face"),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({"email": email, "imageBase64": imageBase64}),
          )
          .timeout(const Duration(seconds: 10));

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 && data['accessToken'] != null) {
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString("accessToken", data['accessToken']);
      }

      return data;
    } catch (e) {
      return {"message": "Face login failed: $e"};
    }
  }
}
