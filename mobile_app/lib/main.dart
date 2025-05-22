import 'package:flutter/material.dart';
import 'SignIn.dart';  // or sign_up.dart

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Marketplace App',
      home: SignInPage(),  // or SignUpPage()
    );
  }
}
