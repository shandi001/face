import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class QRSurveyScreen extends StatefulWidget {
  const QRSurveyScreen({super.key});

  @override
  State<QRSurveyScreen> createState() => _QRSurveyScreenState();
}

class _QRSurveyScreenState extends State<QRSurveyScreen> {
  final AuthService authService = AuthService();
  final TextEditingController interestController = TextEditingController();
  bool isLoading = false;

  Future<void> _submitSurvey() async {
    if (interestController.text.isEmpty) return;

    setState(() => isLoading = true);

    final data = await authService.authPost(
      "http://10.0.2.2:3001/api/student/survey",
      {"interest": interestController.text},
      context,
    );

    setState(() => isLoading = false);

    if (data.statusCode == 200) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text("Survey submitted")));
      interestController.clear();
    } else {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text("Failed to submit")));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("QR Survey")),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: interestController,
              decoration:
                  const InputDecoration(labelText: "Your Interests / Hobbies"),
            ),
            const SizedBox(height: 10),
            ElevatedButton(
              onPressed: isLoading ? null : _submitSurvey,
              child: isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text("Submit Survey"),
            ),
          ],
        ),
      ),
    );
  }
}
