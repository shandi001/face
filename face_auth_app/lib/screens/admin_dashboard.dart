import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class AdminDashboard extends StatelessWidget {
  const AdminDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = AuthService();

    return Scaffold(
      appBar: AppBar(
        title: const Text("Admin Dashboard"),
        backgroundColor: Colors.red,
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
                leading: Icon(Icons.people),
                title: Text("Manage Users"),
              ),
            ),
            Card(
              child: ListTile(
                leading: Icon(Icons.qr_code),
                title: Text("Generate QR Survey"),
              ),
            ),
            Card(
              child: ListTile(
                leading: Icon(Icons.bar_chart),
                title: Text("View Reports"),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
