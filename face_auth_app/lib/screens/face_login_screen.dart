import 'dart:convert';
import 'package:camera/camera.dart';
import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class FaceLoginScreen extends StatefulWidget {
  const FaceLoginScreen({super.key});

  @override
  State<FaceLoginScreen> createState() => _FaceLoginScreenState();
}

class _FaceLoginScreenState extends State<FaceLoginScreen> {
  CameraController? _controller;
  late List<CameraDescription> cameras;
  bool isLoading = true;
  final AuthService authService = AuthService();

  @override
  void initState() {
    super.initState();
    initCamera();
  }

  Future<void> initCamera() async {
    cameras = await availableCameras();
    _controller = CameraController(
      cameras[1], // front camera
      ResolutionPreset.medium,
    );

    await _controller!.initialize();

    setState(() {
      isLoading = false;
    });
  }

  Future<void> captureAndLogin() async {
    if (_controller == null) return;

    final image = await _controller!.takePicture();
    final bytes = await image.readAsBytes();
    final base64Image = base64Encode(bytes);

    final response = await authService.loginWithFace(
      "user@email.com", // nanti kita ganti dynamic
      base64Image,
    );

    if (response["accessToken"] != null) {
      Navigator.pushNamedAndRemoveUntil(
        context,
        '/home',
        (route) => false,
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Face tidak dikenali")),
      );
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading || _controller == null) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text("Face Login")),
      body: Column(
        children: [
          Expanded(child: CameraPreview(_controller!)),
          const SizedBox(height: 20),
          ElevatedButton(
            onPressed: captureAndLogin,
            child: const Text("Login dengan Face"),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}
