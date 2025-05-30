import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'auth_service.dart';
import 'sign_in.dart';
import 'sign_up.dart';
import 'home_page.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(); 
    // Firebase SDK initialized successfully
  } catch (e) {
    // Error initializing Firebase
  }

  runApp(
    ChangeNotifierProvider(
      create: (context) => AuthService(),
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FindIt App',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFFF8000), // Orange color from design
          primary: const Color(0xFFFF8000),
        ),
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),
      // Remove the home property and use initialRoute instead
      initialRoute: '/',
      routes: {
        '/': (context) => const AuthWrapper(),
        '/signin': (context) => const SignInPage(),
        '/signup': (context) => const SignUpPage(),
        '/home': (context) => const HomePage(),
      },
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    
    // Debug logging
    print('AuthWrapper rebuild - currentUser: ${authService.currentUser?.email}, isGuest: ${authService.isGuest}, canAccessApp: ${authService.canAccessApp()}, isLoading: ${authService.isLoading}');
    
    // Show loading indicator if authentication is in progress
    if (authService.isLoading) {
      return const Scaffold(
        backgroundColor: Color(0xFF002642), // Dark blue from design
        body: Center(
          child: CircularProgressIndicator(
            color: Color(0xFFFF8000), // Orange color from design
          ),
        ),
      );
    }
    
    // Allow access if user is authenticated or in guest mode
    if (authService.canAccessApp()) {
      return const HomePage(); // Changed from MainScreen to HomePage
    }

    return const SignInPage();
  }
}