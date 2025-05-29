import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'auth_service.dart';
import 'SignIn.dart';
import 'SignUp.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(); 
    print("Firebase SDK initialized."); 
  } catch (e) {
    print('Error initializing Firebase: $e');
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
      title: 'Marketplace App',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFF77F00),
          primary: const Color(0xFFF77F00),
        ),
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),
      home: const AuthWrapper(),
      routes: {
        '/signin': (context) => const SignInPage(),
        '/signup': (context) => const SignUpPage(),
      },
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    
    // Allow access if user is authenticated or in guest mode
    if (authService.canAccessApp()) {
      return const MainScreen();
    }

    return const SignInPage();
  }
}

class MainScreen extends StatelessWidget {
  const MainScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    
    return Scaffold(
      backgroundColor: const Color(0xFF003049),
      appBar: AppBar(
        backgroundColor: const Color(0xFF003049),
        title: const Text(
          'Marketplace',
          style: TextStyle(color: Color(0xFFEAE2B7)),
        ),
        elevation: 0,
        actions: [
          if (authService.isGuest)
            TextButton(
              onPressed: () => Navigator.of(context).pushReplacement(
                MaterialPageRoute(builder: (_) => const SignInPage()),
              ),
              child: const Text(
                'Sign In',
                style: TextStyle(color: Color(0xFFEAE2B7)),
              ),
            )
          else
            IconButton(
              icon: const Icon(Icons.logout, color: Color(0xFFEAE2B7)),
              onPressed: () async {
                await authService.signOut();
              },
            ),
        ],
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 20),
              Center(
                child: SvgPicture.asset(
                  'asset/logo-icon.svg',
                  height: 80,
                  width: 80,
                ),
              ),
              const SizedBox(height: 24),
              const Text(
                'Welcome back,',
                style: TextStyle(
                  color: Color(0xFFEAE2B7),
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                authService.isGuest
                    ? 'Guest User'
                    : (authService.currentUser?.displayName ??
                        authService.currentUser?.email ??
                        'User'),
                style: const TextStyle(
                  color: Color(0xFFF77F00),
                  fontSize: 20,
                  fontWeight: FontWeight.w500,
                ),
              ),
              const Spacer(),
              const Center(
                child: Text(
                  'More features coming soon!',
                  style: TextStyle(
                    color: Color(0xFFEAE2B7),
                    fontSize: 16,
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}
