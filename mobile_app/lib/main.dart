import 'package:flutter/material.dart';
import 'SignIn.dart';  // or sign_up.dart

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Marketplace App',      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFFFA800),
          primary: const Color(0xFFFFA800),
        ),
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),
      home: SignInPage(),  // or SignUpPage()
    );
  }
}
