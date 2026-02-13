import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../screens/login_screen.dart';


class AuthService {
  static const String baseUrl = "http://localhost:3001/api/auth";

  // ⚠ Jika pakai emulator Android gunakan 10.0.2.2
  // Jika pakai web tetap localhost

  // ================= TOKEN =================

  Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString("accessToken", token);
  }

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString("accessToken");
  }

  Future<void> saveRole(String role) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString("role", role);
  }

  Future<String?> getRole() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString("role");
  }

  Future<void> logout(BuildContext context) async {
    final refreshToken = await getRefreshToken();

    await http.post(
      Uri.parse('$baseUrl/logout'),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"refreshToken": refreshToken}),
    );

    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();

    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (route) => false,
    );
  }



  Future<bool> checkLogin() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }

  // ================= LOGIN PASSWORD =================

  Future<Map<String, dynamic>> login(
      String email, String password) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/login'),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({
              "email": email,
              "password": password,
            }),
          )
          .timeout(const Duration(seconds: 5));

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 && data['accessToken'] != null) {
        await saveToken(data['accessToken']);
        await saveRefreshToken(data['refreshToken']);
        await saveRole(data['role'] ?? 'student');
      }

      return data;
    } catch (e) {
      return {"message": "Login error: $e"};
    }
  }

  // ================= LOGIN FACE =================

  Future<Map<String, dynamic>> loginWithFace(
      String email, String imageBase64) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/login-face'),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({
              "email": email,
              "imageBase64": imageBase64,
            }),
          )
          .timeout(const Duration(seconds: 5));

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 && data['accessToken'] != null) {
        await saveToken(data['accessToken']);
        await saveRefreshToken(data['refreshToken']);
        await saveRole(data['role'] ?? 'student');
}


      return data;
    } catch (e) {
      return {"message": "Login Face error: $e"};
    }
  }

  // ================= REGISTER FACE =================

  Future<Map<String, dynamic>> registerWithFace(
      String name,
      String email,
      String password,
      String imageBase64) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/register'),
            headers: {"Content-Type": "application/json"},
            body: jsonEncode({
              "name": name,
              "email": email,
              "password": password,
              "imageBase64": imageBase64,
            }),
          )
          .timeout(const Duration(seconds: 5));

      final data = jsonDecode(response.body);

      if ((response.statusCode == 200 ||
              response.statusCode == 201) &&
          data['accessToken'] != null) {
        await saveToken(data['accessToken']);
        await saveRole(data['role'] ?? 'student');
      }

      return data;
    } catch (e) {
      return {"message": "Register error: $e"};
    }
  }

  // ================= PROFILE =================

  Future<Map<String, dynamic>> getProfile(
      BuildContext context) async {
    try {
      final token = await getToken();

      final response = await http
          .get(
            Uri.parse('$baseUrl/profile'),
            headers: {
              "Authorization": "Bearer $token",
              "Content-Type": "application/json"
            },
          )
          .timeout(const Duration(seconds: 5));

      if (response.statusCode == 401 ||
          response.statusCode == 403) {
        await logout(context);
      }

      return jsonDecode(response.body);
    } catch (e) {
      return {"message": "Profile error: $e"};
    }
  }
    // ================= AUTH POST (PROTECTED) =================

  Future<http.Response> authPost(
      String url,
      Map<String, dynamic> body,
      BuildContext context) async {

    final token = await getToken();

    final response = await http.post(
      Uri.parse(url),
      headers: {
        "Authorization": "Bearer $token",
        "Content-Type": "application/json"
      },
      body: jsonEncode(body),
    ).timeout(const Duration(seconds: 5));

    if (response.statusCode == 401 ||
        response.statusCode == 403) {
      await logout(context);
    }

    return response;
  }
    // ================= AUTH GET (PROTECTED) =================

    Future<http.Response> authGet(String url, BuildContext context) async {
    String? token = await getToken();

    var response = await http.get(
      Uri.parse(url),
      headers: {
        "Authorization": "Bearer $token",
        "Content-Type": "application/json"
      },
    );

    if (response.statusCode == 401) {
      bool refreshed = await tryRefreshToken();
      if (refreshed) {
        token = await getToken();
        response = await http.get(
          Uri.parse(url),
          headers: {
            "Authorization": "Bearer $token",
            "Content-Type": "application/json"
          },
        );
      } else {
        await logout(context);
      }
    }

    return response;
  }

  Future<void> saveRefreshToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString("refreshToken", token);
  }

  Future<String?> getRefreshToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString("refreshToken");
  }

  Future<bool> tryRefreshToken() async {
    final refreshToken = await getRefreshToken();
    if (refreshToken == null) return false;

    final response = await http.post(
      Uri.parse('$baseUrl/refresh'),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"refreshToken": refreshToken}),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);

      await saveToken(data['accessToken']);
      await saveRefreshToken(data['refreshToken']);
      return true;
    }

    return false;
  }


}
