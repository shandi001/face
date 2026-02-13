import 'package:flutter/material.dart';
import 'dart:convert';
import '../services/auth_service.dart';

class TeacherDashboard extends StatefulWidget {
  const TeacherDashboard({super.key});

  @override
  State<TeacherDashboard> createState() => _TeacherDashboardState();
}

class _TeacherDashboardState extends State<TeacherDashboard> {
  final AuthService authService = AuthService();
  bool isLoading = true;
  List<Map<String, dynamic>> students = [];

  @override
  void initState() {
    super.initState();
    _loadStudents();
  }

  Future<void> _loadStudents() async {
    final response = await authService.authGet(
        "http://10.0.2.2:3001/api/admin/students", context);

    if (response.statusCode == 200) {
      setState(() {
        students = List<Map<String, dynamic>>.from(
            (response.body.isNotEmpty ? jsonDecode(response.body) : []));
        isLoading = false;
      });
    } else {
      setState(() {
        isLoading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Gagal load student data")));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Teacher Dashboard")),
      body: isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              itemCount: students.length,
              itemBuilder: (context, index) {
                final student = students[index];
                return ListTile(
                  title: Text(student['name'] ?? "No Name"),
                  subtitle: Text(student['email'] ?? "No Email"),
                  trailing: Text(student['role'] ?? ""),
                );
              },
            ),
    );
  }
}
