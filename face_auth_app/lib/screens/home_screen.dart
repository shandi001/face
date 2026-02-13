import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import '../services/auth_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final AuthService authService = AuthService();
  File? _image;

  // Camera function
  Future<void> _openCamera() async {
    final picker = ImagePicker();
    final XFile? photo = await picker.pickImage(source: ImageSource.camera);
    if (photo != null) {
      setState(() {
        _image = File(photo.path);
      });
    }
  }

  // Header
  Widget buildHeader(Map user) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 40),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: user['role'] == 'admin'
              ? [Colors.orange, Colors.deepOrangeAccent]
              : [Colors.blue, Colors.lightBlueAccent],
        ),
        borderRadius: const BorderRadius.only(
            bottomLeft: Radius.circular(30),
            bottomRight: Radius.circular(30)),
      ),
      child: Column(
        children: [
          const CircleAvatar(
            radius: 45,
            backgroundColor: Colors.white,
            child: Icon(Icons.person, size: 50, color: Colors.indigo),
          ),
          const SizedBox(height: 15),
          Text(
            user['name'] ?? '',
            style: const TextStyle(
                fontSize: 22, color: Colors.white, fontWeight: FontWeight.bold),
          ),
          Text(
            "Role: ${user['role']}",
            style: const TextStyle(color: Colors.white70),
          ),
        ],
      ),
    );
  }

  // Camera card
  Widget buildCameraCard() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 15),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
              color: Colors.grey.withOpacity(0.15),
              blurRadius: 15,
              offset: const Offset(0, 8)),
        ],
      ),
      child: Column(
        children: [
          const Text(
            "Face Recognition Camera",
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 20),
          _image == null
              ? const Icon(Icons.camera_alt, size: 90, color: Colors.grey)
              : ClipRRect(
                  borderRadius: BorderRadius.circular(15),
                  child: Image.file(_image!, height: 220, fit: BoxFit.cover),
                ),
          const SizedBox(height: 20),
          ElevatedButton.icon(
            onPressed: _openCamera,
            icon: const Icon(Icons.camera),
            label: const Text("Open Camera"),
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 15),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(15)),
            ),
          ),
        ],
      ),
    );
  }

  // Admin panel
  Widget buildAdminPanel() {
    return Container(
      margin: const EdgeInsets.all(20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.orange.shade50,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        children: [
          const Text(
            "Admin Dashboard",
            style: TextStyle(
                fontSize: 20, fontWeight: FontWeight.bold, color: Colors.orange),
          ),
          const SizedBox(height: 15),
          buildMenuButton("Manage Students", Icons.group, Colors.orange),
          const SizedBox(height: 10),
          buildMenuButton("View Surveys", Icons.bar_chart, Colors.orange),
          const SizedBox(height: 10),
          buildMenuButton("System Monitoring", Icons.monitor, Colors.orange),
        ],
      ),
    );
  }

  // Teacher panel
  Widget buildTeacherPanel() {
    return Container(
      margin: const EdgeInsets.all(20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.blue.shade50,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        children: [
          const Text(
            "Teacher Dashboard",
            style: TextStyle(
                fontSize: 20, fontWeight: FontWeight.bold, color: Colors.blue),
          ),
          const SizedBox(height: 15),
          buildMenuButton("Take Attendance", Icons.check_circle, Colors.blue),
          const SizedBox(height: 10),
          buildMenuButton("View Results", Icons.bar_chart, Colors.blue),
          const SizedBox(height: 10),
          buildMenuButton("Create Survey", Icons.edit_calendar, Colors.blue),
        ],
      ),
    );
  }

  Widget buildMenuButton(String title, IconData icon, Color color) {
    return ElevatedButton.icon(
      onPressed: () {},
      icon: Icon(icon, color: color),
      label: Text(title, style: TextStyle(color: color)),
      style: ElevatedButton.styleFrom(
        backgroundColor: Colors.white,
        elevation: 3,
        padding: const EdgeInsets.symmetric(vertical: 15, horizontal: 20),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey.shade100,
      body: FutureBuilder(
        future: authService.getProfile(context),
        builder: (context, snapshot) {
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }

          final data = snapshot.data as Map<String, dynamic>;
          final user = data['user'];

          if (user == null) return const Center(child: Text("User not found"));

          return SingleChildScrollView(
            child: Column(
              children: [
                buildHeader(user),
                buildCameraCard(),
                if (user['role'] == 'admin') buildAdminPanel(),
                if (user['role'] == 'teacher') buildTeacherPanel(),
                const SizedBox(height: 20),
                ElevatedButton.icon(
                  onPressed: () {
                    authService.logout(context);
                  },
                  icon: const Icon(Icons.logout),
                  label: const Text("Logout"),
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 30, vertical: 15),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(15)),
                  ),
                ),
                const SizedBox(height: 30),
              ],
            ),
          );
        },
      ),
    );
  }
}
