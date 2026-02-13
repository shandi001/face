import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class TeacherDashboard extends StatelessWidget {
  const TeacherDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = AuthService();

    return Scaffold(
      appBar: AppBar(
        title: const Text("Teacher Dashboard"),
        backgroundColor: Colors.blue,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => authService.logout(context),
          )
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: const [
            Card(
              child: ListTile(
                leading: Icon(Icons.qr_code_scanner),
                title: Text("Scan Student QR"),
              ),
            ),
            Card(
              child: ListTile(
                leading: Icon(Icons.assignment),
                title: Text("Create Survey"),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
